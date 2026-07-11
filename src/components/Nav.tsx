import Link from "next/link";

export function Nav({ active }: { active?: "home" | "dashboard" | "audit" }) {
  const link = (href: string, key: typeof active, label: string) => (
    <Link
      href={href}
      className={`text-sm px-3 py-1.5 rounded-lg transition ${
        active === key
          ? "bg-white/10 text-white"
          : "text-zinc-400 hover:text-white hover:bg-white/5"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <header className="border-b border-white/5 sticky top-0 z-40 backdrop-blur-md bg-[#07090d]/70">
      <div className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400 to-indigo-600 text-xs font-bold">
            AG
          </span>
          Agent Gate
        </Link>
        <nav className="flex items-center gap-1">
          {link("/", "home", "Product")}
          {link("/dashboard", "dashboard", "Dashboard")}
          {link("/audit", "audit", "Audit")}
        </nav>
      </div>
    </header>
  );
}
