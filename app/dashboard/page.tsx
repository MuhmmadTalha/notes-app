"use client"

import { useAuth } from "@/contexts/auth-context"
import { useNotes } from "@/contexts/notes-context"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { NoteCard } from "@/components/note-card"
import { AppSidebar } from "@/components/app-sidebar"
import { ThemeToggle } from "@/components/theme-toggle"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { PinIcon, LogOut, Grid3X3, List } from "lucide-react"

export default function Dashboard() {
  const router = useRouter();
  console.log("[Dashboard] Dashboard loaded")
  const { user, signOut } = useAuth()
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const {
    filteredNotes,
    loading,
    searchTerm,
    setSearchTerm,
    selectedTags,
    setSelectedTags,
    allTags,
    createNote,
  } = useNotes()

  const handleLogout = async () => {
    await signOut()
    window.location.href = "/auth"
  }

  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag))
    } else {
      setSelectedTags([...selectedTags, tag])
    }
  }

  // Wrapper for AppSidebar's createNote prop
  const handleCreateNote = () => {
    createNote({})
  }

  // Redirect to /auth if not logged in - TEMPORARILY DISABLED
  // useEffect(() => {
  //   if (!user) {
  //     router.replace('/auth');
  //   }
  // }, [user, router]);
  // if (!user) return null;

  const pinnedNotes = filteredNotes.filter((note) => note.is_pinned)
  const unpinnedNotes = filteredNotes.filter((note) => !note.is_pinned)

  if (loading) {
    return (
      <SidebarProvider>
        <AppSidebar
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedTags={selectedTags}
          setSelectedTags={setSelectedTags}
          allTags={allTags}
          handleTagToggle={handleTagToggle}
          createNote={handleCreateNote}
        />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <h1 className="text-xl font-semibold">My Notes</h1>
            <div className="ml-auto flex items-center gap-2">
              <ThemeToggle />
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleLogout}
                className="md:hidden"
                title="Sign Out"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </header>
          <div className="flex-1 p-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-48 w-full" />
              ))}
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }

  return (
    <SidebarProvider>
      <AppSidebar
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        selectedTags={selectedTags}
        setSelectedTags={setSelectedTags}
        allTags={allTags}
        handleTagToggle={handleTagToggle}
        createNote={handleCreateNote}
      />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <h1 className="text-xl font-semibold">My Notes</h1>
          <div className="ml-auto flex items-center gap-2">
            <div className="text-sm text-muted-foreground">
              {filteredNotes.length} {filteredNotes.length === 1 ? "note" : "notes"}
            </div>
            {/* View toggle buttons */}
            <div className="flex items-center border rounded-lg p-1">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="h-7 px-2"
                title="Grid View"
              >
                <Grid3X3 className="h-3 w-3" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="h-7 px-2"
                title="List View"
              >
                <List className="h-3 w-3" />
              </Button>
            </div>
            <ThemeToggle />
            {/* Mobile logout button - only visible on small screens */}
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleLogout}
              className="md:hidden"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <div className="flex-1 p-4 space-y-6">
          {/* Pinned Notes */}
          {pinnedNotes.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <PinIcon className="h-5 w-5 text-muted-foreground" />
                <h2 className="text-lg font-semibold">Pinned</h2>
              </div>
              <div className={viewMode === 'grid' 
                ? "grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "flex flex-col gap-3"
              }>
                {pinnedNotes.map((note) => (
                  <NoteCard key={note.id} note={note} viewMode={viewMode} />
                ))}
              </div>
            </div>
          )}

          {/* Regular Notes */}
          {unpinnedNotes.length > 0 && (
            <div>
              {pinnedNotes.length > 0 && (
                <div className="flex items-center gap-2 mb-4">
                  <h2 className="text-lg font-semibold">Other Notes</h2>
                </div>
              )}
              <div className={viewMode === 'grid' 
                ? "grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "flex flex-col gap-3"
              }>
                {unpinnedNotes.map((note) => (
                  <NoteCard key={note.id} note={note} viewMode={viewMode} />
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {filteredNotes.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="text-6xl mb-4">📝</div>
              <h3 className="text-lg font-semibold mb-2">No notes found</h3>
              <p className="text-muted-foreground mb-4">Create your first note to get started</p>
            </div>
          )}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
