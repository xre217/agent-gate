import Link from "next/link";
import { Nav } from "@/components/Nav";
import { WaitlistForm } from "@/components/WaitlistForm";

const features = [
  {
    title: "Hard-eval gate",
    body: "Golden tasks block deploy when score falls below threshold. No vibes — pass/fail law.",
  },
  {
    title: "Kill switch",
    body: "One toggle kills a single agent or the whole workspace. Operator holds supremacy.",
  },
  {
    title: "Append-only ledger",
    body: "Every register, eval, blocked deploy, run, and kill is logged for managers and clients.",
  },
  {
    title: "Support eval pack",
    body: "Refunds, escalations, PII redaction — the cases that almost refunded real customers.",
  },
];

const steps = [
  "Register the agent and risk tier",
  "Run the eval pack — fail blocks ship",
  "Deploy only when gated green",
  "Pull a one-page audit anytime",
];

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Nav active="home" />

      <main className="flex-1">
        <section className="grid-bg border-b border-white/5">
          <div className="mx-auto max-w-6xl px-4 py-20 md:py-28">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/20 bg-rose-500/10 px-3 py-1 text-xs text-rose-200 mb-6">
              Founders: “AI agents almost refunded 2 customers without permission”
            </div>
            <h1 className="text-4xl md:text-6xl font-semibold tracking-tight max-w-3xl leading-[1.08]">
              Stop bad support agents
              <span className="block text-zinc-400 mt-2">
                before they hit production.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-zinc-400 leading-relaxed">
              Building the agent is easy. Proving it won&apos;t invent refunds,
              leak PII, or go rogue is not. Agent Gate is a thin control plane:
              hard-eval → kill switch → audit trail.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#partners" className="btn btn-primary text-base px-5 py-2.5">
                Free design partner (3 seats)
              </a>
              <Link href="/dashboard" className="btn btn-ghost text-base px-5 py-2.5">
                Open live demo
              </Link>
            </div>
            <p className="mt-4 text-sm text-zinc-500">
              Demo: good support agent passes · broken prompt fails · deploy
              blocked.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((f) => (
              <div key={f.title} className="card p-5">
                <h3 className="font-medium text-white">{f.title}</h3>
                <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                  {f.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="how" className="border-y border-white/5 bg-black/20">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <h2 className="text-2xl font-semibold tracking-tight">
              Golden path in under 30 minutes
            </h2>
            <ol className="mt-8 grid md:grid-cols-4 gap-4">
              {steps.map((step, i) => (
                <li key={step} className="card p-5">
                  <div className="mono text-xs text-sky-400 mb-2">0{i + 1}</div>
                  <p className="text-sm text-zinc-300">{step}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <div className="card p-8 md:p-10">
            <h2 className="text-2xl font-semibold">
              Not another chatbot. Governance for agents you already run.
            </h2>
            <p className="mt-2 text-zinc-400 max-w-2xl">
              Zapier, n8n, Lindy, custom bots — keep them. Agent Gate sits
              outside: block bad deploys, kill runaways, show managers what
              happened. First wedge: customer support.
            </p>
            <ul className="mt-4 space-y-1 text-sm text-zinc-400">
              <li>· Webhook ingest — no full rewrite day one</li>
              <li>· $99/mo after free design-partner window</li>
            </ul>
            <div className="mt-6">
              <Link href="/dashboard" className="btn btn-primary">
                Try the control plane →
              </Link>
            </div>
          </div>
        </section>

        <section id="partners" className="border-t border-white/5 bg-black/25">
          <div className="mx-auto max-w-6xl px-4 py-16 grid md:grid-cols-2 gap-10 items-start">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                3 free design partners
              </h2>
              <p className="mt-2 text-zinc-400 leading-relaxed">
                You already run (or are shipping) a support agent. I wire Agent
                Gate to it in a 30-min call: support eval pack, kill switch,
                webhook ledger. Free for 2 weeks. You give blunt feedback.
                Then $99/mo or walk — no hard sell.
              </p>
              <ul className="mt-4 space-y-1.5 text-sm text-zinc-500">
                <li>· Must have a real agent or automation in flight</li>
                <li>· Support / refunds / tickets preferred</li>
                <li>· 3 seats only — first come, first served</li>
              </ul>
              <p className="mt-4 text-sm text-zinc-500">
                Prefer email?{" "}
                <a
                  className="text-sky-400 hover:underline"
                  href="mailto:trefong@gmail.com?subject=Agent%20Gate%20design%20partner"
                >
                  trefong@gmail.com
                </a>
              </p>
            </div>
            <div className="card p-6">
              <WaitlistForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/5 py-8 text-center text-xs text-zinc-600">
        Agent Gate · hard-eval law · operator holds the kill switch
      </footer>
    </div>
  );
}
