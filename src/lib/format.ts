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
      return "bg-[#5a9a6e]/15 text-[#9bc4a8] ring-[#5a9a6e]/30";
    case "gated":
      return "bg-[#c9a227]/15 text-[#d4b85a] ring-[#c9a227]/30";
    case "killed":
      return "bg-[#c45c5c]/15 text-[#d4a0a0] ring-[#c45c5c]/30";
    case "draft":
    default:
      return "bg-white/5 text-[#9a948c] ring-white/10";
  }
}

export function riskColor(tier: string): string {
  switch (tier) {
    case "critical":
      return "text-[#c45c5c]";
    case "high":
      return "text-[#c9a227]";
    case "medium":
      return "text-[#9a948c]";
    default:
      return "text-[#6b6560]";
  }
}
