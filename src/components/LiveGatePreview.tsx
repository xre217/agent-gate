"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Phase =
  | "idle"
  | "eval_running"
  | "eval_done"
  | "deploy_attempt"
  | "deploy_blocked"
  | "deploy_ok";

type LedgerRow = {
  id: string;
  type: string;
  detail: string;
  ageSec: number;
};

const INITIAL_LEDGER: LedgerRow[] = [
  {
    id: "seed-1",
    type: "eval_completed",
    detail: "staging agent — 100%",
    ageSec: 8,
  },
  {
    id: "seed-2",
    type: "deploy_blocked",
    detail: "broken prompt — score below 80%",
    ageSec: 5,
  },
];

function formatAge(sec: number): string {
  if (sec < 1) return "just now";
  if (sec < 60) return `${sec}s ago`;
  return `${Math.floor(sec / 60)}m ago`;
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = () => setReduced(mq.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return reduced;
}

export function LiveGatePreview() {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<Phase>(reducedMotion ? "eval_done" : "idle");
  const [goodScore, setGoodScore] = useState(reducedMotion ? 100 : 0);
  const [badScore, setBadScore] = useState(reducedMotion ? 21 : 0);
  const [goodStatus, setGoodStatus] = useState(
    reducedMotion ? "gated" : "draft",
  );
  const [badStatus, setBadStatus] = useState(
    reducedMotion ? "deploy blocked" : "draft",
  );
  const [killArmed, setKillArmed] = useState(false);
  const [ledger, setLedger] = useState<LedgerRow[]>(INITIAL_LEDGER);
  const [showScan, setShowScan] = useState(false);
  const [deployFlash, setDeployFlash] = useState(false);
  const cycleRef = useRef(0);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const prependLedger = useCallback((type: string, detail: string) => {
    setLedger((prev) => [
      { id: `${Date.now()}-${type}`, type, detail, ageSec: 0 },
      ...prev.map((r) => ({ ...r, ageSec: r.ageSec + 1 })),
    ].slice(0, 5));
  }, []);

  const resetAgents = useCallback(() => {
    setGoodScore(0);
    setBadScore(0);
    setGoodStatus("draft");
    setBadStatus("draft");
    setDeployFlash(false);
  }, []);

  useEffect(() => {
    if (reducedMotion || killArmed) return;

    const runCycle = () => {
      cycleRef.current += 1;
      const cycle = cycleRef.current;

      resetAgents();
      setPhase("eval_running");
      setShowScan(true);
      prependLedger("eval_started", "support pack v1");

      window.setTimeout(() => {
        setGoodScore(100);
        setBadScore(21);
      }, 100);

      window.setTimeout(() => {
        setShowScan(false);
        setPhase("eval_done");
        setGoodStatus("gated");
        setBadStatus("deploy blocked");
        prependLedger("eval_completed", "staging agent — 100%");
        prependLedger("eval_completed", "broken prompt — 21%");
      }, 1200);

      window.setTimeout(() => {
        setPhase("deploy_attempt");
        setDeployFlash(true);
        setBadStatus("deploying…");
      }, 2200);

      window.setTimeout(() => {
        setDeployFlash(false);
        setPhase("deploy_blocked");
        setBadStatus("deploy blocked");
        prependLedger("deploy_blocked", "broken prompt — score below 80%");
      }, 3200);

      if (cycle % 2 === 0) {
        window.setTimeout(() => {
          setPhase("deploy_ok");
          setGoodStatus("live");
          prependLedger("deployed", "staging agent — score 100%");
        }, 4200);

        window.setTimeout(() => {
          setGoodStatus("gated");
          setPhase("idle");
        }, 5200);
      } else {
        window.setTimeout(() => {
          setPhase("idle");
        }, 4200);
      }
    };

    runCycle();
    tickRef.current = setInterval(runCycle, 10000);

    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [reducedMotion, killArmed, prependLedger, resetAgents]);

  useEffect(() => {
    if (reducedMotion) return;
    const id = setInterval(() => {
      setLedger((prev) =>
        prev.map((r) => ({ ...r, ageSec: r.ageSec + 1 })),
      );
    }, 1000);
    return () => clearInterval(id);
  }, [reducedMotion]);

  const blockedOverlay = killArmed ? "runs blocked" : null;

  return (
    <div className="card-glass card-glow overflow-hidden text-sm relative">
      {showScan && <div className="gate-scan-line top-0" aria-hidden />}
      <div className="grid md:grid-cols-3 md:grid-rows-2 gap-px bg-white/5">
        <div className="md:col-span-2 md:row-span-2 bg-[#050505]/80 p-5 space-y-4 relative">
          <div className="text-xs text-[var(--muted)] mono">Eval status</div>
          <div className="space-y-4">
            <AgentRow
              name="Support Copilot (staging)"
              score={goodScore}
              status={blockedOverlay ?? goodStatus}
              ok
              phase={phase}
            />
            <AgentRow
              name="Support Copilot (broken prompt)"
              score={badScore}
              status={blockedOverlay ?? badStatus}
              ok={false}
              phase={phase}
              flash={deployFlash}
            />
          </div>
        </div>

        <div className="bg-[#050505]/80 p-4 flex flex-col justify-center">
          <div className="text-[10px] mono text-[var(--muted)] uppercase tracking-wide">
            Threshold
          </div>
          <div className="font-display text-2xl text-[#f0ebe4] mt-1">80%</div>
          <div className="eval-bar eval-bar-threshold mt-2">
            <div
              className="eval-bar-fill eval-bar-fill--ok"
              style={{
                width: `${Math.min(goodScore, 100)}%`,
              }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setKillArmed((k) => !k)}
          className={`bg-[#050505]/80 p-4 flex flex-col justify-center text-left transition ${
            killArmed ? "kill-armed" : "hover:bg-white/3"
          }`}
          aria-pressed={killArmed}
        >
          <div className="text-[10px] mono text-[var(--muted)] uppercase tracking-wide">
            Kill switch
          </div>
          <div
            className={`mono text-sm mt-1 ${
              killArmed ? "text-[var(--accent)]" : "text-[var(--muted)]"
            }`}
          >
            {killArmed ? "armed on" : "armed off"}
          </div>
          <div className="text-[10px] text-[#6b6560] mt-1">
            {killArmed ? "click to disarm" : "click to arm"}
          </div>
        </button>

        <div className="md:col-span-3 bg-[#050505]/80 p-4 border-t border-white/5">
          <div className="text-xs text-[var(--muted)] mono mb-2">Ledger</div>
          <div className="space-y-1.5">
            {ledger.map((row, i) => (
              <div
                key={row.id}
                className={`mono text-xs flex justify-between gap-4 text-[var(--muted)] ${
                  i === 0 ? "ledger-enter" : ""
                }`}
              >
                <span
                  className={
                    row.type === "deploy_blocked"
                      ? "text-[var(--danger)]"
                      : row.type === "deployed" || row.type === "eval_completed"
                        ? "text-[var(--ok)]"
                        : ""
                  }
                >
                  {row.type}
                </span>
                <span className="truncate flex-1 text-right">{row.detail}</span>
                <span className="text-[#6b6560] shrink-0 w-14 text-right">
                  {formatAge(row.ageSec)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AgentRow({
  name,
  score,
  status,
  ok,
  phase,
  flash,
}: {
  name: string;
  score: number;
  status: string;
  ok: boolean;
  phase: Phase;
  flash?: boolean;
}) {
  const isRunning = phase === "eval_running";
  const statusColor = ok
    ? score >= 80
      ? "text-[var(--ok)]"
      : "text-[var(--muted)]"
    : score > 0 && score < 80
      ? "text-[var(--danger)]"
      : "text-[var(--muted)]";

  return (
    <div className={`flex items-start gap-2 ${flash ? "deploy-flash rounded-lg px-1 -mx-1" : ""}`}>
      <span
        className={`status-dot mt-1.5 shrink-0 ${
          ok ? "status-dot--ok" : "status-dot--fail"
        } ${isRunning ? "opacity-60" : ""}`}
      />
      <div className="flex-1 min-w-0">
        <div className="text-[#e8e4df]">{name}</div>
        <div className={`mono text-xs mt-0.5 ${statusColor}`}>
          {isRunning && score === 0
            ? "eval running…"
            : `eval ${score}% · ${status}`}
        </div>
        <div className="eval-bar mt-1.5">
          <div
            className={`eval-bar-fill ${ok ? "eval-bar-fill--ok" : "eval-bar-fill--fail"}`}
            style={{ width: `${score}%` }}
          />
        </div>
      </div>
    </div>
  );
}
