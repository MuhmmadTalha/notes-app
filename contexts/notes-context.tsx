"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { toast } from "sonner"
import { getSupabase } from "@/lib/supabase/client"
import { isLocalNotesKey, makeLocalNote, readLocalNotes, writeLocalNotes } from "@/lib/local-notes"
import { useAuth } from "./auth-context"
import type { Note } from "@/types/database"

export type { Note }

type NoteUpdate = Partial<Pick<Note, "title" | "content" | "tags" | "color" | "is_pinned">>

/** "cloud": signed in, notes live in Supabase. "local": no account, notes live in this browser. */
export type StorageMode = "cloud" | "local"

interface NotesContextType {
  notes: Note[]
  loading: boolean
  mode: StorageMode | null
  searchTerm: string
  selectedTags: string[]
  setSearchTerm: (term: string) => void
  toggleTag: (tag: string) => void
  clearTags: () => void
  createNote: (note?: NoteUpdate) => Promise<Note | null>
  updateNote: (id: string, updates: NoteUpdate) => Promise<boolean>
  deleteNote: (id: string, options?: { silent?: boolean }) => Promise<void>
  togglePin: (id: string) => Promise<void>
  filteredNotes: Note[]
  tagCounts: [string, number][]
  /** Notes left in this browser from before signing in. Only counted in cloud mode. */
  localNoteCount: number
  moveLocalNotesToAccount: () => Promise<boolean>
}

const NotesContext = createContext<NotesContextType | undefined>(undefined)

const sortNotes = (list: Note[]) =>
  [...list].sort(
    (a, b) => Number(b.is_pinned) - Number(a.is_pinned) || b.updated_at.localeCompare(a.updated_at),
  )

const STORAGE_FULL = "This browser couldn't save the note. Its storage may be full or turned off."

export function NotesProvider({ children }: { children: ReactNode }) {
  const { user, isConfigured, loading: authLoading } = useAuth()
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [localNoteCount, setLocalNoteCount] = useState(0)
  const [reloadKey, setReloadKey] = useState(0)

  // Decide where notes live only once auth has settled, so signed-in users never see guest notes.
  const mode: StorageMode | null = authLoading ? null : user && isConfigured ? "cloud" : "local"

  // Latest values for callbacks without re-creating them on every change.
  const notesRef = useRef(notes)
  notesRef.current = notes
  const modeRef = useRef(mode)
  modeRef.current = mode

  useEffect(() => {
    if (!mode) {
      setLoading(true)
      return
    }

    if (mode === "local") {
      setNotes(sortNotes(readLocalNotes()))
      setLocalNoteCount(0)
      setLoading(false)
      // Keep other open tabs in step.
      const onStorage = (e: StorageEvent) => {
        if (isLocalNotesKey(e.key)) setNotes(sortNotes(readLocalNotes()))
      }
      window.addEventListener("storage", onStorage)
      return () => window.removeEventListener("storage", onStorage)
    }

    let cancelled = false
    setLoading(true)
    setLocalNoteCount(readLocalNotes().length)
    getSupabase()
      .from("notes")
      .select("*")
      .order("is_pinned", { ascending: false })
      .order("updated_at", { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) toast.error("Couldn't load your notes. Check your connection and refresh.")
        setNotes(data ?? [])
        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [mode, user?.id, reloadKey])

  const createNote = useCallback(
    async (noteData: NoteUpdate = {}) => {
      if (modeRef.current === "local") {
        const note = makeLocalNote(noteData)
        if (!writeLocalNotes([note, ...readLocalNotes()])) {
          toast.error(STORAGE_FULL)
          return null
        }
        setNotes((prev) => sortNotes([note, ...prev]))
        return note
      }

      if (!user) return null
      const { data, error } = await getSupabase()
        .from("notes")
        .insert({ user_id: user.id, ...noteData })
        .select()
        .single()

      if (error || !data) {
        toast.error("Couldn't create the note.")
        return null
      }
      setNotes((prev) => sortNotes([data, ...prev]))
      return data
    },
    [user],
  )

  const updateNote = useCallback(async (id: string, updates: NoteUpdate) => {
    const previous = notesRef.current
    const updatedAt = new Date().toISOString()
    const apply = (n: Note) => (n.id === id ? { ...n, ...updates, updated_at: updatedAt } : n)
    setNotes((prev) => sortNotes(prev.map(apply)))

    if (modeRef.current === "local") {
      if (writeLocalNotes(readLocalNotes().map(apply))) return true
      setNotes(previous)
      toast.error(STORAGE_FULL)
      return false
    }

    const { error } = await getSupabase().from("notes").update(updates).eq("id", id)
    if (error) {
      setNotes(previous)
      toast.error("Couldn't save your changes.")
      return false
    }
    return true
  }, [])

  const deleteNote = useCallback(async (id: string, options?: { silent?: boolean }) => {
    const previous = notesRef.current
    setNotes((prev) => prev.filter((n) => n.id !== id))

    if (modeRef.current === "local") {
      if (!writeLocalNotes(readLocalNotes().filter((n) => n.id !== id))) {
        setNotes(previous)
        toast.error("Couldn't delete the note.")
        return
      }
    } else {
      const { error } = await getSupabase().from("notes").delete().eq("id", id)
      if (error) {
        setNotes(previous)
        toast.error("Couldn't delete the note.")
        return
      }
    }
    if (!options?.silent) toast("Note deleted")
  }, [])

  const togglePin = useCallback(
    async (id: string) => {
      const note = notesRef.current.find((n) => n.id === id)
      if (note) await updateNote(id, { is_pinned: !note.is_pinned })
    },
    [updateNote],
  )

  const moveLocalNotesToAccount = useCallback(async () => {
    const local = readLocalNotes()
    if (modeRef.current !== "cloud" || !user || local.length === 0) return false

    const rows = local.map(({ title, content, tags, color, is_pinned, created_at, updated_at }) => ({
      user_id: user.id,
      title,
      content,
      tags,
      color,
      is_pinned,
      created_at,
      updated_at,
    }))
    const { error } = await getSupabase().from("notes").insert(rows)
    if (error) {
      toast.error("Couldn't move your notes. They're still saved in this browser.")
      return false
    }
    writeLocalNotes([])
    setLocalNoteCount(0)
    setReloadKey((k) => k + 1)
    toast.success(`Moved ${rows.length} ${rows.length === 1 ? "note" : "notes"} to your account`)
    return true
  }, [user])

  const toggleTag = useCallback((tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }, [])

  const clearTags = useCallback(() => setSelectedTags([]), [])

  const tagCounts = useMemo(() => {
    const counts = new Map<string, number>()
    notes.forEach((n) => n.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)))
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [notes])

  const filteredNotes = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return notes.filter((note) => {
      const matchesSearch =
        !q ||
        note.title.toLowerCase().includes(q) ||
        note.content.toLowerCase().includes(q) ||
        note.tags.some((tag) => tag.toLowerCase().includes(q))
      const matchesTags = selectedTags.length === 0 || selectedTags.every((tag) => note.tags.includes(tag))
      return matchesSearch && matchesTags
    })
  }, [notes, searchTerm, selectedTags])

  const value = useMemo(
    () => ({
      notes,
      loading,
      mode,
      searchTerm,
      selectedTags,
      setSearchTerm,
      toggleTag,
      clearTags,
      createNote,
      updateNote,
      deleteNote,
      togglePin,
      filteredNotes,
      tagCounts,
      localNoteCount,
      moveLocalNotesToAccount,
    }),
    [
      notes,
      loading,
      mode,
      searchTerm,
      selectedTags,
      toggleTag,
      clearTags,
      createNote,
      updateNote,
      deleteNote,
      togglePin,
      filteredNotes,
      tagCounts,
      localNoteCount,
      moveLocalNotesToAccount,
    ],
  )

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>
}

export function useNotes() {
  const context = useContext(NotesContext)
  if (!context) throw new Error("useNotes must be used within a NotesProvider")
  return context
}
