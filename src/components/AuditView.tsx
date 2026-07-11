"use client";

import { useCallback, useEffect, useState } from "react";
import type { AuditReport } from "@/lib/types";
import { pct, relativeTime, statusColor } from "@/lib/format";

export function AuditView() {
  const [report, setReport] = useState<AuditReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/audit", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load audit");
      setReport((await res.json()) as AuditReport);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-[var(--danger)]">
        {error}
      </div>
    );
  }

  if (!report) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-[var(--muted)]">
        Generating audit report…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl tracking-tight text-[#f0ebe4]">
            Audit report
          </h1>
          <p className="text-xs text-[var(--muted)] mono mt-1">
            Generated {new Date(report.generatedAt).toLocaleString()}
          </p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => void load()}>
          Refresh
        </button>
      </div>

      <div className="card-glass p-6 space-y-4 print:border print:shadow-none">
        <div className="flex flex-wrap gap-4 text-sm">
          <Stat label="Agents" value={String(report.agentCount)} />
          <Stat label="Live" value={String(report.liveCount)} />
          <Stat label="Killed" value={String(report.killedCount)} />
          <Stat
            label="Avg eval"
            value={pct(report.averagePassRate)}
          />
          <Stat
            label="Global kill"
            value={report.globalKill ? "ARMED" : "off"}
            danger={report.globalKill}
          />
        </div>

        <p className="text-sm text-[#e8e4df] leading-relaxed border-t border-white/5 pt-4">
          {report.summary}
        </p>

        <div className="border-t border-white/5 pt-4">
          <h2 className="text-sm font-medium mb-3">Agents</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-[var(--muted)]">
                <th className="pb-2 font-medium">Name</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium">Risk</th>
                <th className="pb-2 font-medium">Eval</th>
              </tr>
            </thead>
            <tbody>
              {report.agents.map((a) => (
                <tr key={a.id} className="border-t border-white/5">
                  <td className="py-2.5">{a.name}</td>
                  <td className="py-2.5">
                    <span
                      className={`text-[11px] uppercase px-2 py-0.5 rounded-full ring-1 ${statusColor(a.status)}`}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="py-2.5 capitalize text-[var(--muted)]">
                    {a.riskTier}
                  </td>
                  <td className="py-2.5 mono text-xs">
                    {pct(a.lastEvalScore)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-white/5 pt-4">
          <h2 className="text-sm font-medium mb-3">Recent incidents</h2>
          {report.recentIncidents.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">None recorded</p>
          ) : (
            <ul className="space-y-2">
              {report.recentIncidents.map((e) => (
                <li key={e.id} className="text-sm">
                  <span className="mono text-[10px] uppercase text-[var(--danger)] mr-2">
                    {e.type}
                  </span>
                  <span className="text-[#e8e4df]">{e.summary}</span>
                  <span className="text-[#6b6560] text-xs ml-2">
                    {relativeTime(e.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <p className="text-xs text-[#6b6560] text-center mono">
        One-page audit for managers · use browser print for PDF
      </p>
    </div>
  );
}

function Stat({
  label,
  value,
  danger,
}: {
  label: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <div className="rounded-lg bg-black/30 border border-white/5 px-3 py-2 min-w-[5.5rem]">
      <div className="text-[10px] uppercase tracking-wide text-[var(--muted)]">
        {label}
      </div>
      <div
        className={`text-lg font-medium mono ${danger ? "text-[var(--danger)]" : "text-[#f0ebe4]"}`}
      >
        {value}
      </div>
    </div>
  );
}
