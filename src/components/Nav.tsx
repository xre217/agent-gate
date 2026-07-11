import Link from "next/link";

export function Nav({ active }: { active?: "home" | "dashboard" | "audit" }) {
  const link = (href: string, key: typeof active, label: string) => (
    <Link
      href={href}
      className={`text-sm px-3 py-1.5 rounded-full transition ${
        active === key
          ? "bg-white/10 text-[#e8e4df]"
          : "text-[var(--muted)] hover:text-[#e8e4df] hover:bg-white/5"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-4 z-40 px-4">
      <div className="mx-auto max-w-5xl rounded-full border border-white/10 bg-black/40 backdrop-blur-xl px-2 h-12 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="font-display font-bold tracking-tight text-[#e8e4df] shrink-0 pl-2"
        >
          Agent Gate
        </Link>
        <nav className="flex items-center gap-0.5 flex-wrap justify-end">
          {link("/", "home", "Home")}
          {link("/dashboard", "dashboard", "Demo")}
          {link("/audit", "audit", "Audit")}
          <a
            href="/#partners"
            className="text-sm px-3 py-1.5 rounded-full text-[var(--muted)] hover:text-[#e8e4df] hover:bg-white/5 hidden sm:inline"
          >
            Partners
          </a>
        </nav>
      </div>
    </header>
  );
}
