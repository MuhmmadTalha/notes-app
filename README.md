# QuickNotes

A small notes app. Write a quick note, pin the ones you need, tag the rest, and search everything with one keystroke.

You don't need an account to use it. Without one, your notes are saved in your browser. Sign in when you want them saved to the cloud and available on other devices.

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-Auth_%2B_Postgres-green?logo=supabase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38bdf8?logo=tailwindcss)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

**Live demo:** [notes-app-pearl-two-27.vercel.app](https://notes-app-pearl-two-27.vercel.app/)

![QuickNotes dashboard with pinned and tagged notes](docs/screenshot.jpg)

## Features

- **No account needed**: start writing right away, notes are kept in your browser's local storage
- **Move notes to your account**: after you sign in, one button copies your browser notes to the cloud
- **Sign in your way**: email + password, or a sign-in link sent to your email
- **Seven note colors**, with light and dark mode
- **Autosave** while you type
- **Pin** important notes to the top
- **Tags** with an automatic index (and counts) in the sidebar
- **Search** across titles, text and tags
- **Keyboard shortcuts**: `N` new note, `/` search, `Esc` close
- **Private by default**: Postgres Row Level Security means users only ever see their own notes
- **Never goes to sleep**: a scheduled call every 6 days keeps the free Supabase project active ([details](#keeping-the-free-supabase-project-awake))

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 15](https://nextjs.org/) (App Router) |
| Language | TypeScript 5 |
| Backend & auth | [Supabase](https://supabase.com/) (Postgres, Auth, RLS) via [`@supabase/ssr`](https://supabase.com/docs/guides/auth/server-side) |
| Styling | [Tailwind CSS 3](https://tailwindcss.com/), [Schibsted Grotesk](https://fonts.google.com/specimen/Schibsted+Grotesk) |
| UI primitives | [shadcn/ui](https://ui.shadcn.com/) on [Radix UI](https://www.radix-ui.com/) |
| Icons / toasts | [Lucide](https://lucide.dev/), [Sonner](https://sonner.emilkowal.ski/) |
| Hosting | [Vercel](https://vercel.com/) (incl. Schedules) |

## Using it without an account

Open the app and click **Start writing**. That's it.

- Your notes are saved in this browser only. Another browser or device won't see them.
- Clearing your browser's site data deletes them, so sign in if you want to keep them safe.
- When you sign in, the dashboard shows a banner with a **Move notes to your account** button. Your browser notes are removed only after the upload works.

If you run the app without Supabase set up, guest mode still works. Only sign-in needs Supabase.

## Getting started

### Prerequisites

- Node.js 20 or later
- A free [Supabase](https://supabase.com/dashboard) project

### 1. Set up the database

1. In your Supabase project open **SQL Editor**, paste the contents of [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) and run it. It creates the tables, role privileges, RLS policies and triggers.
2. Go to **Authentication → URL Configuration**:
   - **Site URL**: `http://localhost:3000` (change to your production URL when you deploy)
   - **Redirect URLs**: add `http://localhost:3000/auth/callback` and `https://<your-domain>/auth/callback`

### 2. Configure and run

```bash
git clone https://github.com/MuhmmadTalha/notes-app.git
cd notes-app
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

`.env.local` values come from **Project Settings → API Keys** in Supabase:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key (`sb_publishable_…`). A legacy `anon` key also works, as does the old name `NEXT_PUBLIC_SUPABASE_ANON_KEY`. |
| `CRON_SECRET` | Any long random string (`openssl rand -hex 32`). Only needed in production. |

The URL and publishable key are safe to expose in the browser; RLS policies do the access control. Never put the `service_role` / secret key in this app.

## Deploying to Vercel

1. Import the repository in Vercel.
2. Add the environment variables above (you can paste your whole `.env.local` into the first **Key** field).
3. Deploy.
4. In Supabase, set the **Site URL** to your Vercel domain and add `https://<your-domain>/auth/callback` to **Redirect URLs**.

## Keeping the free Supabase project awake

Supabase pauses free projects after about a week with no database activity. To stop that, a Vercel Schedule ([`vercel.json`](vercel.json)) calls [`/api/keep-alive`](app/api/keep-alive/route.ts) at 09:00 UTC on days 1, 7, 13, 19, 25 and 31 of each month, so there are never more than 6 days between calls. Each call runs one small query on the `notes` table, which counts as activity.

- Set `CRON_SECRET` in Vercel → Project → Settings → Environment Variables. Vercel sends it with every scheduled call. Anyone else gets `401`, and if the secret isn't set the endpoint refuses everyone.
- Check it in Vercel → Project → **Schedules**. You can trigger a run there, and the logs should show `200`.
- Manual test: `curl -H "Authorization: Bearer $CRON_SECRET" https://<your-domain>/api/keep-alive` returns `{"ok":true,...}`.

This runs on Vercel, not GitHub Actions, so GitHub's rule that turns off scheduled workflows after 60 days without commits doesn't affect it.

## Database schema

### `notes`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` PK | `gen_random_uuid()` |
| `user_id` | `uuid` FK → `auth.users` | defaults to `auth.uid()` |
| `title` | `text` | |
| `content` | `text` | |
| `tags` | `text[]` | |
| `color` | `text` | `paper`, `butter`, `peach`, `blush`, `lavender`, `sky` or `sage` |
| `is_pinned` | `boolean` | |
| `created_at` / `updated_at` | `timestamptz` | `updated_at` is maintained by a trigger |

### `profiles`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` PK → `auth.users` | created automatically on sign-up by a trigger |
| `email`, `full_name`, `avatar_url` | `text` | |
| `created_at` / `updated_at` | `timestamptz` | |

RLS is enabled on both tables with one policy per operation, so each user can only read and change their own rows.

## Project structure

```
app/
  page.tsx                landing page
  auth/page.tsx           sign in / sign up / email link
  auth/callback/route.ts  exchanges email links for a session
  dashboard/              your notes (works signed in or as a guest)
  api/keep-alive/         Supabase keep-alive endpoint (scheduled)
components/               note card, note editor, logo, UI primitives
contexts/                 auth + notes state (cloud or browser storage)
lib/local-notes.ts        saves guest notes in localStorage
lib/supabase/             browser, server and middleware clients
middleware.ts             refreshes the login session
supabase/migrations/      database schema, grants and RLS policies
vercel.json               keep-alive schedule
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (type-checks and lints) |
| `npm start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript only |

## License

[MIT](LICENSE)
