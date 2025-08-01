"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { useNotes, type Note } from "@/contexts/notes-context"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Pin, MoreVertical, Trash2, Palette, Tag, PinOff, Plus, X } from "lucide-react"

const NOTE_COLORS = [
  "#ffffff",
  "#fef3c7",
  "#fde68a",
  "#fed7aa",
  "#fecaca",
  "#f3e8ff",
  "#e0e7ff",
  "#bfdbfe",
  "#a7f3d0",
  "#d1fae5",
]

interface NoteCardProps {
  note: Note
  viewMode?: 'grid' | 'list'
}

export function NoteCard({ note, viewMode = 'grid' }: NoteCardProps) {
  const { updateNote, deleteNote, togglePin } = useNotes()
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(note.title)
  const [content, setContent] = useState(note.content)
  const [tags, setTags] = useState(note.tags)
  const [newTag, setNewTag] = useState("")
  const [showColorPicker, setShowColorPicker] = useState(false)

  const saveTimeoutRef = useRef<NodeJS.Timeout>()
  const hasChanges = useRef(false)

  // Auto-save functionality
  useEffect(() => {
    if (hasChanges.current) {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }

      saveTimeoutRef.current = setTimeout(() => {
        updateNote(note.id, {
          title: title.trim(),
          content: content.trim(),
          tags,
        })
        hasChanges.current = false
      }, 1000) // Auto-save after 1 second of inactivity
    }

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
    }
  }, [title, content, tags, note.id, updateNote])

  const handleTitleChange = (value: string) => {
    setTitle(value)
    hasChanges.current = true
  }

  const handleContentChange = (value: string) => {
    setContent(value)
    hasChanges.current = true
  }

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      const updatedTags = [...tags, newTag.trim()]
      setTags(updatedTags)
      setNewTag("")
      hasChanges.current = true
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    const updatedTags = tags.filter((tag) => tag !== tagToRemove)
    setTags(updatedTags)
    hasChanges.current = true
  }

  const handleColorChange = (color: string) => {
    updateNote(note.id, { color })
    setShowColorPicker(false)
  }

  const handleDelete = () => {
    deleteNote(note.id)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleAddTag()
    }
  }

  return (
    <Card
      className={`group transition-all duration-200 hover:shadow-md ${
        note.is_pinned ? "ring-2 ring-primary/20" : ""
      } ${
        viewMode === 'list' ? 'flex flex-row items-center p-4 h-auto' : ''
      }`}
      style={{ backgroundColor: note.color }}
    >
      {viewMode === 'list' ? (
        // List View Layout
        <>
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                {isEditing ? (
                  <Input
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Note title..."
                    className="font-semibold bg-transparent border-none p-0 h-auto focus-visible:ring-0"
                    onBlur={() => setIsEditing(false)}
                    autoFocus
                  />
                ) : (
                  <h3 className="font-semibold cursor-pointer truncate text-base" onClick={() => setIsEditing(true)}>
                    {title || "Untitled"}
                  </h3>
                )}
              </div>
              
              <div className="flex items-center gap-1 ml-4">
                {note.is_pinned && <Pin className="h-4 w-4 text-primary" />}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="sm" onClick={() => togglePin(note.id)} className="h-8 w-8 p-0">
                    {note.is_pinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
                  </Button>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <Dialog open={showColorPicker} onOpenChange={setShowColorPicker}>
                        <DialogTrigger asChild>
                          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                            <Palette className="mr-2 h-4 w-4" />
                            Change Color
                          </DropdownMenuItem>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md">
                          <DialogHeader>
                            <DialogTitle>Choose Color</DialogTitle>
                          </DialogHeader>
                          <div className="grid grid-cols-5 gap-2 p-4">
                            {NOTE_COLORS.map((color) => (
                              <button
                                key={color}
                                className={`w-12 h-12 rounded-lg border-2 transition-all ${
                                  note.color === color ? "border-primary scale-110" : "border-border hover:scale-105"
                                }`}
                                style={{ backgroundColor: color }}
                                onClick={() => handleColorChange(color)}
                              />
                            ))}
                          </div>
                        </DialogContent>
                      </Dialog>

                      <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex-1 truncate">
                {content ? content.slice(0, 100) + (content.length > 100 ? '...' : '') : 'No content'}
              </div>
              <div className="flex items-center gap-2 whitespace-nowrap">
                {tags.length > 0 && (
                  <div className="flex gap-1">
                    {tags.slice(0, 2).map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {tags.length > 2 && (
                      <Badge variant="secondary" className="text-xs">
                        +{tags.length - 2}
                      </Badge>
                    )}
                  </div>
                )}
                <div className="text-xs">
                  {new Date(note.updated_at).toISOString().slice(0, 10)}
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        // Grid View Layout (existing)
        <>
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                {isEditing ? (
                  <Input
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Note title..."
                    className="font-semibold bg-transparent border-none p-0 h-auto focus-visible:ring-0"
                    onBlur={() => setIsEditing(false)}
                    autoFocus
                  />
                ) : (
                  <h3 className="font-semibold cursor-pointer truncate" onClick={() => setIsEditing(true)}>
                    {title || "Untitled"}
                  </h3>
                )}
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="sm" onClick={() => togglePin(note.id)} className="h-8 w-8 p-0">
                  {note.is_pinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
                </Button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <Dialog open={showColorPicker} onOpenChange={setShowColorPicker}>
                      <DialogTrigger asChild>
                        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                          <Palette className="mr-2 h-4 w-4" />
                          Change Color
                        </DropdownMenuItem>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle>Choose Color</DialogTitle>
                        </DialogHeader>
                        <div className="grid grid-cols-5 gap-2 p-4">
                          {NOTE_COLORS.map((color) => (
                            <button
                              key={color}
                              className={`w-12 h-12 rounded-lg border-2 transition-all ${
                                note.color === color ? "border-primary scale-110" : "border-border hover:scale-105"
                              }`}
                              style={{ backgroundColor: color }}
                              onClick={() => handleColorChange(color)}
                            />
                          ))}
                        </div>
                      </DialogContent>
                    </Dialog>

                    <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            <Textarea
              value={content}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="Start writing..."
              className="min-h-[100px] resize-none bg-transparent border-none p-0 focus-visible:ring-0"
            />

            {/* Tags */}
            <div className="space-y-2">
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="text-xs group/tag cursor-pointer"
                      onClick={() => handleRemoveTag(tag)}
                    >
                      {tag}
                      <X className="ml-1 h-3 w-3 opacity-0 group-hover/tag:opacity-100 transition-opacity" />
                    </Badge>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-muted-foreground" />
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Add tag..."
                  className="flex-1 h-8 text-sm bg-transparent border-none p-0 focus-visible:ring-0"
                />
                {newTag.trim() && (
                  <Button variant="ghost" size="sm" onClick={handleAddTag} className="h-6 w-6 p-0">
                    <Plus className="h-3 w-3" />
                  </Button>
                )}
              </div>
            </div>

            <div className="text-xs text-muted-foreground">{new Date(note.updated_at).toISOString().slice(0, 10)}</div>
          </CardContent>
        </>
      )}
    </Card>
  )
}
