# Dev.to (free) — paste at https://dev.to/new

**Title:**
```
I built a hard-eval gate + kill switch for AI support agents
```

**Tags:** `ai` `saas` `javascript` `opensource`

**Body:**
```markdown
## The near-miss

I almost shipped a support bot that would have approved refunds outside policy.

The demo looked great. FAQ answers were fine. The dangerous part was **actions** — refunds, credits, account changes — with no hard gate before production.

## What I built

**Agent Gate** is a thin control plane for agents you already run (Zapier, n8n, custom):

1. **Hard-eval golden tasks** — deploy blocks if score is below threshold (refunds, escalation, PII)
2. **Kill switch** — global or per-agent
3. **Append-only ledger** — managers can read what ran

Not another chatbot or orchestrator. Governance only.

## Try it

- Demo: https://agent-gate-alpha.vercel.app/dashboard  
  (good agent passes · broken prompt fails · deploy blocked)
- Source: https://github.com/xre217/agent-gate

## Looking for design partners

3 free seats · 2-week setup help if you already run a support agent · then $99/mo or walk.

Apply: https://agent-gate-alpha.vercel.app/#partners

## Question

How do you gate agent prompt/workflow changes before prod today?
```
