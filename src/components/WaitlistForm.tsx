"use client";

import { useState } from "react";
import { OPERATOR_EMAIL, mailtoOperator } from "@/lib/contact";

const inputClass = "input-modern mt-1";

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
          `You're already on the list — email ${OPERATOR_EMAIL} if you want to bump your spot.`,
        );
      } else {
        setStatus("ok");
        setMessage(
          `Got it — I'll reply from ${OPERATOR_EMAIL} to book the setup call.`,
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
        <div className="card-glass px-4 py-3 text-sm text-[#e8e4df]">
          {message}
        </div>
        <a
          className="btn btn-primary w-full sm:w-auto px-5 py-2.5"
          href={mailtoOperator(
            "Agent Gate design partner",
            "Hi Tre — I applied on the site.\n\nAgent / stack:\nCompany:\nBest time for a 30-min setup:\n",
          )}
        >
          Email {OPERATOR_EMAIL} →
        </a>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className={compact ? "space-y-3" : "space-y-3 max-w-md"}
    >
      <div className="space-y-3">
        <label className="block">
          <span className="text-sm text-[var(--muted)]">Work email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className={inputClass}
          />
        </label>
        {!compact && (
          <>
            <label className="block">
              <span className="text-sm text-[var(--muted)]">
                What agent are you running?
              </span>
              <input
                type="text"
                required
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. n8n refund bot, Zendesk + GPT"
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="text-sm text-[var(--muted)]">Company</span>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Optional"
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="text-sm text-[var(--muted)]">Role</span>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Founder, ops, support lead…"
                className={inputClass}
              />
            </label>
          </>
        )}
        {compact && (
          <label className="block">
            <span className="text-sm text-[var(--muted)]">Agent stack</span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="n8n / Zapier / custom…"
              className={inputClass}
            />
          </label>
        )}
        <button
          type="submit"
          disabled={status === "loading"}
          className="btn btn-primary w-full sm:w-auto px-5 py-2.5"
        >
          {status === "loading" ? "Sending…" : "Send a note"}
        </button>
      </div>
      {message && status === "err" && (
        <p className="text-sm text-[var(--danger)]">{message}</p>
      )}
    </form>
  );
}
