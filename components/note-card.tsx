"use client"

import { formatDistanceToNowStrict } from "date-fns"
import { Pin } from "lucide-react"
import type { Note } from "@/types/database"
import { noteStyle } from "@/lib/note-colors"
import { cn } from "@/lib/utils"

interface NoteCardProps {
  note: Note
  onOpen: (note: Note) => void
}

export function NoteCard({ note, onOpen }: NoteCardProps) {
  const updated = formatDistanceToNowStrict(new Date(note.updated_at), { addSuffix: true })

  return (
    <article className="mb-5 break-inside-avoid">
      <button
        type="button"
        onClick={() => onOpen(note)}
        style={noteStyle(note.color)}
        className={cn(
          "index-card group block w-full rounded-[3px] text-left transition-transform duration-150",
          "hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        )}
        aria-label={`Open note ${note.title || "Untitled"}`}
      >
        <header className="index-card-header flex items-end gap-2 px-5 pb-2">
          <h3
            className={cn(
              "min-w-0 flex-1 truncate font-serif text-lg font-medium leading-snug",
              !note.title && "italic text-muted-foreground",
            )}
          >
            {note.title || "Untitled"}
          </h3>
          {note.is_pinned && <Pin aria-label="Pinned" className="mb-1 h-3.5 w-3.5 shrink-0 fill-primary text-primary" />}
        </header>

        {note.content ? (
          <p className="ruled-text line-clamp-[8] whitespace-pre-wrap break-words px-5 text-[0.9375rem] text-foreground/85">
            {note.content}
          </p>
        ) : (
          <p className="ruled-text px-5 text-[0.9375rem] italic text-muted-foreground">Empty card</p>
        )}

        <footer className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 pb-3 pt-[0.4rem] text-xs leading-[1.35rem] text-muted-foreground">
          {note.tags.map((tag) => (
            <span key={tag} className="text-primary">
              #{tag}
            </span>
          ))}
          <time dateTime={note.updated_at} className="ml-auto">
            {updated}
          </time>
        </footer>
      </button>
    </article>
  )
}
