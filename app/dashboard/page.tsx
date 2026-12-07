"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { HardDrive, Loader2, LogIn, LogOut, Menu, Plus, Search, X } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { useNotes } from "@/contexts/notes-context"
import type { Note } from "@/types/database"
import { cn } from "@/lib/utils"
import { Logo } from "@/components/logo"
import { NoteCard } from "@/components/note-card"
import { NoteEditor } from "@/components/note-editor"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null
  return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)
}

export default function Dashboard() {
  const { notes, filteredNotes, loading, searchTerm, selectedTags, setSearchTerm, clearTags, createNote } = useNotes()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)

  const editing = notes.find((n) => n.id === editingId) ?? null

  const newNote = useCallback(async () => {
    setMenuOpen(false)
    const note = await createNote()
    if (note) setEditingId(note.id)
  }, [createNote])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (editingId || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return
      if (e.key === "n") {
        e.preventDefault()
        void newNote()
      } else if (e.key === "/") {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [editingId, newNote])

  const pinned = filteredNotes.filter((n) => n.is_pinned)
  const others = filteredNotes.filter((n) => !n.is_pinned)
  const isFiltered = !!searchTerm.trim() || selectedTags.length > 0

  const heading = selectedTags.length
    ? selectedTags.map((t) => `#${t}`).join(" + ")
    : searchTerm.trim()
      ? `“${searchTerm.trim()}”`
      : "All notes"

  const open = (note: Note) => setEditingId(note.id)

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
      {/* Desktop rail */}
      <aside className="sticky top-0 hidden h-dvh border-r lg:block">
        <Rail searchRef={searchRef} onNewNote={newNote} />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur lg:hidden">
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="-ml-2" aria-label="Open menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 bg-background p-0">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <SheetDescription className="sr-only">Search, tags and account</SheetDescription>
            <Rail onNewNote={newNote} onNavigate={() => setMenuOpen(false)} />
          </SheetContent>
        </Sheet>
        <Logo href="/" />
      </header>

      <main className="px-4 pb-28 pt-8 sm:px-8 lg:px-12 lg:pt-12">
        <div className="mx-auto max-w-6xl">
          <MoveLocalNotesBanner />

          <div className="mb-8 flex flex-wrap items-baseline gap-x-4 gap-y-2">
            <h1 className="text-3xl font-bold tracking-[-0.03em] sm:text-4xl">{heading}</h1>
            {!loading && (
              <p className="text-sm text-muted-foreground">
                {filteredNotes.length} {filteredNotes.length === 1 ? "card" : "cards"}
              </p>
            )}
            {isFiltered && (
              <Button
                variant="link"
                size="sm"
                className="h-auto px-0"
                onClick={() => {
                  setSearchTerm("")
                  clearTags()
                }}
              >
                Show all notes
              </Button>
            )}
          </div>

          {loading ? (
            <CardColumns>
              {[9, 6, 11, 7, 8, 5].map((lines, i) => (
                <div key={i} className="index-card mb-5 animate-pulse rounded-lg opacity-60" style={{ height: `${lines * 1.75 + 5}rem` }} />
              ))}
            </CardColumns>
          ) : notes.length === 0 ? (
            <EmptyDrawer onNewNote={newNote} />
          ) : filteredNotes.length === 0 ? (
            <p className="max-w-md text-muted-foreground">
              No cards match {heading}. Try a different word, or show all notes.
            </p>
          ) : (
            <div className="space-y-10">
              {pinned.length > 0 && (
                <section aria-labelledby="pinned-heading">
                  <SectionHeading id="pinned-heading">Pinned</SectionHeading>
                  <CardColumns>
                    {pinned.map((note) => (
                      <NoteCard key={note.id} note={note} onOpen={open} />
                    ))}
                  </CardColumns>
                </section>
              )}
              {others.length > 0 && (
                <section aria-labelledby={pinned.length ? "others-heading" : undefined}>
                  {pinned.length > 0 && <SectionHeading id="others-heading">Everything else</SectionHeading>}
                  <CardColumns>
                    {others.map((note) => (
                      <NoteCard key={note.id} note={note} onOpen={open} />
                    ))}
                  </CardColumns>
                </section>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Mobile new-note button */}
      <Button
        onClick={newNote}
        size="lg"
        className="fixed bottom-5 right-5 z-30 h-12 rounded-full px-5 shadow-lg lg:hidden"
      >
        <Plus />
        New note
      </Button>

      <NoteEditor note={editing} onClose={() => setEditingId(null)} />
    </div>
  )
}

function Rail({
  searchRef,
  onNewNote,
  onNavigate,
}: {
  searchRef?: RefObject<HTMLInputElement | null>
  onNewNote: () => void
  onNavigate?: () => void
}) {
  const router = useRouter()
  const { user, signOut } = useAuth()
  const { mode, searchTerm, setSearchTerm, selectedTags, toggleTag, clearTags, tagCounts, notes } = useNotes()

  const handleSignOut = async () => {
    await signOut()
    router.replace("/auth")
    router.refresh()
  }

  return (
    <div className="flex h-full flex-col gap-6 px-5 py-6">
      <Logo href="/" />

      <Button onClick={onNewNote} className="justify-between">
        <span className="inline-flex items-center gap-2">
          <Plus />
          New note
        </span>
        <kbd className="hidden rounded border border-primary-foreground/30 px-1.5 text-[0.7rem] font-normal opacity-80 lg:inline">N</kbd>
      </Button>

      <label className="relative block">
        <span className="sr-only">Search notes</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          ref={searchRef}
          type="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search"
          className="h-10 w-full rounded-md border border-input bg-card pl-9 pr-8 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:hidden"
        />
        {searchTerm ? (
          <button
            type="button"
            onClick={() => setSearchTerm("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-1 text-muted-foreground hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border px-1.5 text-[0.7rem] text-muted-foreground lg:inline">/</kbd>
        )}
      </label>

      <nav aria-label="Tags" className="min-h-0 flex-1 overflow-y-auto">
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-muted-foreground">Tags</h2>
          {selectedTags.length > 0 && (
            <button type="button" onClick={clearTags} className="text-xs font-medium text-brand hover:underline">
              Clear
            </button>
          )}
        </div>
        <ul className="space-y-0.5 text-sm">
          <li>
            <button
              type="button"
              onClick={() => {
                clearTags()
                onNavigate?.()
              }}
              className="flex w-full items-baseline justify-between rounded-sm py-1 text-left hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className={cn("px-1", selectedTags.length === 0 && "highlighted")}>All notes</span>
              <span className="tabular-nums text-muted-foreground">{notes.length}</span>
            </button>
          </li>
          {tagCounts.map(([tag, count]) => {
            const active = selectedTags.includes(tag)
            return (
              <li key={tag}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    toggleTag(tag)
                    onNavigate?.()
                  }}
                  className="flex w-full items-baseline justify-between gap-3 rounded-sm py-1 text-left hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className={cn("truncate px-1", active && "highlighted")}>#{tag}</span>
                  <span className="tabular-nums text-muted-foreground">{count}</span>
                </button>
              </li>
            )
          })}
        </ul>
        {tagCounts.length === 0 && (
          <p className="mt-2 px-1 text-xs leading-relaxed text-muted-foreground">
            Tags you add to notes show up here.
          </p>
        )}
      </nav>

      <div className="space-y-2 border-t pt-4">
        {mode === "cloud" && (
          <>
            <p className="truncate px-1 text-xs text-muted-foreground" title={user?.email ?? undefined}>
              {user?.email}
            </p>
            <div className="flex items-center justify-between">
              <Button variant="ghost" size="sm" onClick={handleSignOut} className="-ml-2 text-muted-foreground">
                <LogOut />
                Sign out
              </Button>
              <ThemeToggle />
            </div>
          </>
        )}
        {mode === "local" && (
          <>
            <p className="flex gap-2 px-1 text-xs leading-relaxed text-muted-foreground">
              <HardDrive className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Saved in this browser only. Clearing site data deletes these notes.
            </p>
            <div className="flex items-center justify-between">
              <Button asChild variant="ghost" size="sm" className="-ml-2">
                <Link href="/auth?tab=signup" onClick={onNavigate}>
                  <LogIn />
                  Sign in to sync
                </Link>
              </Button>
              <ThemeToggle />
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function MoveLocalNotesBanner() {
  const { mode, localNoteCount, moveLocalNotesToAccount } = useNotes()
  const [busy, setBusy] = useState(false)
  if (mode !== "cloud" || localNoteCount === 0) return null

  const noun = localNoteCount === 1 ? "note" : "notes"
  return (
    <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border bg-card px-4 py-3 text-sm">
      <HardDrive className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
      <p className="min-w-0 flex-1">
        {localNoteCount} {noun} from before you signed in {localNoteCount === 1 ? "is" : "are"} still saved in this
        browser only.
      </p>
      <Button
        size="sm"
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          await moveLocalNotesToAccount()
          setBusy(false)
        }}
      >
        {busy && <Loader2 className="animate-spin" />}
        Move {localNoteCount} {noun} to your account
      </Button>
    </div>
  )
}

function CardColumns({ children }: { children: ReactNode }) {
  return <div className="columns-1 gap-5 sm:columns-2 xl:columns-3 2xl:columns-4">{children}</div>
}

function SectionHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="mb-4 text-sm font-semibold text-muted-foreground">
      {children}
    </h2>
  )
}

function EmptyDrawer({ onNewNote }: { onNewNote: () => void }) {
  return (
    <div className="index-card max-w-md rounded-lg">
      <div className="index-card-header flex items-end px-6 pb-2">
        <p className="text-lg font-semibold tracking-tight">Your first note</p>
      </div>
      <div className="ruled-text px-6 pb-6 text-[0.9375rem] text-foreground/85">
        <p>Nothing here yet. Jot down an idea, a list or a link.</p>
        <p>Pin what matters, tag the rest.</p>
        <Button onClick={onNewNote} className="mt-4">
          <Plus />
          New note
        </Button>
      </div>
    </div>
  )
}
