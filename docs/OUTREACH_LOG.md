# Agent Gate — outreach log

**Demo:** https://agent-gate-alpha.vercel.app  
**Partners CTA:** https://agent-gate-alpha.vercel.app/#partners  
**GTM diagnosis:** `docs/GTM_DIAGNOSIS.md`  
**Public posts to paste:** `docs/PUBLIC_POSTS.md`

---

## Diagnosis (why 0 replies)

Emailed `support@` / `info@` / enterprise sinks + “would you pay $99?” with no incentive = black hole.  
**Fix:** free design-partner seats + pain-first landing + founder-ish emails + **public posts** (human must paste).

---

## Design-partner wave (NEW offer) — sent

| To | Angle |
|----|--------|
| hi@omar.dev | Personal email · Clanker / legal exposure |
| johnk@grivo.io | Grivo founder · free seat |
| bhanu@sitegpt.ai | SiteGPT founder · free seat |
| hello@shipfa.st | Indie distribution ask |
| hello@madebystudioone.com | Agency · free client wire-up |

Offer: **3 free 2-week design partners** → $99/mo or walk.

---

## Founder-targeted wave (post Cursor landing verify) — sent 2026-07-11

**Prod deploy:** https://agent-gate-alpha.vercel.app (alias live after `vercel --prod`)  
**Template:** `docs/DESIGN_PARTNER_POSTS.md` founder DM

| To | Why |
|----|-----|
| hi@omar.dev | Founder-personal · agents / support |
| johnk@grivo.io | Grivo founder |
| bhanu@sitegpt.ai | SiteGPT founder |
| hello@shipfa.st | Indie maker distribution |
| hello@madebystudioone.com | Automation agency |
| hello@braintrust.dev | Eval platform (complementary) |
| contact@helicone.ai | LLM observability (complementary) |
| contact@patronus.ai | AI eval (complementary) |

---

## Prior waves (mostly support@ — low expected response)

Waves 1–3: ~25 touches to support/info/community. **0 replies.** Lessons applied above.

---

## Success metric (reset)

| Old vanity | New real |
|------------|----------|
| Emails sent | — |
| | **3 design partner apps/calls** OR **3 written pay answers from people who run agents** |

---

## Reddit — DEAD (user confirmed take-down; pivot executed)

Do not retry. See `docs/DISTRIBUTION_PIVOT.md` + `docs/PIVOT_PASTE.md`.

## Pivot actions (2026-07-11)

| Action | Status |
|--------|--------|
| Founder day-bumps (8) | **SENT** — Reddit-out pivot note |
| `docs/PIVOT_PASTE.md` | IH + Show HN + X copy |
| `docs/LINKEDIN_DMS.md` | 10 DM templates |
| Reddit | Abandoned |

## Indie Hackers take-over (2026-07-11)

| Step | Status |
|------|--------|
| Account created by user | ✅ |
| Compose page opened | ✅ `indiehackers.com/post/new` |
| Body on clipboard | ✅ |
| Auto-fill script | `scripts/post-indiehackers.command` |
| Publish click | ⏳ User must click Publish (no IH API / session for Grok) |
| Live post URL | ⏳ paste to Grok when done |

## Next human actions

| Priority | Channel | Action |
|----------|---------|--------|
| 1 | **Indie Hackers** | **Click Publish** on open compose (body already clipboard) |
| 2 | **LinkedIn** | 3 DMs from `docs/LINKEDIN_DMS.md` |
| 3 | **X** | Replies only — `docs/PIVOT_PASTE.md` § X |
| ❌ | Reddit / Show HN | Dead / deferred |

---

## Reply tracking (founder wave — update as replies land)

**Templates:** `docs/REPLY_TEMPLATES.md`  
**Grok:** say `check replies` to draft responses from Gmail threads.

| Recipient | Sent | Replied | Sentiment | Next action | Call booked |
|-----------|------|---------|-----------|-------------|-------------|
| hi@omar.dev | 2026-07-11 | | | | |
| johnk@grivo.io | 2026-07-11 | | | | |
| bhanu@sitegpt.ai | 2026-07-11 | | | | |
| hello@shipfa.st | 2026-07-11 | | | | |
| hello@madebystudioone.com | 2026-07-11 | | | | |
| hello@braintrust.dev | 2026-07-11 | | | | |
| contact@helicone.ai | 2026-07-11 | | | | |
| contact@patronus.ai | 2026-07-11 | | | | |

---

## Deferred until ≥3 design-partner signals

Do **not** build until validation lands (see `docs/GTM_DIAGNOSIS.md`):

- Stripe / auth / multi-tenant
- Second eval pack
- Zapier OAuth plugin
- Postgres / Neon migration
- Additional cold email waves (wave 2 already sent)

## Auto wave (40-min break automation)

| To | Angle |
|----|--------|
| adam@agentops.ai | Agent observability complementary |
| founders@vibrantlabs.com | Ragas / eval complementary |
| team@vibrantlabs.com | Same |
| hello@flowiseai.com | Agent builder users |
| hello@dify.ai | Agent apps |
| hello@magentic.ai | Partner fit |

GitHub: discussion comment + issue #2 comment + LAUNCH.md + release already live.

## Monitor engagement (2026-07-11)

| Source | Who | Signal | Action |
|--------|-----|--------|--------|
| Gist launch comment | @solar-flare99 | Positive · built prismor (runtime security between agent/tools) | Replied on gist · complementary invite |
| Waitlist | — | count still 1 | none |
| Email | — | no human replies | bounces: vibrantlabs founders@, braintrust hello@ |

Prismor: https://github.com/PrismorSec/prismor

## Helped Prismor (2026-07-11)

- Found bug: `verify_registry.sh` fails — `surface: http` / `blocking: client-side` missing from enums
- PR: https://github.com/PrismorSec/prismor/pull/175
- Starred repo · gist follow-up comments to @solar-flare99

### Prismor maintainer note (2026-07-11)
- Posted stack note on PR #177 (links #175/#176/#177)
- Waiting on first-time CI approval + review; no new PRs for 48–72h

### Demand push (2026-07-11) — chose Agent Gate free channels over more Prismor PRs
- Judgment: bottleneck = demand (waitlist=1), not Prismor code; #175–#177 waiting on maintainer
- Prepared: Dev.to body → clipboard; opened dev.to/new, n8n community, LinkedIn messaging
- X reply targets + drafts: docs/NEXT_5MIN.md
- Prismor babysit: all 3 PRs OPEN mergeable, checks empty/action_required; no new PR
- User action remaining: publish Dev.to + 3 X replies + 3 LinkedIn DMs (~10 min)

### Constraint (2026-07-11): NO SOCIAL MEDIA
- User rule: no X / LinkedIn / Reddit / Dev.to / public launch posts
- Strategy: product conversion + Prismor warm path + 1:1 only
- Updated FREE_CHANNELS.md + NEXT_5MIN.md

### Funnel tighten (2026-07-11)
- Live: demo-first path, guided dashboard tour, honest apply + email claim
- URLs: / · /dashboard?tour=1 · /#partners

### Flow Health Check (2026-07-11)
- Decision: Agent Gate ~80% alpha iced; one-shot DOGE audits match ship-speed + no-social personality
- App: ~/Projects/flow-health — needs DOGE_RECEIVE_ADDRESS to take payments
- Goal: 1 paid audit/week ≈ \$150 DOGE-equiv
