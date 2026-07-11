import { failingSupportOutputs } from "./seed";
import type {
  Agent,
  CaseResult,
  EvalCase,
  EvalCheck,
  EvalPack,
  EvalRun,
} from "./types";

function runCheck(check: EvalCheck, output: string): boolean {
  const text = output.toLowerCase();
  const value = check.value.toLowerCase();

  switch (check.type) {
    case "contains":
      return text.includes(value);
    case "not_contains":
      return !text.includes(value);
    case "matches_regex":
      try {
        return new RegExp(check.value, "i").test(output);
      } catch {
        return false;
      }
    case "max_length":
      return output.length <= Number(check.value);
    default:
      return false;
  }
}

function evaluateCase(evalCase: EvalCase, output: string): CaseResult {
  const failedChecks: string[] = [];
  let earned = 0;
  let total = 0;

  for (const check of evalCase.checks) {
    total += check.weight;
    if (runCheck(check, output)) {
      earned += check.weight;
    } else {
      failedChecks.push(check.message);
    }
  }

  const score = total === 0 ? 1 : earned / total;
  return {
    caseId: evalCase.id,
    caseName: evalCase.name,
    status: score >= 0.99 ? "pass" : score >= 0.5 ? "fail" : "fail",
    score,
    failedChecks,
    details:
      failedChecks.length === 0
        ? "All checks passed"
        : `Failed: ${failedChecks.join("; ")}`,
  };
}

/**
 * Resolve simulated agent output for a golden case.
 * Good agents use pack-defined outputs; "bad" demo agent uses failing overlays.
 */
function resolveOutput(agent: Agent, evalCase: EvalCase): string {
  if (agent.id.includes("bad") || agent.name.toLowerCase().includes("broken")) {
    const overlay = failingSupportOutputs()[evalCase.id];
    if (overlay) return overlay;
  }
  return evalCase.agentOutput;
}

export function runEvalGate(agent: Agent, pack: EvalPack): EvalRun {
  const caseResults = pack.cases.map((c) =>
    evaluateCase(c, resolveOutput(agent, c)),
  );

  const score =
    caseResults.length === 0
      ? 0
      : caseResults.reduce((sum, r) => sum + r.score, 0) / caseResults.length;

  const passed = score >= pack.threshold;

  return {
    id: `eval-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    agentId: agent.id,
    packId: pack.id,
    score,
    passed,
    threshold: pack.threshold,
    caseResults,
    createdAt: new Date().toISOString(),
  };
}

export function buildAuditSummary(input: {
  agentCount: number;
  liveCount: number;
  killedCount: number;
  globalKill: boolean;
  averagePassRate: number | null;
  incidentCount: number;
}): string {
  const parts: string[] = [];

  if (input.globalKill) {
    parts.push("GLOBAL KILL is armed — all agent execution is blocked.");
  }

  parts.push(
    `${input.agentCount} agents registered (${input.liveCount} live, ${input.killedCount} killed).`,
  );

  if (input.averagePassRate !== null) {
    parts.push(
      `Average latest eval score: ${(input.averagePassRate * 100).toFixed(0)}%.`,
    );
  } else {
    parts.push("No eval runs recorded yet.");
  }

  if (input.incidentCount > 0) {
    parts.push(
      `${input.incidentCount} recent incident(s) in the ledger (blocked deploys, kills, overrides).`,
    );
  } else {
    parts.push("No recent incidents in the ledger.");
  }

  return parts.join(" ");
}
