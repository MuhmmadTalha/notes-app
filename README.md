# QuickNotes

A small notes app shaped like a drawer of index cards. Write a quick note, pin the ones you need, tag the rest, and search everything with one keystroke.

Built with **Next.js 15 (App Router)**, **Supabase** (Auth + Postgres with Row Level Security) and **Tailwind CSS**.

<!-- Add a screenshot: docs/screenshot.png -->

## Features

- Email + password sign-up, or passwordless sign-in with an email link
- Notes as index cards with seven paper tints, light and dark mode
- Autosave while you type
- Pin, tag and full-text filter (title, body and tags)
- Keyboard shortcuts: `N` new note, `/` search, `Esc` close
- Every row is protected by Postgres RLS, so users only ever see their own notes

## Getting started

### 1. Create a Supabase project

1. Create a free project at [supabase.com/dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor**, paste the contents of [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) and run it.
3. Go to **Authentication → URL Configuration**:
   - **Site URL**: `http://localhost:3000` (change to your production URL when you deploy)
   - **Redirect URLs**: add `http://localhost:3000/auth/callback` and `https://<your-domain>/auth/callback`

### 2. Configure and run

```bash
git clone <this repo>
cd notes-app
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

`.env.local` needs two values from **Project Settings → API Keys**:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key (`sb_publishable_…`). A legacy `anon` key also works. |

Both are safe to expose in the browser; RLS policies do the access control. Never put the `service_role` / secret key in this app.

## Deploying to Vercel

1. Import the repository in Vercel.
2. Add the two environment variables above.
3. Add `https://<your-domain>/auth/callback` to Supabase redirect URLs and set the Site URL to your domain.

## Keeping the free Supabase project awake

Supabase pauses free projects after about a week without database activity. This app includes a Vercel Cron Job ([`vercel.json`](vercel.json)) that calls [`/api/keep-alive`](app/api/keep-alive/route.ts) at 09:00 UTC on days 1, 7, 13, 19, 25 and 31 of each month, so there are never more than 6 days between pings. Each call runs one small query against the `notes` table.

Setup:

1. Generate a secret: `openssl rand -hex 32`
2. Add it as `CRON_SECRET` in Vercel → Project → Settings → Environment Variables (Production), then redeploy.
3. Check it in Vercel → Project → Settings → Cron Jobs. **Run** triggers it once; the logs should show a `200`.

Manual test: `curl -H "Authorization: Bearer $CRON_SECRET" https://<your-domain>/api/keep-alive` returns `{"ok":true,...}`.

## Project structure

```
app/
  page.tsx              landing page
  auth/page.tsx         sign in / sign up / email link
  auth/callback/        exchanges email links for a session
  dashboard/            the notes drawer
components/             note card, note editor, UI primitives (shadcn/ui)
contexts/               auth + notes state
lib/supabase/           browser, server and middleware clients
middleware.ts           refreshes the session, guards /dashboard
supabase/migrations/    database schema + RLS policies
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (type-checks and lints) |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript only |

## License

[MIT](LICENSE)
