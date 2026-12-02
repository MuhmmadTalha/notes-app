"use client"

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react"
import { format } from "date-fns"
import { Pin, PinOff, Trash2, X } from "lucide-react"
import { useNotes } from "@/contexts/notes-context"
import type { Note } from "@/types/database"
import { NOTE_COLORS, noteColor, noteStyle } from "@/lib/note-colors"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

type Draft = Pick<Note, "title" | "content" | "tags">
type SaveState = "saved" | "pending" | "saving" | "error"

const SAVE_DELAY = 600

interface NoteEditorProps {
  note: Note | null
  onClose: () => void
}

export function NoteEditor({ note, onClose }: NoteEditorProps) {
  return (
    <Dialog open={!!note} onOpenChange={(open) => !open && onClose()}>
      {note && <EditorBody key={note.id} note={note} onClose={onClose} />}
    </Dialog>
  )
}

function EditorBody({ note, onClose }: { note: Note; onClose: () => void }) {
  const { updateNote, deleteNote, togglePin } = useNotes()
  const [draft, setDraft] = useState<Draft>({ title: note.title, content: note.content, tags: note.tags })
  const [tagInput, setTagInput] = useState("")
  const [saveState, setSaveState] = useState<SaveState>("saved")

  const draftRef = useRef(draft)
  draftRef.current = draft
  const dirty = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const flush = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    if (!dirty.current) return
    dirty.current = false
    setSaveState("saving")
    const ok = await updateNote(note.id, draftRef.current)
    setSaveState(ok ? (dirty.current ? "pending" : "saved") : "error")
  }, [note.id, updateNote])

  const edit = (patch: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...patch }))
    dirty.current = true
    setSaveState("pending")
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(flush, SAVE_DELAY)
  }

  // Save anything pending if the editor unmounts.
  useEffect(() => () => void flush(), [flush])

  const handleClose = async () => {
    const { title, content, tags } = draftRef.current
    if (!title.trim() && !content.trim() && tags.length === 0) {
      if (timer.current) clearTimeout(timer.current)
      dirty.current = false
      onClose()
      await deleteNote(note.id, { silent: true })
      return
    }
    await flush()
    onClose()
  }

  const addTag = () => {
    const tag = tagInput.trim().replace(/^#/, "").toLowerCase()
    setTagInput("")
    if (tag && !draft.tags.includes(tag)) edit({ tags: [...draft.tags, tag] })
  }

  const onTagKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault()
      addTag()
    } else if (e.key === "Backspace" && !tagInput && draft.tags.length) {
      edit({ tags: draft.tags.slice(0, -1) })
    }
  }

  const status = {
    saved: "Saved",
    pending: "Editing…",
    saving: "Saving…",
    error: "Not saved. Check your connection.",
  }[saveState]

  return (
    <DialogContent
      style={noteStyle(note.color)}
      onEscapeKeyDown={(e) => {
        e.preventDefault()
        void handleClose()
      }}
      onPointerDownOutside={(e) => {
        e.preventDefault()
        void handleClose()
      }}
      className="index-card flex max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-2xl flex-col gap-0 rounded-[3px] border-0 p-0 sm:rounded-[3px] [&>button:last-child]:hidden"
    >
      <DialogTitle className="sr-only">Edit note</DialogTitle>
      <DialogDescription className="sr-only">Changes save automatically.</DialogDescription>

      <header className="index-card-header flex shrink-0 items-end gap-2 px-6 pb-2 sm:px-8">
        <input
          value={draft.title}
          onChange={(e) => edit({ title: e.target.value })}
          placeholder="Title"
          aria-label="Title"
          autoFocus={!note.title}
          className="min-w-0 flex-1 bg-transparent font-serif text-2xl font-medium leading-tight outline-none placeholder:italic placeholder:text-muted-foreground/70"
        />
        <Button variant="ghost" size="icon" className="-mr-2 mb-0.5 h-8 w-8" aria-label="Close" onClick={handleClose}>
          <X />
        </Button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <textarea
          value={draft.content}
          onChange={(e) => edit({ content: e.target.value })}
          placeholder="Write something…"
          aria-label="Note"
          autoFocus={!!note.title}
          className="ruled-text block min-h-[16rem] w-full resize-none bg-transparent px-6 text-base outline-none [field-sizing:content] placeholder:italic placeholder:text-muted-foreground/70 sm:px-8"
        />

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-6 py-3 text-sm sm:px-8">
          {draft.tags.map((tag) => (
            <span key={tag} className="inline-flex items-center gap-0.5 text-primary">
              #{tag}
              <button
                type="button"
                onClick={() => edit({ tags: draft.tags.filter((t) => t !== tag) })}
                className="rounded-sm p-0.5 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`Remove tag ${tag}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={onTagKey}
            onBlur={addTag}
            placeholder={draft.tags.length ? "Add tag" : "Add a tag, press Enter"}
            aria-label="Add tag"
            className="min-w-[9rem] flex-1 bg-transparent outline-none placeholder:text-muted-foreground/70"
          />
        </div>
      </div>

      <footer className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-3 border-t border-foreground/10 px-6 py-3 sm:px-8">
        <div role="radiogroup" aria-label="Card color" className="flex items-center gap-1.5">
          {NOTE_COLORS.map((c) => {
            const active = noteColor(note.color) === c
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={c}
                title={c}
                onClick={() => updateNote(note.id, { color: c })}
                style={{ background: `var(--note-${c})` }}
                className={cn(
                  "h-5 w-5 rounded-full border border-foreground/20 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
                  active && "ring-2 ring-foreground/70 ring-offset-1 ring-offset-transparent",
                )}
              />
            )
          })}
        </div>

        <span className="text-xs text-muted-foreground" aria-live="polite">
          {status} · {format(new Date(note.updated_at), "d MMM yyyy, HH:mm")}
        </span>

        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => togglePin(note.id)} aria-pressed={note.is_pinned}>
            {note.is_pinned ? <PinOff /> : <Pin />}
            {note.is_pinned ? "Unpin" : "Pin"}
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                <Trash2 />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="font-serif text-xl font-medium">Delete this note?</AlertDialogTitle>
                <AlertDialogDescription>
                  “{draft.title || "Untitled"}” will be removed for good. This can’t be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep note</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={() => {
                    if (timer.current) clearTimeout(timer.current)
                    dirty.current = false
                    onClose()
                    void deleteNote(note.id)
                  }}
                >
                  Delete note
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </footer>
    </DialogContent>
  )
}
