"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useAuth } from "@/contexts/auth-context"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Search, Tag, Plus, X, LogOut, User } from "lucide-react"

interface AppSidebarProps {
  searchTerm: string
  setSearchTerm: (term: string) => void
  selectedTags: string[]
  setSelectedTags: (tags: string[]) => void
  allTags: string[]
  handleTagToggle: (tag: string) => void
  createNote: () => void
}

export function AppSidebar({
  searchTerm,
  setSearchTerm,
  selectedTags,
  setSelectedTags,
  allTags,
  handleTagToggle,
  createNote,
}: AppSidebarProps) {
  const { user, signOut } = useAuth()

  const handleLogout = async () => {
    await signOut()
    window.location.href = "/auth"
  }

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">QuickNotes</h2>
        </div>

        <Button onClick={createNote} className="w-full mb-4">
          <Plus className="mr-2 h-4 w-4" />
          New Note
        </Button>

        <div className="relative">
          <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center">
            <Tag className="mr-2 h-4 w-4" />
            Tags
            {selectedTags.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setSelectedTags([])} className="ml-auto h-6 w-6 p-0">
                <X className="h-3 w-3" />
              </Button>
            )}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <ScrollArea className="h-[300px]">
              <SidebarMenu>
                {allTags.map((tag) => (
                  <SidebarMenuItem key={tag}>
                    <SidebarMenuButton
                      onClick={() => handleTagToggle(tag)}
                      className={`justify-between ${selectedTags.includes(tag) ? "bg-accent" : ""}`}
                    >
                      <span className="truncate">{tag}</span>
                      <Badge variant="secondary" className="ml-2">
                        {/* You could add note count here if needed */}
                      </Badge>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
                {allTags.length === 0 && (
                  <div className="text-sm text-muted-foreground p-2">
                    No tags yet. Add tags to your notes to see them here.
                  </div>
                )}
              </SidebarMenu>
            </ScrollArea>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="space-y-2">
          {user && (
            <div className="flex items-center gap-2 px-2 py-1 text-sm text-muted-foreground">
              <User className="h-4 w-4" />
              <span className="truncate">{user.email}</span>
            </div>
          )}
          <Button variant="ghost" size="sm" onClick={handleLogout} className="w-full justify-start text-muted-foreground hover:text-foreground">
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
          <div className="text-xs text-muted-foreground text-center">QuickNotes - Minimal Note Taking</div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
