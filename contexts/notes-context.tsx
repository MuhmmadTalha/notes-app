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
import { useAuth } from "./auth-context"
import type { Note } from "@/types/database"

export type { Note }

type NoteUpdate = Partial<Pick<Note, "title" | "content" | "tags" | "color" | "is_pinned">>

interface NotesContextType {
  notes: Note[]
  loading: boolean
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
}

const NotesContext = createContext<NotesContextType | undefined>(undefined)

const sortNotes = (list: Note[]) =>
  [...list].sort(
    (a, b) => Number(b.is_pinned) - Number(a.is_pinned) || b.updated_at.localeCompare(a.updated_at),
  )

export function NotesProvider({ children }: { children: ReactNode }) {
  const { user, isConfigured } = useAuth()
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  // Latest notes for callbacks without re-creating them on every change.
  const notesRef = useRef(notes)
  notesRef.current = notes

  useEffect(() => {
    if (!user || !isConfigured) {
      setNotes([])
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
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
  }, [user, isConfigured])

  const createNote = useCallback(
    async (noteData: NoteUpdate = {}) => {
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
    setNotes((prev) => sortNotes(prev.map((n) => (n.id === id ? { ...n, ...updates, updated_at: updatedAt } : n))))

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

    const { error } = await getSupabase().from("notes").delete().eq("id", id)
    if (error) {
      setNotes(previous)
      toast.error("Couldn't delete the note.")
      return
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
    }),
    [notes, loading, searchTerm, selectedTags, toggleTag, clearTags, createNote, updateNote, deleteNote, togglePin, filteredNotes, tagCounts],
  )

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>
}

export function useNotes() {
  const context = useContext(NotesContext)
  if (!context) throw new Error("useNotes must be used within a NotesProvider")
  return context
}
