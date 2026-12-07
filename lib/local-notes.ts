import type { Note } from "@/types/database"

/** Notes for people without an account live in this browser's localStorage. */
const KEY = "quicknotes:local-notes"

export function readLocalNotes(): Note[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]")
    return Array.isArray(parsed) ? (parsed as Note[]) : []
  } catch {
    return []
  }
}

/** Returns false when the browser refuses to store (quota full, storage disabled). */
export function writeLocalNotes(notes: Note[]): boolean {
  try {
    if (notes.length) localStorage.setItem(KEY, JSON.stringify(notes))
    else localStorage.removeItem(KEY)
    return true
  } catch {
    return false
  }
}

export function isLocalNotesKey(key: string | null) {
  return key === KEY
}

function newId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function makeLocalNote(fields: Partial<Note> = {}): Note {
  const now = new Date().toISOString()
  return {
    title: "",
    content: "",
    tags: [],
    color: "paper",
    is_pinned: false,
    ...fields,
    id: newId(),
    user_id: "local",
    created_at: now,
    updated_at: now,
  }
}
