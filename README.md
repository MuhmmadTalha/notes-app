# QuickNotes

A minimal, fast, and beautiful note-taking web application built with Next.js and Supabase.

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-Backend-green?logo=supabase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38bdf8?logo=tailwindcss)

## Features

- **Authentication** – Sign up, sign in, and passwordless magic-link login via Supabase Auth
- **Note Management** – Create, edit, and delete notes with auto-save (1-second debounce)
- **Pin Notes** – Pin important notes so they always appear at the top
- **Tags** – Add custom tags to notes and filter by them from the sidebar
- **Colors** – Choose from 10 accent colors to personalize each note
- **Search** – Full-text search across all your notes in real time
- **Grid & List Views** – Switch between compact grid and expanded list layouts
- **Dark Mode** – Light, dark, and system theme support
- **Responsive Design** – Works on desktop and mobile devices

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 15](https://nextjs.org/) (App Router) |
| Language | TypeScript 5 |
| UI Components | [shadcn/ui](https://ui.shadcn.com/) + [Radix UI](https://www.radix-ui.com/) |
| Styling | [Tailwind CSS 3](https://tailwindcss.com/) |
| Icons | [Lucide React](https://lucide.dev/) |
| Backend & Auth | [Supabase](https://supabase.com/) (PostgreSQL + Auth) |
| Forms | [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) |
| Theming | [next-themes](https://github.com/pacocoursey/next-themes) |

## Getting Started

### Prerequisites

- **Node.js** 18 or later
- A **Supabase** project ([create one for free](https://supabase.com/dashboard))

### 1. Clone the repository

```bash
git clone https://github.com/MuhmmadTalha/notes-app.git
cd notes-app
```

### 2. Install dependencies

```bash
npm install
# or
pnpm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
```

You can find these values in your Supabase project under **Settings → API**.

### 4. Set up the database

In your Supabase project, open the **SQL Editor** and run the scripts in order:

```
scripts/setup-database.sql   # Creates tables, triggers, and RLS policies
scripts/fix-rls-policies.sql # Applies additional RLS policy fixes
```

### 5. Configure Supabase authentication redirect URLs

In your Supabase dashboard, navigate to **Authentication → URL Configuration** and set:

- **Site URL**: `http://localhost:3000` (update to your production domain when deploying)
- **Redirect URLs**: Add `http://localhost:3000/dashboard`

> See [DEPLOYMENT-FIX.md](./DEPLOYMENT-FIX.md) for detailed instructions on configuring redirect URLs for production deployments.

### 6. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create an optimized production build |
| `npm start` | Run the production server |
| `npm run lint` | Run ESLint |

## Database Schema

### `profiles`

| Column | Type | Description |
|---|---|---|
| `id` | UUID (PK) | Matches `auth.users.id` |
| `email` | TEXT | User's email address |
| `full_name` | TEXT | User's display name |
| `avatar_url` | TEXT | Profile picture URL |
| `created_at` | TIMESTAMP | Account creation time |
| `updated_at` | TIMESTAMP | Last profile update |

### `notes`

| Column | Type | Description |
|---|---|---|
| `id` | UUID (PK) | Note identifier |
| `user_id` | UUID (FK) | Owner (references `auth.users`) |
| `title` | TEXT | Note title |
| `content` | TEXT | Note body |
| `tags` | TEXT[] | Array of tag strings |
| `color` | TEXT | Accent color (hex) |
| `is_pinned` | BOOLEAN | Whether the note is pinned |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

Row Level Security (RLS) is enabled on both tables — users can only access their own data.

## Project Structure

```
notes-app/
├── app/                    # Next.js App Router pages
│   ├── auth/               # Sign-in / sign-up / magic link
│   │   └── callback/       # Email verification callback
│   ├── dashboard/          # Main notes dashboard (protected)
│   ├── layout.tsx          # Root layout with providers
│   └── globals.css         # Global styles
├── components/
│   ├── ui/                 # shadcn/ui component library
│   ├── app-sidebar.tsx     # Sidebar (search, tags, create)
│   ├── note-card.tsx       # Note card with inline editing
│   ├── theme-provider.tsx  # Dark mode provider
│   └── theme-toggle.tsx    # Theme switcher button
├── contexts/
│   ├── auth-context.tsx    # Authentication state & actions
│   └── notes-context.tsx   # Notes CRUD & filtering state
├── hooks/
│   ├── use-toast.ts        # Toast notification helper
│   └── use-mobile.tsx      # Mobile breakpoint detection
├── lib/
│   ├── supabase.ts         # Supabase client & type definitions
│   └── utils.ts            # Shared utilities (cn, etc.)
├── scripts/
│   ├── setup-database.sql  # Initial DB schema & policies
│   └── fix-rls-policies.sql
├── types/                  # Global TypeScript types
└── DEPLOYMENT-FIX.md       # Production deployment guide
```

## Deployment

The easiest way to deploy is with [Vercel](https://vercel.com):

1. Push the repository to GitHub.
2. Import the project in the Vercel dashboard.
3. Add the environment variables (`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
4. Update the Supabase **Site URL** and **Redirect URLs** to your production domain.
5. Deploy.

For detailed deployment steps see [DEPLOYMENT-FIX.md](./DEPLOYMENT-FIX.md).

## License

This project is open source and available under the [MIT License](LICENSE).
