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
          source: "design-partner",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      if (data.alreadyJoined) {
        setStatus("dup");
        setMessage("You're already on the list — we'll email you.");
      } else {
        setStatus("ok");
        setMessage(
          "You're in. Reply to the confirmation path: we'll book a 30-min setup if seats remain.",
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

  return (
    <form
      onSubmit={onSubmit}
      className={compact ? "space-y-3" : "space-y-3 max-w-md"}
    >
      <div className="space-y-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className="w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-sky-500/50"
        />
        {!compact && (
          <>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Company"
              className="w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-sky-500/50"
            />
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What agent do you run? (Zapier, n8n, custom…)"
              className="w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-sky-500/50"
            />
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Role (founder, ops, support lead…)"
              className="w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-sky-500/50"
            />
          </>
        )}
        <button
          type="submit"
          disabled={status === "loading"}
          className="btn btn-primary w-full sm:w-auto px-5 py-2.5"
        >
          {status === "loading" ? "Submitting…" : "Apply as free design partner"}
        </button>
      </div>
      {message && (
        <p
          className={`text-sm ${
            status === "err"
              ? "text-rose-300"
              : status === "dup"
                ? "text-sky-300"
                : "text-emerald-300"
          }`}
        >
          {message}
        </p>
      )}
      <p className="text-xs text-zinc-500">
        3 free seats · 2 weeks · you give blunt feedback · then $99/mo or walk
      </p>
    </form>
  );
}
