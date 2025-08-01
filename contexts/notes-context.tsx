"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState, useCallback } from "react"
import { supabase } from "@/lib/supabase"
import { useAuth } from "./auth-context"
import { useToast } from "@/hooks/use-toast"

export interface Note {
  id: string
  user_id: string
  title: string
  content: string
  tags: string[]
  color: string
  is_pinned: boolean
  created_at: string
  updated_at: string
}

interface NotesContextType {
  notes: Note[]
  loading: boolean
  searchTerm: string
  selectedTags: string[]
  setSearchTerm: (term: string) => void
  setSelectedTags: (tags: string[]) => void
  createNote: (note: Partial<Note>) => Promise<Note | null>
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>
  deleteNote: (id: string) => Promise<void>
  togglePin: (id: string) => Promise<void>
  filteredNotes: Note[]
  allTags: string[]
}

const NotesContext = createContext<NotesContextType | undefined>(undefined)

export function NotesProvider({ children }: { children: React.ReactNode }) {
  const { user, isConfigured } = useAuth()
  const { toast } = useToast()
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  // Fetch notes
  const fetchNotes = useCallback(async () => {
    if (!user || !isConfigured) {
      setLoading(false)
      return
    }

    try {
      const { data, error } = await supabase
        .from("notes")
        .select("*")
        .eq("user_id", user.id)
        .order("is_pinned", { ascending: false })
        .order("updated_at", { ascending: false })

      if (error) throw error
      setNotes(data || [])
    } catch (error) {
      console.error("Error fetching notes:", error)
      toast({
        title: "Error",
        description: "Failed to fetch notes",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }, [user, isConfigured, toast])

  useEffect(() => {
    fetchNotes()
  }, [fetchNotes])

  // Create note
  const createNote = async (noteData: Partial<Note>): Promise<Note | null> => {
    if (!user || !isConfigured) return null

    try {
      const { data, error } = await supabase
        .from("notes")
        .insert({
          user_id: user.id,
          title: noteData.title || "",
          content: noteData.content || "",
          tags: noteData.tags || [],
          color: noteData.color || "#ffffff",
          is_pinned: noteData.is_pinned || false,
        })
        .select()
        .single()

      if (error) throw error

      setNotes((prev) => [data, ...prev])
      toast({
        title: "Success",
        description: "Note created successfully",
      })
      return data
    } catch (error) {
      console.error("Error creating note:", error)
      toast({
        title: "Error",
        description: "Failed to create note",
        variant: "destructive",
      })
      return null
    }
  }

  // Update note
  const updateNote = async (id: string, updates: Partial<Note>) => {
    if (!isConfigured) return

    try {
      const { error } = await supabase
        .from("notes")
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)

      if (error) throw error

      setNotes((prev) =>
        prev.map((note) => (note.id === id ? { ...note, ...updates, updated_at: new Date().toISOString() } : note)),
      )
    } catch (error) {
      console.error("Error updating note:", error)
      toast({
        title: "Error",
        description: "Failed to update note",
        variant: "destructive",
      })
    }
  }

  // Delete note
  const deleteNote = async (id: string) => {
    if (!isConfigured) return

    try {
      const { error } = await supabase.from("notes").delete().eq("id", id)

      if (error) throw error

      setNotes((prev) => prev.filter((note) => note.id !== id))
      toast({
        title: "Success",
        description: "Note deleted successfully",
      })
    } catch (error) {
      console.error("Error deleting note:", error)
      toast({
        title: "Error",
        description: "Failed to delete note",
        variant: "destructive",
      })
    }
  }

  // Toggle pin
  const togglePin = async (id: string) => {
    const note = notes.find((n) => n.id === id)
    if (!note) return

    await updateNote(id, { is_pinned: !note.is_pinned })
  }

  // Get all unique tags
  const allTags = Array.from(new Set(notes.flatMap((note) => note.tags))).sort()

  // Filter notes
  const filteredNotes = notes.filter((note) => {
    const matchesSearch =
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesTags = selectedTags.length === 0 || selectedTags.some((tag) => note.tags.includes(tag))

    return matchesSearch && matchesTags
  })

  const value = {
    notes,
    loading,
    searchTerm,
    selectedTags,
    setSearchTerm,
    setSelectedTags,
    createNote,
    updateNote,
    deleteNote,
    togglePin,
    filteredNotes,
    allTags,
  }

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>
}

export function useNotes() {
  const context = useContext(NotesContext)
  if (context === undefined) {
    throw new Error("useNotes must be used within a NotesProvider")
  }
  return context
}
