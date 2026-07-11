# Reddit v2 — after r/SaaS removal

## Why it got removed (likely)

r/SaaS regularly kills posts that look like:

- “Looking for design partners”
- Demo + apply + repo + $99 in one post
- New accounts / low-karma promo
- Pure product launch without a real discussion hook

**Not a product problem — a subreddit rules problem.**

---

## Strategy

1. Lead with a **question / war story**, not an offer  
2. Put the product **only in a comment** (or at the very end, one link)  
3. Post where agent builders hang out, not only “SaaS founders”  
4. Engage 5–10 comments on others’ posts first if the account is new  

---

## Post A — discussion-first (try r/SaaS again OR r/EntrepreneurRideAlong)

**Title:** How do you stop an AI support agent from inventing refunds before it hits prod?

**Body (no soft sell in OP):**

```
Genuine question for anyone running AI on support tickets / refunds / chat.

We almost shipped a bot that would have approved refunds outside policy because the “happy path” demo looked fine. The scary part wasn’t accuracy on FAQs — it was actions (refund, credit, account change) with no hard gate.

What do you actually do today before a prompt/workflow change goes live?

1. Nothing — ship and watch
2. Manual test scripts / spreadsheet of cases
3. Staging with humans in the loop only
4. Automated eval suite (what tools?)
5. Something else

If you’ve had a near-miss (wrong refund, PII echo, policy hallucination), what caught it — or what didn’t?

Curious what’s working in the real world, not vendor decks.
```

**After it gets a few comments**, reply with:

```
For anyone who asked what we ended up building after the near-miss: thin control plane — golden-task gate before deploy, kill switch, ledger. Demo if useful: https://agent-gate-alpha.vercel.app/dashboard — not pitching hard, just sharing what we use.
```

---

## Post B — r/AI_Agents (usually more build-in-public friendly)

**Title:** Production support agents: what’s your deploy gate?

**Body:**

```
Building agents that can issue refunds / credits is easy. Trusting them in prod is not.

For those running support agents in production (n8n, Zapier, custom, vendor bots):

- Do you have automated tests before a prompt change goes live?
- Who holds the kill switch when something goes wrong at 2am?
- Do you keep an audit trail a non-engineer manager can read?

We nearly shipped a refund policy miss. Now we hard-fail deploy if golden cases fail (refunds, escalation, PII).

What does your gate look like? Happy to share our checklist in comments if useful.
```

**Comment (if asked / after traction):**

```
Checklist we use + a small open demo: https://agent-gate-alpha.vercel.app/dashboard
Source: https://github.com/xre217/agent-gate
Taking a couple free design partners if you already run agents — details on site.
```

---

## Post C — r/n8n or r/Zapier (if allowed; check rules)

**Title:** Anyone gating AI support workflows before prod?

**Body:** keep technical, ask about workflow versioning + test cases. Link only in comments.

---

## Where else to post (in order)

| Place | Fit |
|-------|-----|
| **r/AI_Agents** | Best next try |
| **r/LocalLLaMA** / agent threads | Only if technical, no sales |
| **Indie Hackers** “I need feedback” | More tolerant of soft launch |
| **X** replies under refund-bot horror stories | High signal, low mod risk |
| **GitHub discussion** (already live) | Share that link when banned |

Already public (share these instead of re-pitching):

- https://github.com/xre217/agent-gate/discussions/1  
- https://agent-gate-alpha.vercel.app  

---

## Rules of thumb after a removal

- Don’t repost the same promo to r/SaaS the same day  
- Wait or use Post A (question-only)  
- Never lead with “3 design partners” in the title on strict subs  
- If the account is new: comment helpfully for a week first  

---

## Copy for X (safe, short)

```
How do you stop a support agent from inventing refunds before prod?

We almost shipped that bug. Now: golden-task gate → kill switch → ledger.

Curious what others use — manual checklists? staging only? real evals?
```

(Link in reply thread, not always in root tweet.)
