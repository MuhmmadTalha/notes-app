import Link from "next/link"
import { Logo } from "@/components/logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { noteStyle } from "@/lib/note-colors"
import { isSupabaseConfigured } from "@/lib/supabase/env"
import { createSupabaseServerClient } from "@/lib/supabase/server"

const SAMPLE_CARDS = [
  {
    title: "Groceries",
    body: "oat milk\nlemons ×3\ncoffee beans (the good ones)\nbasil",
    tags: ["home"],
    color: "butter",
    rotate: "-rotate-[5deg]",
    position: "left-0 top-10",
  },
  {
    title: "Talk ideas",
    body: "Why small tools win.\nOpen with the bug that took 3 days.\nEnd on the one-line fix.",
    tags: ["work", "draft"],
    color: "sky",
    rotate: "rotate-[3deg]",
    position: "left-24 top-0 sm:left-40",
  },
  {
    title: "Book list",
    body: "The Design of Everyday Things\nA Pattern Language\nShape Up",
    tags: ["reading"],
    color: "paper",
    rotate: "-rotate-1",
    position: "left-10 top-44 sm:left-16",
  },
]

const FEATURES = [
  { title: "Pin", body: "Keep the few cards you need every day at the top of the drawer." },
  { title: "Tag", body: "Add #tags as you write. The index on the left builds itself." },
  { title: "Search", body: "Press / and type. Titles, text and tags are all searched." },
]

async function isSignedIn() {
  if (!isSupabaseConfigured) return false
  const supabase = await createSupabaseServerClient()
  const { data } = await supabase.auth.getClaims()
  return !!data?.claims
}

export default async function HomePage() {
  const signedIn = await isSignedIn()

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo />
        <nav className="flex items-center gap-1">
          <ThemeToggle />
          {signedIn ? (
            <Button asChild variant="ghost">
              <Link href="/dashboard">Your notes</Link>
            </Button>
          ) : (
            <Button asChild variant="ghost">
              <Link href="/auth">Sign in</Link>
            </Button>
          )}
        </nav>
      </header>

      <main className="flex-1 overflow-x-clip">
        <section className="mx-auto grid max-w-6xl items-center gap-16 px-5 pb-20 pt-10 sm:px-8 md:grid-cols-[1.1fr_1fr] md:pt-20">
          <div>
            <h1 className="max-w-[14ch] text-5xl font-bold leading-[0.98] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
              Small notes, kept in order.
            </h1>
            <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-muted-foreground">
              QuickNotes works like a drawer of index cards. Write a quick note, pin the ones you need, tag the rest,
              and search everything in one keystroke.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link href="/dashboard">
                  {signedIn ? "Open your notes" : "Start writing"}
                </Link>
              </Button>
              {!signedIn && (
                <Button asChild size="lg" variant="ghost">
                  <Link href="/auth">Sign in</Link>
                </Button>
              )}
            </div>
            {!signedIn && (
              <p className="mt-4 text-sm text-muted-foreground">
                No account needed. Notes stay in this browser until you sign in.
              </p>
            )}
          </div>

          <div aria-hidden="true" className="relative mx-auto h-[25rem] w-full max-w-[26rem] sm:h-[27rem]">
            {SAMPLE_CARDS.map((card, i) => (
              <div
                key={card.title}
                style={{ ...noteStyle(card.color), animationDelay: `${120 + i * 110}ms` }}
                className={`index-card absolute w-64 rounded-lg animate-in fade-in-0 slide-in-from-bottom-4 fill-mode-both duration-700 sm:w-72 ${card.rotate} ${card.position}`}
              >
                <div className="index-card-header flex items-end px-5 pb-2">
                  <p className="text-base font-semibold tracking-tight">{card.title}</p>
                </div>
                <p className="ruled-text whitespace-pre-line px-5 text-[0.9375rem] text-foreground/85">{card.body}</p>
                <p className="flex gap-3 px-5 pb-3 pt-[0.4rem] text-xs font-medium leading-[1.35rem] text-brand">
                  {card.tags.map((t) => (
                    <span key={t}>#{t}</span>
                  ))}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:grid-cols-3 sm:px-8">
            {FEATURES.map((f) => (
              <div key={f.title}>
                <h2 className="text-lg font-semibold tracking-tight">{f.title}</h2>
                <p className="mt-2 max-w-[34ch] leading-relaxed text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-6 text-sm text-muted-foreground sm:px-8">
          <span>QuickNotes is open source.</span>
          <span>Built with Next.js and Supabase.</span>
        </div>
      </footer>
    </div>
  )
}
