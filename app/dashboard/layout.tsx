import type { ReactNode } from "react"
import type { Metadata } from "next"
import { NotesProvider } from "@/contexts/notes-context"

export const metadata: Metadata = { title: "Your notes" }

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <NotesProvider>{children}</NotesProvider>
}
