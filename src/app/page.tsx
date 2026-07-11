import Link from "next/link";
import { GateAmbient } from "@/components/GateAmbient";
import { LiveGatePreview } from "@/components/LiveGatePreview";
import { Nav } from "@/components/Nav";
import { WaitlistForm } from "@/components/WaitlistForm";
import { OPERATOR_EMAIL, mailtoOperator } from "@/lib/contact";

const stackTags = ["Zapier", "n8n", "Lindy", "custom"];

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Nav active="home" />

      <main className="flex-1">
        <section className="border-b border-white/5">
          <div className="mx-auto max-w-5xl px-4 py-20 md:py-28 ambient-wrap">
            <div className="ambient-orb" aria-hidden />
            <h1 className="font-display text-5xl md:text-7xl font-bold tracking-[-0.03em] text-[#f0ebe4] max-w-4xl leading-[1.05] animate-in">
              A gate for support agents before they go live
            </h1>
            <p className="mt-6 text-lg text-[var(--muted)] leading-relaxed prose-section animate-in animate-in-delay-1">
              I almost let a support bot approve a refund it shouldn&apos;t have.
              Agent Gate is the gate I wished existed: run golden tasks before
              deploy, flip a kill switch, keep a ledger managers can read.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4 animate-in animate-in-delay-2">
              <Link
                href="/dashboard?tour=1"
                className="btn btn-primary text-base px-6 py-3"
              >
                See the 60-second demo
              </Link>
              <a
                href="#partners"
                className="text-sm text-[var(--muted)] hover:text-[#e8e4df] underline-offset-4 hover:underline"
              >
                Looking for design partners
              </a>
            </div>
            <GateAmbient />
          </div>
        </section>

        <section className="border-b border-white/5">
          <div className="mx-auto max-w-5xl px-4 py-16 md:py-20">
            <p className="mono text-xs text-[#6b6560] mb-2">01 — Demo</p>
            <h2 className="font-display text-3xl text-[#f0ebe4]">
              What you&apos;ll see
            </h2>
            <div className="mt-4 space-y-3 text-[var(--muted)] leading-relaxed prose-section">
              <p>
                Run eval on the staging support agent — it passes. Run the same
                pack on a broken prompt — score drops. Hit Deploy on the failed
                one — blocked. That&apos;s the whole product.
              </p>
            </div>

            <div className="mt-10">
              <LiveGatePreview />
            </div>

            <p className="mt-8">
              <Link
                href="/dashboard?tour=1"
                className="text-sm text-[#e8e4df] hover:underline underline-offset-4"
              >
                Open the live demo →
              </Link>
            </p>
          </div>
        </section>

        <section className="border-b border-white/5">
          <div className="mx-auto max-w-5xl px-4 py-16 md:py-20">
            <p className="mono text-xs text-[#6b6560] mb-2">02 — Audience</p>
            <div className="grid md:grid-cols-2 gap-10 items-start">
              <div>
                <h2 className="font-display text-3xl text-[#f0ebe4]">
                  Who it&apos;s for
                </h2>
                <div className="mt-4 text-[var(--muted)] leading-relaxed space-y-4">
                  <p>
                    Teams already running support agents on Zapier, n8n, Lindy, or
                    custom code. Not another chatbot builder — a thin layer
                    outside your existing stack.
                  </p>
                  <p>
                    Webhook ingest on day one. No full rewrite. First wedge is
                    customer support: refunds, escalations, PII.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 md:pt-12">
                {stackTags.map((tag) => (
                  <span
                    key={tag}
                    className="mono text-xs px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-[var(--muted)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="partners" className="scroll-mt-24">
          <div className="mx-auto max-w-5xl px-4 py-16 md:py-20">
            <p className="mono text-xs text-[#6b6560] mb-2">03 — Partners</p>
            <div className="grid md:grid-cols-2 gap-10 items-start">
              <div className="md:border-r md:border-white/5 md:pr-10">
                <h2 className="font-display text-3xl text-[#f0ebe4]">
                  Design partners
                </h2>
                <p className="mt-4 text-[var(--muted)] leading-relaxed">
                  I&apos;m looking for 3 people who already run (or are shipping) a
                  support agent. I&apos;ll wire Agent Gate to your workflow in a
                  30-minute call — eval pack, kill switch, webhook ledger. Free
                  for 2 weeks while you give blunt feedback. After that, $99/mo or
                  walk. No hard sell.
                </p>
                <p className="mt-4 text-sm text-[#6b6560]">
                  Prefer email?{" "}
                  <a
                    className="text-[#e8e4df] hover:underline underline-offset-4"
                    href={mailtoOperator("Agent Gate design partner")}
                  >
                    {OPERATOR_EMAIL}
                  </a>
                </p>
              </div>
              <div className="card-glass p-6">
                <WaitlistForm />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/5 py-8 text-center mono text-xs text-[#6b6560]">
        Agent Gate ·{" "}
        <a
          href={mailtoOperator("Agent Gate")}
          className="text-[var(--muted)] hover:text-[#e8e4df] hover:underline underline-offset-4"
        >
          {OPERATOR_EMAIL}
        </a>
      </footer>
    </div>
  );
}
