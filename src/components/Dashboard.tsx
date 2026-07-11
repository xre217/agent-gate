"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type {
  Agent,
  EvalRun,
  LedgerEvent,
  WorkspaceState,
} from "@/lib/types";
import { pct, relativeTime, riskColor, statusColor } from "@/lib/format";
import { WaitlistForm } from "@/components/WaitlistForm";

type Flash = { kind: "ok" | "err" | "info"; text: string } | null;

export function Dashboard() {
  const [state, setState] = useState<WorkspaceState | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [flash, setFlash] = useState<Flash>(null);
  const [lastRun, setLastRun] = useState<EvalRun | null>(null);
  const [newName, setNewName] = useState("");
  const [copied, setCopied] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [showTour, setShowTour] = useState(false);
  const [showApply, setShowApply] = useState(false);

  const show = (kind: NonNullable<Flash>["kind"], text: string) => {
    setFlash({ kind, text });
    window.setTimeout(() => setFlash(null), 4500);
  };

  const refresh = useCallback(async () => {
    const res = await fetch("/api/state", { cache: "no-store" });
    const data = (await res.json()) as WorkspaceState;
    setState(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("tour") === "1") {
      setShowTour(true);
      setTourStep(1);
    }
  }, []);

  async function act(
    key: string,
    fn: () => Promise<void>,
  ): Promise<void> {
    setBusy(key);
    try {
      await fn();
      await refresh();
    } catch (e) {
      show("err", e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(null);
    }
  }

  async function runEval(agent: Agent) {
    await act(`eval-${agent.id}`, async () => {
      const res = await fetch(`/api/agents/${agent.id}/eval`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Eval failed");
      setLastRun(data.run as EvalRun);
      const passed = Boolean(data.run.passed);
      show(
        passed ? "ok" : "err",
        passed
          ? `PASSED ${(data.run.score * 100).toFixed(0)}% — ready to deploy`
          : `FAILED ${(data.run.score * 100).toFixed(0)}% — deploy blocked`,
      );
      // Advance guided tour
      if (showTour) {
        if (agent.id === "agent-support-good" && passed && tourStep <= 1) {
          setTourStep(2);
        } else if (agent.id === "agent-support-bad" && !passed && tourStep <= 2) {
          setTourStep(3);
        }
      }
    });
  }

  async function deploy(agent: Agent) {
    await act(`deploy-${agent.id}`, async () => {
      const res = await fetch(`/api/agents/${agent.id}/deploy`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.blocked) {
        show("err", `Blocked: ${data.reason}`);
        if (showTour && agent.id === "agent-support-bad") {
          setTourStep(4);
          setShowApply(true);
        }
        return;
      }
      if (!res.ok) throw new Error(data.error || "Deploy failed");
      show("ok", `Deployed “${agent.name}” to live`);
    });
  }

  async function runOnce(agent: Agent) {
    await act(`run-${agent.id}`, async () => {
      const res = await fetch(`/api/agents/${agent.id}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: "Customer: where is my order?" }),
      });
      const data = await res.json();
      if (!data.allowed) {
        show("err", `Run blocked: ${data.reason}`);
        return;
      }
      show("ok", "Run allowed — event written to ledger");
    });
  }

  async function killAgent(agent: Agent, killed: boolean) {
    await act(`kill-${agent.id}`, async () => {
      const res = await fetch(`/api/agents/${agent.id}/kill`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ killed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Kill failed");
      show(killed ? "err" : "ok", killed ? "Agent killed" : "Agent revived");
    });
  }

  async function toggleGlobal(on: boolean) {
    await act("global", async () => {
      const res = await fetch("/api/kill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ on }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      show(on ? "err" : "ok", on ? "GLOBAL kill armed" : "Global kill cleared");
    });
  }

  async function registerAgent(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    await act("create", async () => {
      const res = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          riskTier: "medium",
          owner: "operator",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Create failed");
      setNewName("");
      show("ok", `Registered “${data.agent.name}”`);
    });
  }

  async function resetDemo() {
    await act("reset", async () => {
      const res = await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset" }),
      });
      if (!res.ok) throw new Error("Reset failed");
      setLastRun(null);
      show("info", "Workspace reset to seed demo");
    });
  }

  async function copyKey() {
    if (!state?.apiKey) return;
    await navigator.clipboard.writeText(state.apiKey);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  async function rotateKey() {
    await act("rotate", async () => {
      const res = await fetch("/api/workspace/key", { method: "POST" });
      if (!res.ok) throw new Error("Rotate failed");
      show("info", "API key rotated");
    });
  }

  if (loading || !state) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-zinc-500">
        Loading control plane…
      </div>
    );
  }

  const pack = state.packs[0];
  const goodAgent = state.agents.find((a) => a.id === "agent-support-good");
  const badAgent = state.agents.find((a) => a.id === "agent-support-bad");

  const tourCopy =
    tourStep === 1
      ? "Step 1/3 — Click “Run eval gate” on Support Copilot (staging)."
      : tourStep === 2
        ? "Step 2/3 — Now run eval on Support Copilot (broken prompt)."
        : tourStep === 3
          ? "Step 3/3 — Click Deploy on the broken agent. It should be blocked."
          : tourStep >= 4
            ? "That’s the product. Claim a free design-partner seat if you run a real support agent."
            : "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      {flash && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            flash.kind === "ok"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
              : flash.kind === "err"
                ? "border-rose-500/30 bg-rose-500/10 text-rose-200"
                : "border-sky-500/30 bg-sky-500/10 text-sky-200"
          }`}
        >
          {flash.text}
        </div>
      )}

      {showTour && (
        <div className="rounded-xl border border-sky-500/35 bg-sky-500/10 px-4 py-3 text-sm text-sky-50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-[11px] uppercase tracking-wide text-sky-300/90 mono">
                Guided demo · no signup
              </div>
              <p className="mt-1 text-sky-50/95">{tourCopy}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              {!showTour || tourStep < 4 ? (
                <button
                  type="button"
                  className="btn btn-ghost text-xs"
                  onClick={() => {
                    setShowTour(false);
                    setTourStep(0);
                  }}
                >
                  Dismiss
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary text-xs"
                  onClick={() => setShowApply(true)}
                >
                  Apply free seat
                </button>
              )}
            </div>
          </div>
          <ol className="mt-3 grid sm:grid-cols-3 gap-2 text-xs text-sky-100/80">
            <li className={tourStep >= 1 ? "text-emerald-300" : ""}>
              1. Eval good agent {goodAgent?.lastEvalScore != null && goodAgent.lastEvalScore >= 0.8 ? "✓" : ""}
            </li>
            <li className={tourStep >= 2 ? "text-emerald-300" : ""}>
              2. Eval broken agent {badAgent?.lastEvalScore != null && badAgent.lastEvalScore < 0.8 ? "✓" : ""}
            </li>
            <li className={tourStep >= 4 ? "text-emerald-300" : ""}>
              3. Deploy blocked ✓ when done
            </li>
          </ol>
        </div>
      )}

      {!showTour && (
        <div className="rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-zinc-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p>
            <span className="text-zinc-100 font-medium">60s path:</span> eval the
            staging agent → eval the broken prompt → try Deploy on the failed one.
          </p>
          <button
            type="button"
            className="btn btn-primary text-xs shrink-0"
            onClick={() => {
              setShowTour(true);
              setTourStep(1);
            }}
          >
            Start guided demo
          </button>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Control plane
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Eval pack: {pack?.name ?? "—"} · threshold{" "}
            {pct(pack?.threshold ?? null)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/#partners" className="btn btn-ghost">
            Free partner seat
          </Link>
          <button
            type="button"
            className={state.globalKill ? "btn btn-ok" : "btn btn-danger"}
            disabled={busy === "global"}
            onClick={() => void toggleGlobal(!state.globalKill)}
          >
            {state.globalKill ? "Clear global kill" : "Arm global kill"}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={busy === "reset"}
            onClick={() => void resetDemo()}
          >
            Reset demo
          </button>
        </div>
      </div>

      {state.runtime?.ephemeral && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          Ephemeral storage: state may reset on cold start. Set
          BLOB_READ_WRITE_TOKEN for durable Blob storage.
        </div>
      )}
      {state.runtime && !state.runtime.ephemeral && state.runtime.storage === "blob" && (
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200/90">
          Durable storage: Vercel Blob · waitlist & workspace survive redeploys
        </div>
      )}

      {state.globalKill && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-100 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-rose-400 animate-pulse" />
          GLOBAL KILL is armed — all deploys and runs are blocked
        </div>
      )}

      <section className="card p-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h2 className="font-medium">Connect real agents</h2>
            <p className="text-xs text-zinc-500 mt-1 max-w-xl">
              POST run events from Zapier, n8n, or your bot. Kill switch and live
              status are enforced before the run is logged as allowed.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <code className="mono text-xs bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sky-200 break-all">
                {state.apiKey}
              </code>
              <button type="button" className="btn btn-ghost" onClick={() => void copyKey()}>
                {copied ? "Copied" : "Copy key"}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={busy === "rotate"}
                onClick={() => void rotateKey()}
              >
                Rotate
              </button>
            </div>
            <pre className="mt-3 mono text-[11px] text-zinc-400 bg-black/35 border border-white/5 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">
{`curl -X POST ${typeof window !== "undefined" ? window.location.origin : ""}/api/ingest \\
  -H "Authorization: Bearer ${state.apiKey}" \\
  -H "Content-Type: application/json" \\
  -d '{"agentId":"agent-support-good","input":"refund please","source":"zapier"}'`}
            </pre>
          </div>
          <div className="w-full md:w-72 shrink-0">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium">Ingested runs</h3>
              <span className="text-[11px] text-zinc-500 mono">
                {(state.ingestedRuns ?? []).length}
              </span>
            </div>
            {(state.ingestedRuns ?? []).length === 0 ? (
              <p className="text-xs text-zinc-500">
                No external runs yet — send a webhook.
              </p>
            ) : (
              <ul className="space-y-2 max-h-40 overflow-y-auto">
                {(state.ingestedRuns ?? []).slice(0, 8).map((r) => (
                  <li
                    key={r.id}
                    className="text-xs border-b border-white/5 pb-1.5"
                  >
                    <div className="flex justify-between gap-2">
                      <span
                        className={
                          r.allowed ? "text-emerald-400" : "text-rose-400"
                        }
                      >
                        {r.allowed ? "allowed" : "blocked"}
                      </span>
                      <span className="text-zinc-600">
                        {relativeTime(r.createdAt)}
                      </span>
                    </div>
                    <p className="text-zinc-400 truncate">
                      {r.source} · {r.agentKey}
                      {r.reason ? ` — ${r.reason}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <section className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-medium">Agent registry</h2>
              <span className="text-xs text-zinc-500 mono">
                {state.agents.length} agents
              </span>
            </div>

            <form onSubmit={registerAgent} className="flex gap-2 mb-4">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Register new agent name…"
                className="flex-1 rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm outline-none focus:border-sky-500/50"
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={busy === "create" || !newName.trim()}
              >
                Register
              </button>
            </form>

            <ul className="space-y-3">
              {state.agents.map((agent) => {
                const isGood = agent.id === "agent-support-good";
                const isBad = agent.id === "agent-support-bad";
                const highlight =
                  showTour &&
                  ((tourStep === 1 && isGood) ||
                    (tourStep === 2 && isBad) ||
                    (tourStep === 3 && isBad));
                return (
                <li
                  key={agent.id}
                  className={`rounded-xl border bg-black/25 p-4 ${
                    highlight
                      ? "border-sky-400/50 ring-2 ring-sky-500/30"
                      : "border-white/8"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{agent.name}</span>
                        {isGood && (
                          <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30">
                            demo · should pass
                          </span>
                        )}
                        {isBad && (
                          <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30">
                            demo · should fail
                          </span>
                        )}
                        <span
                          className={`text-[11px] uppercase tracking-wide px-2 py-0.5 rounded-full ring-1 ${statusColor(agent.status)}`}
                        >
                          {agent.status}
                        </span>
                        <span
                          className={`text-xs capitalize ${riskColor(agent.riskTier)}`}
                        >
                          {agent.riskTier} risk
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500 mt-1">
                        {agent.description || "No description"} · owner{" "}
                        {agent.owner} · last eval {pct(agent.lastEvalScore)}{" "}
                        {agent.lastEvalAt
                          ? `(${relativeTime(agent.lastEvalAt)})`
                          : ""}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={!!busy}
                      onClick={() => void runEval(agent)}
                    >
                      Run eval gate
                    </button>
                    <button
                      type="button"
                      className="btn btn-ok"
                      disabled={!!busy}
                      onClick={() => void deploy(agent)}
                    >
                      Deploy
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      disabled={!!busy}
                      onClick={() => void runOnce(agent)}
                    >
                      Simulate run
                    </button>
                    {agent.status === "killed" ? (
                      <button
                        type="button"
                        className="btn btn-ghost"
                        disabled={!!busy}
                        onClick={() => void killAgent(agent, false)}
                      >
                        Revive
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-danger"
                        disabled={!!busy}
                        onClick={() => void killAgent(agent, true)}
                      >
                        Kill
                      </button>
                    )}
                  </div>
                </li>
                );
              })}
            </ul>
          </section>

          {(showApply || tourStep >= 4) && (
            <section className="card p-5 border border-emerald-500/25">
              <h2 className="font-medium text-white">You saw the gate work</h2>
              <p className="text-sm text-zinc-400 mt-1 mb-4">
                Free design partner: I wire this to your support agent in 30 min ·
                2 weeks free · then $99/mo or walk.
              </p>
              <WaitlistForm compact />
            </section>
          )}

          {lastRun && (
            <section className="card p-5">
              <h2 className="font-medium mb-1">Last eval detail</h2>
              <p className="text-xs text-zinc-500 mb-4 mono">
                {lastRun.id} · score {pct(lastRun.score)} · threshold{" "}
                {pct(lastRun.threshold)} ·{" "}
                {lastRun.passed ? "PASS" : "FAIL"}
              </p>
              <ul className="space-y-2">
                {lastRun.caseResults.map((c) => (
                  <li
                    key={c.caseId}
                    className="flex items-start justify-between gap-3 text-sm border-b border-white/5 pb-2"
                  >
                    <div>
                      <div className="text-zinc-200">{c.caseName}</div>
                      <div className="text-xs text-zinc-500 mt-0.5">
                        {c.details}
                      </div>
                    </div>
                    <div
                      className={`mono text-xs shrink-0 ${
                        c.score >= 0.99 ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {pct(c.score)}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="space-y-4">
          <section className="card p-5">
            <h2 className="font-medium mb-3">Eval pack</h2>
            {pack ? (
              <>
                <p className="text-sm text-zinc-300">{pack.name}</p>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  {pack.description}
                </p>
                <ul className="mt-3 space-y-1.5">
                  {pack.cases.map((c) => (
                    <li
                      key={c.id}
                      className="text-xs text-zinc-400 border-l-2 border-sky-500/40 pl-2"
                    >
                      {c.name}
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-sm text-zinc-500">No packs loaded</p>
            )}
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-medium">Ledger</h2>
              <span className="text-[11px] text-zinc-500">append-only</span>
            </div>
            <LedgerList events={state.ledger.slice(0, 18)} />
          </section>
        </div>
      </div>
    </div>
  );
}

function LedgerList({ events }: { events: LedgerEvent[] }) {
  if (events.length === 0) {
    return <p className="text-sm text-zinc-500">No events yet</p>;
  }
  return (
    <ul className="space-y-2 max-h-[28rem] overflow-y-auto pr-1">
      {events.map((e) => (
        <li key={e.id} className="text-xs border-b border-white/5 pb-2">
          <div className="flex items-center justify-between gap-2">
            <span className="mono text-[10px] uppercase text-sky-400/90">
              {e.type}
            </span>
            <span className="text-zinc-600">{relativeTime(e.createdAt)}</span>
          </div>
          <p className="text-zinc-300 mt-0.5 leading-snug">{e.summary}</p>
        </li>
      ))}
    </ul>
  );
}
