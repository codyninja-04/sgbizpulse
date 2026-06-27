# SGBizPulse

Competitor and market intelligence for Singapore SME owners and startup founders. Track competitor website changes, hiring and press in one place, and get a plain-English weekly brief written by Claude: what your competitors did, what the market is signalling, and what to pay attention to.

## Tech stack

- **Next.js 14** (App Router), TypeScript strict
- **Supabase** Postgres with row level security, Supabase Auth (magic links)
- **Claude** for change triage and the weekly market brief
- **Tavily** for news and press mention search
- **Playwright** (on Railway) for browser-based competitor site and job monitoring
- **Resend** for weekly brief email delivery
- **Recharts** for the activity histogram
- **Tailwind CSS**, deployed on **Vercel** (web) plus **Railway** (worker)

## How it fits together

There are two monitoring paths that share the same analysis and storage:

1. **In-app, fetch-based** (`lib/monitor/*`) runs on Vercel. It hashes competitor homepages with a plain `fetch` and runs the Tavily news search. This powers the "Check now" button and the daily Vercel cron, with no browser required.
2. **Browser-based** (`worker/*`) runs on Railway via `tsx`. It renders sites with Playwright and checks LinkedIn job counts, for the richer daily pass.

Both run every detected change through Claude (`lib/claude/analyze-change.ts`) to rate its significance, then store it. On Monday `lib/brief-runner.ts` rolls the week's changes into a brief with `lib/claude/generate-brief.ts` and, on paid plans, emails it.

## Local setup

```bash
npm install
cp .env.local.example .env.local   # then fill in the values
```

Create the database by running `supabase/migrations/001_initial_schema.sql` in the Supabase SQL editor, then:

```bash
npm run dev        # web app
npm run worker     # one-off Railway-style monitoring run (needs a Chromium for Playwright)
npm run typecheck  # tsc --noEmit
npm run build      # production build
```

## Environment variables

See `.env.local.example`. You will need Supabase URL plus anon and service-role keys, an Anthropic key, Tavily and Resend keys, a `CRON_SECRET`, and `NEXT_PUBLIC_APP_URL`.

## Scheduled jobs

`vercel.json` wires two crons: a daily monitor at 01:00 and the weekly brief at 01:30 every Monday. Vercel sends the `CRON_SECRET` as a bearer token, which both routes check before doing any work. The Railway worker is scheduled separately on Railway.

## Plans

- **Free**: 2 competitors, weekly brief, website monitoring only
- **Pro ($39/mo)**: 10 competitors, daily monitoring, job and news tracking, email delivery
- **Team ($99/mo)**: 25 competitors, 3 seats, custom alert keywords, API access

## Not in v1

No social posting, no CRM integration, no automated responses to competitor activity, no financial or stock data, and Singapore only (no regional market yet).
