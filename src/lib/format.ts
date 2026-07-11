export function pct(score: number | null | undefined): string {
  if (score === null || score === undefined) return "—";
  return `${Math.round(score * 100)}%`;
}

export function relativeTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const diff = Date.now() - new Date(iso).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return new Date(iso).toLocaleString();
}

export function statusColor(status: string): string {
  switch (status) {
    case "live":
      return "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30";
    case "gated":
      return "bg-sky-500/15 text-sky-300 ring-sky-500/30";
    case "killed":
      return "bg-rose-500/15 text-rose-300 ring-rose-500/30";
    case "draft":
    default:
      return "bg-zinc-500/15 text-zinc-300 ring-zinc-500/30";
  }
}

export function riskColor(tier: string): string {
  switch (tier) {
    case "critical":
      return "text-rose-400";
    case "high":
      return "text-orange-400";
    case "medium":
      return "text-amber-400";
    default:
      return "text-zinc-400";
  }
}
