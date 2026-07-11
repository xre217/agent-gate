"use client";

import { useState } from "react";

export function WaitlistForm({ compact }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "dup" | "err">(
    "idle",
  );
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          company: company || undefined,
          role: role || "design-partner",
          note:
            note ||
            "Design partner interest: free 2-week setup for support agent",
          source: compact ? "dashboard-cta" : "design-partner",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      if (data.alreadyJoined) {
        setStatus("dup");
        setMessage(
          "You're already on the list. Email trefong@gmail.com with “Agent Gate seat” to jump the queue.",
        );
      } else {
        setStatus("ok");
        setMessage(
          "Got it — you're on the design-partner list. Next: email trefong@gmail.com with your agent stack so we can book the 30-min setup while seats remain.",
        );
        setEmail("");
        setCompany("");
        setRole("");
        setNote("");
      }
    } catch (err) {
      setStatus("err");
      setMessage(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  if (status === "ok" || status === "dup") {
    return (
      <div className="space-y-3">
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            status === "dup"
              ? "border-sky-500/30 bg-sky-500/10 text-sky-100"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-100"
          }`}
        >
          {message}
        </div>
        <a
          className="btn btn-primary w-full sm:w-auto px-5 py-2.5"
          href={`mailto:trefong@gmail.com?subject=${encodeURIComponent(
            "Agent Gate design partner — claim seat",
          )}&body=${encodeURIComponent(
            "Hi Tre — I applied on the site.\n\nAgent / stack:\nCompany:\nBest time for a 30-min setup:\n",
          )}`}
        >
          Email now to claim a seat →
        </a>
        <p className="text-xs text-zinc-500">
          3 free seats · 2 weeks · blunt feedback · then $99/mo or walk
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className={compact ? "space-y-3" : "space-y-3 max-w-md"}
    >
      <div className="space-y-2">
        <label className="block">
          <span className="text-[11px] uppercase tracking-wide text-zinc-500">
            Work email *
          </span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="mt-1 w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-sky-500/50"
          />
        </label>
        {!compact && (
          <>
            <label className="block">
              <span className="text-[11px] uppercase tracking-wide text-zinc-500">
                What agent do you run? *
              </span>
              <input
                type="text"
                required
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. n8n refund bot, Zendesk + GPT, custom support agent"
                className="mt-1 w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-sky-500/50"
              />
            </label>
            <label className="block">
              <span className="text-[11px] uppercase tracking-wide text-zinc-500">
                Company
              </span>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Optional"
                className="mt-1 w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-sky-500/50"
              />
            </label>
            <label className="block">
              <span className="text-[11px] uppercase tracking-wide text-zinc-500">
                Role
              </span>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Founder, ops, support lead…"
                className="mt-1 w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-sky-500/50"
              />
            </label>
          </>
        )}
        {compact && (
          <label className="block">
            <span className="text-[11px] uppercase tracking-wide text-zinc-500">
              Agent stack (optional)
            </span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="n8n / Zapier / custom…"
              className="mt-1 w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-sky-500/50"
            />
          </label>
        )}
        <button
          type="submit"
          disabled={status === "loading"}
          className="btn btn-primary w-full sm:w-auto px-5 py-2.5"
        >
          {status === "loading" ? "Submitting…" : "Apply as free design partner"}
        </button>
      </div>
      {message && status === "err" && (
        <p className="text-sm text-rose-300">{message}</p>
      )}
      <p className="text-xs text-zinc-500">
        3 free seats · 2 weeks · you give blunt feedback · then $99/mo or walk
      </p>
    </form>
  );
}
