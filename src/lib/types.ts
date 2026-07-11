export type RiskTier = "low" | "medium" | "high" | "critical";
export type AgentStatus = "draft" | "gated" | "live" | "killed";
export type EvalResultStatus = "pass" | "fail" | "skip";
export type LedgerEventType =
  | "registered"
  | "eval_started"
  | "eval_completed"
  | "deploy_blocked"
  | "deployed"
  | "run"
  | "ingest"
  | "override"
  | "killed"
  | "revived";

/** External agent run reported via webhook. */
export interface IngestedRun {
  id: string;
  agentId: string | null;
  agentKey: string;
  allowed: boolean;
  reason?: string;
  input?: string;
  output?: string;
  metadata?: Record<string, unknown>;
  source: string;
  createdAt: string;
}

export interface WaitlistEntry {
  id: string;
  email: string;
  company?: string;
  role?: string;
  note?: string;
  source: string;
  createdAt: string;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  owner: string;
  riskTier: RiskTier;
  status: AgentStatus;
  evalPackId: string;
  lastEvalScore: number | null;
  lastEvalAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EvalCase {
  id: string;
  name: string;
  description: string;
  /** Simulated agent output for this golden task (demo harness). */
  agentOutput: string;
  /** Checks the output must satisfy to pass. */
  checks: EvalCheck[];
}

export interface EvalCheck {
  id: string;
  type: "contains" | "not_contains" | "matches_regex" | "max_length";
  value: string;
  weight: number;
  message: string;
}

export interface EvalPack {
  id: string;
  name: string;
  vertical: string;
  description: string;
  threshold: number;
  cases: EvalCase[];
}

export interface CaseResult {
  caseId: string;
  caseName: string;
  status: EvalResultStatus;
  score: number;
  failedChecks: string[];
  details: string;
}

export interface EvalRun {
  id: string;
  agentId: string;
  packId: string;
  score: number;
  passed: boolean;
  threshold: number;
  caseResults: CaseResult[];
  createdAt: string;
}

export interface LedgerEvent {
  id: string;
  agentId: string | null;
  type: LedgerEventType;
  summary: string;
  detail?: Record<string, unknown>;
  createdAt: string;
}

export interface WorkspaceState {
  /** Bearer token for POST /api/ingest (demo: fixed seed key). */
  apiKey: string;
  globalKill: boolean;
  agents: Agent[];
  packs: EvalPack[];
  evalRuns: EvalRun[];
  ingestedRuns: IngestedRun[];
  ledger: LedgerEvent[];
  updatedAt: string;
  /** Present on API responses — storage backend diagnostics. */
  runtime?: { ephemeral: boolean; mode: string; storage?: string };
}

export interface AuditReport {
  generatedAt: string;
  globalKill: boolean;
  agentCount: number;
  liveCount: number;
  killedCount: number;
  averagePassRate: number | null;
  agents: Array<{
    id: string;
    name: string;
    status: AgentStatus;
    riskTier: RiskTier;
    lastEvalScore: number | null;
    lastEvalAt: string | null;
    recentEvents: number;
  }>;
  recentIncidents: LedgerEvent[];
  summary: string;
}
