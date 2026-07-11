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
      <div className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight shrink-0">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400 to-indigo-600 text-xs font-bold">
            AG
          </span>
          Agent Gate
        </Link>
        <nav className="flex items-center gap-1 flex-wrap justify-end">
          {link("/", "home", "Product")}
          {link("/dashboard", "dashboard", "Demo")}
          {link("/audit", "audit", "Audit")}
          <a
            href="/#partners"
            className="text-sm px-3 py-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 hidden sm:inline"
          >
            Partners
          </a>
          <Link
            href="/dashboard?tour=1"
            className="btn btn-primary text-xs px-3 py-1.5 ml-1"
          >
            Try demo
          </Link>
        </nav>
      </div>
    </header>
  );
}
