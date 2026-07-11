# Public access

## Production (Vercel)

**https://agent-gate-alpha.vercel.app**

| Page | URL |
|------|-----|
| Landing + waitlist | https://agent-gate-alpha.vercel.app/ |
| Dashboard | https://agent-gate-alpha.vercel.app/dashboard |
| Audit | https://agent-gate-alpha.vercel.app/audit |

- Project: `brisingr002s-projects/agent-gate`
- Inspect: https://vercel.com/brisingr002s-projects/agent-gate
- **Storage:** Vercel Blob store `agent-gate-data` (private) via `BLOB_READ_WRITE_TOKEN`
- Waitlist + workspace JSON at blob pathnames `agent-gate/waitlist.json` and `agent-gate/workspace.json`

Redeploy:

```bash
cd ~/Projects/agent-gate
vercel --prod --yes
```

## Local

```bash
cd ~/Projects/agent-gate
npm run dev
# http://localhost:3000
# Uses ./data when BLOB token absent; uses Blob when .env.local has BLOB_READ_WRITE_TOKEN
```

## Your job this week (not code)

Send 5 outreach DMs from `docs/OUTREACH.md` using the production URL.
