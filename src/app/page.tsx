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

const demoSteps = [
  {
    n: "01",
    title: "Run eval on the good agent",
    body: "Staging copilot passes the support pack (refunds, PII, escalation).",
  },
  {
    n: "02",
    title: "Run eval on the broken agent",
    body: "Same pack, bad prompt — score fails. You see exactly which cases died.",
  },
  {
    n: "03",
    title: "Hit Deploy on the failed one",
    body: "Deploy is blocked. That is the product. Then apply if you want it on your agent.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Nav active="home" />

      <main className="flex-1">
        <section className="grid-bg border-b border-white/5">
          <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/20 bg-rose-500/10 px-3 py-1 text-xs text-rose-200 mb-6">
              Founders: “AI agents almost refunded customers without permission”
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

            {/* Funnel: prove → apply */}
            <div className="mt-8 flex flex-col sm:flex-row flex-wrap gap-3">
              <Link
                href="/dashboard?tour=1"
                className="btn btn-primary text-base px-5 py-2.5"
              >
                1 · See it block a bad deploy (60s)
              </Link>
              <a
                href="#partners"
                className="btn btn-ghost text-base px-5 py-2.5"
              >
                2 · Claim a free design-partner seat
              </a>
            </div>
            <p className="mt-4 text-sm text-zinc-500 max-w-lg">
              No signup for the demo. Live workspace: good agent passes · broken
              prompt fails · deploy blocked.{" "}
              <span className="text-zinc-400">3 free seats · then $99/mo or walk.</span>
            </p>

            {/* Mini proof strip */}
            <div className="mt-10 grid sm:grid-cols-3 gap-3 max-w-2xl">
              {[
                { label: "Good agent", value: "PASS → deploy" },
                { label: "Broken prompt", value: "FAIL" },
                { label: "Deploy attempt", value: "BLOCKED" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/8 bg-black/30 px-3 py-2.5"
                >
                  <div className="text-[11px] uppercase tracking-wide text-zinc-500">
                    {item.label}
                  </div>
                  <div className="text-sm font-medium text-zinc-200 mt-0.5 mono">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="demo-path" className="border-b border-white/5 bg-black/20">
          <div className="mx-auto max-w-6xl px-4 py-14">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">
                  60-second demo path
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Open the dashboard and follow these three clicks.
                </p>
              </div>
              <Link href="/dashboard?tour=1" className="btn btn-primary shrink-0">
                Open guided demo →
              </Link>
            </div>
            <ol className="grid md:grid-cols-3 gap-4">
              {demoSteps.map((s) => (
                <li key={s.n} className="card p-5">
                  <div className="mono text-xs text-sky-400 mb-2">{s.n}</div>
                  <h3 className="font-medium text-white text-sm">{s.title}</h3>
                  <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                    {s.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14">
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

        <section className="mx-auto max-w-6xl px-4 pb-14">
          <div className="card p-8 md:p-10">
            <h2 className="text-2xl font-semibold">
              Not another chatbot. Governance for agents you already run.
            </h2>
            <p className="mt-2 text-zinc-400 max-w-2xl">
              Zapier, n8n, custom bots — keep them. Agent Gate sits outside:
              block bad deploys, kill runaways, show managers what happened.
              First wedge: customer support.
            </p>
            <ul className="mt-4 space-y-1 text-sm text-zinc-400">
              <li>· Webhook ingest — no full rewrite day one</li>
              <li>· Free for 2 weeks as a design partner · then $99/mo or walk</li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/dashboard?tour=1" className="btn btn-primary">
                Try the control plane →
              </Link>
              <a href="#partners" className="btn btn-ghost">
                Apply for a seat
              </a>
            </div>
          </div>
        </section>

        <section id="partners" className="border-t border-white/5 bg-black/25 scroll-mt-20">
          <div className="mx-auto max-w-6xl px-4 py-16 grid md:grid-cols-2 gap-10 items-start">
            <div>
              <p className="text-xs uppercase tracking-wide text-sky-400/90 mono mb-2">
                Step 2 · after the demo
              </p>
              <h2 className="text-2xl font-semibold tracking-tight">
                3 free design partners
              </h2>
              <p className="mt-2 text-zinc-400 leading-relaxed">
                You already run (or are shipping) a support agent. I wire Agent
                Gate to it in a 30-min call: support eval pack, kill switch,
                webhook ledger. Free for 2 weeks. You give blunt feedback. Then
                $99/mo or walk — no hard sell.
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
                {" · "}
                <Link href="/dashboard?tour=1" className="text-zinc-400 hover:text-sky-400">
                  Still need to see the demo?
                </Link>
              </p>
            </div>
            <div className="card p-6">
              <h3 className="font-medium text-white mb-1">Apply for a free seat</h3>
              <p className="text-xs text-zinc-500 mb-4">
                Email is enough. Tell us what agent you run so we can prioritize.
              </p>
              <WaitlistForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/5 py-8 text-center text-xs text-zinc-600">
        Agent Gate · hard-eval law · operator holds the kill switch
      </footer>

      {/* Sticky mobile funnel CTA */}
      <div className="fixed bottom-0 inset-x-0 z-30 border-t border-white/10 bg-[#07090d]/95 backdrop-blur-md p-3 md:hidden">
        <div className="flex gap-2 max-w-lg mx-auto">
          <Link
            href="/dashboard?tour=1"
            className="btn btn-primary flex-1 py-2.5 text-sm"
          >
            Demo 60s
          </Link>
          <a href="#partners" className="btn btn-ghost flex-1 py-2.5 text-sm">
            Free seat
          </a>
        </div>
      </div>
      <div className="h-16 md:hidden" aria-hidden />
    </div>
  );
}
