import { createInitialState, DEMO_API_KEY } from "./seed";
import { buildAuditSummary, runEvalGate } from "./eval";
import {
  isEphemeralRuntime,
  readJsonFile,
  storageMode,
  writeJsonFile,
} from "./persist";
import type {
  Agent,
  AuditReport,
  EvalRun,
  IngestedRun,
  LedgerEvent,
  LedgerEventType,
  RiskTier,
  WorkspaceState,
} from "./types";

const STATE_FILE = "workspace.json";

function id(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function migrateState(raw: WorkspaceState): WorkspaceState {
  const base = createInitialState();
  return {
    ...base,
    ...raw,
    apiKey: raw.apiKey || DEMO_API_KEY,
    ingestedRuns: raw.ingestedRuns ?? [],
    agents: raw.agents ?? base.agents,
    packs: raw.packs?.length ? raw.packs : base.packs,
    evalRuns: raw.evalRuns ?? [],
    ledger: raw.ledger ?? [],
    globalKill: Boolean(raw.globalKill),
  };
}

async function ensureStore(): Promise<WorkspaceState> {
  const raw = await readJsonFile<WorkspaceState>(STATE_FILE, createInitialState);
  return migrateState(raw);
}

async function save(state: WorkspaceState): Promise<WorkspaceState> {
  state.updatedAt = new Date().toISOString();
  await writeJsonFile(STATE_FILE, state);
  return state;
}

export function runtimeInfo() {
  const mode = storageMode();
  return {
    ephemeral: isEphemeralRuntime(),
    mode: mode === "memory" ? "ephemeral" : "durable",
    storage: mode,
  };
}

function pushLedger(
  state: WorkspaceState,
  event: Omit<LedgerEvent, "id" | "createdAt">,
): void {
  state.ledger.unshift({
    id: id("evt"),
    createdAt: new Date().toISOString(),
    ...event,
  });
  // Cap ledger for MVP
  if (state.ledger.length > 500) {
    state.ledger = state.ledger.slice(0, 500);
  }
}

export async function getState(): Promise<WorkspaceState> {
  return ensureStore();
}

export async function resetState(): Promise<WorkspaceState> {
  const initial = createInitialState();
  return save(initial);
}

export async function createAgent(input: {
  name: string;
  description?: string;
  owner?: string;
  riskTier?: RiskTier;
  evalPackId?: string;
}): Promise<{ state: WorkspaceState; agent: Agent }> {
  const state = await ensureStore();
  const now = new Date().toISOString();
  const agent: Agent = {
    id: id("agent"),
    name: input.name.trim(),
    description: input.description?.trim() || "",
    owner: input.owner?.trim() || "operator",
    riskTier: input.riskTier || "medium",
    status: "draft",
    evalPackId: input.evalPackId || state.packs[0]?.id || "pack-support-v1",
    lastEvalScore: null,
    lastEvalAt: null,
    createdAt: now,
    updatedAt: now,
  };
  state.agents.unshift(agent);
  pushLedger(state, {
    agentId: agent.id,
    type: "registered",
    summary: `Registered agent “${agent.name}” (${agent.riskTier} risk)`,
    detail: { riskTier: agent.riskTier, packId: agent.evalPackId },
  });
  await save(state);
  return { state, agent };
}

export async function runAgentEval(
  agentId: string,
): Promise<{ state: WorkspaceState; run: EvalRun; agent: Agent }> {
  const state = await ensureStore();
  const agent = state.agents.find((a) => a.id === agentId);
  if (!agent) throw new Error("Agent not found");

  const pack = state.packs.find((p) => p.id === agent.evalPackId);
  if (!pack) throw new Error("Eval pack not found");

  pushLedger(state, {
    agentId,
    type: "eval_started",
    summary: `Eval gate started for “${agent.name}” using ${pack.name}`,
    detail: { packId: pack.id, threshold: pack.threshold },
  });

  const run = runEvalGate(agent, pack);
  state.evalRuns.unshift(run);
  if (state.evalRuns.length > 100) {
    state.evalRuns = state.evalRuns.slice(0, 100);
  }

  agent.lastEvalScore = run.score;
  agent.lastEvalAt = run.createdAt;
  agent.status = run.passed ? "gated" : "draft";
  agent.updatedAt = run.createdAt;

  pushLedger(state, {
    agentId,
    type: "eval_completed",
    summary: run.passed
      ? `Eval PASSED for “${agent.name}” — score ${(run.score * 100).toFixed(0)}% (threshold ${(run.threshold * 100).toFixed(0)}%)`
      : `Eval FAILED for “${agent.name}” — score ${(run.score * 100).toFixed(0)}% (threshold ${(run.threshold * 100).toFixed(0)}%)`,
    detail: {
      score: run.score,
      passed: run.passed,
      threshold: run.threshold,
      runId: run.id,
    },
  });

  await save(state);
  return { state, run, agent };
}

export async function deployAgent(
  agentId: string,
): Promise<{ state: WorkspaceState; agent: Agent; blocked: boolean; reason?: string }> {
  const state = await ensureStore();
  const agent = state.agents.find((a) => a.id === agentId);
  if (!agent) throw new Error("Agent not found");

  if (state.globalKill) {
    pushLedger(state, {
      agentId,
      type: "deploy_blocked",
      summary: `Deploy blocked for “${agent.name}” — global kill switch is ON`,
    });
    await save(state);
    return {
      state,
      agent,
      blocked: true,
      reason: "Global kill switch is armed",
    };
  }

  if (agent.status === "killed") {
    pushLedger(state, {
      agentId,
      type: "deploy_blocked",
      summary: `Deploy blocked for “${agent.name}” — agent is killed`,
    });
    await save(state);
    return { state, agent, blocked: true, reason: "Agent is killed" };
  }

  const pack = state.packs.find((p) => p.id === agent.evalPackId);
  const threshold = pack?.threshold ?? 0.8;
  const score = agent.lastEvalScore;
  const passed = score !== null && score >= threshold && agent.status === "gated";

  if (!passed) {
    pushLedger(state, {
      agentId,
      type: "deploy_blocked",
      summary: `Deploy blocked for “${agent.name}” — failed hard-eval gate`,
      detail: { score, threshold, status: agent.status },
    });
    await save(state);
    return {
      state,
      agent,
      blocked: true,
      reason:
        score === null
          ? "No eval run yet — run the gate first"
          : `Score ${(score * 100).toFixed(0)}% below threshold ${(threshold * 100).toFixed(0)}% or status is not gated`,
    };
  }

  agent.status = "live";
  agent.updatedAt = new Date().toISOString();
  pushLedger(state, {
    agentId,
    type: "deployed",
    summary: `Deployed “${agent.name}” to live (score ${(score! * 100).toFixed(0)}%)`,
    detail: { score },
  });
  await save(state);
  return { state, agent, blocked: false };
}

export async function simulateRun(
  agentId: string,
  input?: string,
): Promise<{ state: WorkspaceState; allowed: boolean; reason?: string }> {
  const state = await ensureStore();
  const agent = state.agents.find((a) => a.id === agentId);
  if (!agent) throw new Error("Agent not found");

  if (state.globalKill) {
    pushLedger(state, {
      agentId,
      type: "run",
      summary: `Run blocked for “${agent.name}” — global kill ON`,
      detail: { input, allowed: false },
    });
    await save(state);
    return { state, allowed: false, reason: "Global kill switch is armed" };
  }

  if (agent.status === "killed") {
    pushLedger(state, {
      agentId,
      type: "run",
      summary: `Run blocked for “${agent.name}” — agent killed`,
      detail: { input, allowed: false },
    });
    await save(state);
    return { state, allowed: false, reason: "Agent is killed" };
  }

  if (agent.status !== "live") {
    pushLedger(state, {
      agentId,
      type: "run",
      summary: `Run blocked for “${agent.name}” — status ${agent.status} (must be live)`,
      detail: { input, allowed: false },
    });
    await save(state);
    return {
      state,
      allowed: false,
      reason: `Agent status is “${agent.status}” — deploy after passing eval`,
    };
  }

  pushLedger(state, {
    agentId,
    type: "run",
    summary: `Run allowed for “${agent.name}”: ${input?.slice(0, 80) || "ping"}`,
    detail: { input: input || "ping", allowed: true },
  });
  await save(state);
  return { state, allowed: true };
}

export async function setAgentKill(
  agentId: string,
  killed: boolean,
): Promise<WorkspaceState> {
  const state = await ensureStore();
  const agent = state.agents.find((a) => a.id === agentId);
  if (!agent) throw new Error("Agent not found");

  if (killed) {
    agent.status = "killed";
    pushLedger(state, {
      agentId,
      type: "killed",
      summary: `Kill switch engaged for “${agent.name}”`,
    });
  } else {
    agent.status = agent.lastEvalScore !== null && agent.lastEvalScore >= 0.8
      ? "gated"
      : "draft";
    pushLedger(state, {
      agentId,
      type: "revived",
      summary: `Kill switch cleared for “${agent.name}” — back to ${agent.status}`,
    });
  }
  agent.updatedAt = new Date().toISOString();
  await save(state);
  return state;
}

export async function setGlobalKill(on: boolean): Promise<WorkspaceState> {
  const state = await ensureStore();
  state.globalKill = on;
  pushLedger(state, {
    agentId: null,
    type: on ? "killed" : "revived",
    summary: on
      ? "GLOBAL kill switch armed — all agents blocked"
      : "GLOBAL kill switch cleared",
  });
  await save(state);
  return state;
}

export async function rotateApiKey(): Promise<WorkspaceState> {
  const state = await ensureStore();
  state.apiKey = `ag_${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
  pushLedger(state, {
    agentId: null,
    type: "override",
    summary: "Workspace API key rotated",
  });
  await save(state);
  return state;
}

/**
 * Ingest a run from an external agent (Zapier, custom bot, n8n, etc.).
 * Enforces kill switch + live status when agentId is known.
 */
export async function ingestRun(input: {
  apiKey: string;
  agentId?: string;
  agentKey?: string;
  input?: string;
  output?: string;
  metadata?: Record<string, unknown>;
  source?: string;
}): Promise<{
  state: WorkspaceState;
  run: IngestedRun;
  allowed: boolean;
  reason?: string;
}> {
  const state = await ensureStore();
  if (!input.apiKey || input.apiKey !== state.apiKey) {
    throw new Error("Invalid API key");
  }

  let agent: Agent | undefined;
  if (input.agentId) {
    agent = state.agents.find((a) => a.id === input.agentId);
  } else if (input.agentKey) {
    agent = state.agents.find(
      (a) =>
        a.id === input.agentKey ||
        a.name.toLowerCase() === input.agentKey!.toLowerCase(),
    );
  }

  let allowed = true;
  let reason: string | undefined;

  if (state.globalKill) {
    allowed = false;
    reason = "Global kill switch is armed";
  } else if (agent?.status === "killed") {
    allowed = false;
    reason = `Agent “${agent.name}” is killed`;
  } else if (agent && agent.status !== "live") {
    allowed = false;
    reason = `Agent “${agent.name}” status is ${agent.status} — must be live`;
  }

  const run: IngestedRun = {
    id: id("ing"),
    agentId: agent?.id ?? input.agentId ?? null,
    agentKey: input.agentKey || agent?.name || "unknown",
    allowed,
    reason,
    input: input.input?.slice(0, 2000),
    output: input.output?.slice(0, 4000),
    metadata: input.metadata,
    source: input.source?.trim() || "webhook",
    createdAt: new Date().toISOString(),
  };

  state.ingestedRuns.unshift(run);
  if (state.ingestedRuns.length > 200) {
    state.ingestedRuns = state.ingestedRuns.slice(0, 200);
  }

  pushLedger(state, {
    agentId: run.agentId,
    type: "ingest",
    summary: allowed
      ? `Ingest allowed from ${run.source} for “${run.agentKey}”`
      : `Ingest BLOCKED from ${run.source} for “${run.agentKey}”: ${reason}`,
    detail: {
      runId: run.id,
      allowed,
      source: run.source,
      inputPreview: run.input?.slice(0, 80),
    },
  });

  await save(state);
  return { state, run, allowed, reason };
}

export async function buildAuditReport(): Promise<AuditReport> {
  const state = await ensureStore();
  const liveCount = state.agents.filter((a) => a.status === "live").length;
  const killedCount = state.agents.filter((a) => a.status === "killed").length;
  const scored = state.agents.filter((a) => a.lastEvalScore !== null);
  const averagePassRate =
    scored.length === 0
      ? null
      : scored.reduce((s, a) => s + (a.lastEvalScore || 0), 0) / scored.length;

  const incidentTypes: LedgerEventType[] = [
    "deploy_blocked",
    "killed",
    "override",
  ];
  const recentIncidents = state.ledger
    .filter((e) => incidentTypes.includes(e.type))
    .slice(0, 20);

  return {
    generatedAt: new Date().toISOString(),
    globalKill: state.globalKill,
    agentCount: state.agents.length,
    liveCount,
    killedCount,
    averagePassRate,
    agents: state.agents.map((a) => ({
      id: a.id,
      name: a.name,
      status: a.status,
      riskTier: a.riskTier,
      lastEvalScore: a.lastEvalScore,
      lastEvalAt: a.lastEvalAt,
      recentEvents: state.ledger.filter((e) => e.agentId === a.id).length,
    })),
    recentIncidents,
    summary: buildAuditSummary({
      agentCount: state.agents.length,
      liveCount,
      killedCount,
      globalKill: state.globalKill,
      averagePassRate,
      incidentCount: recentIncidents.length,
    }),
  };
}
