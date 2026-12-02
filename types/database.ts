// Hand-written to match supabase/migrations/0001_init.sql.
// Regenerate with: npx supabase gen types typescript --project-id <ref> > types/database.ts

type ProfileRow = {
  id: string
  email: string | null
  full_name: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

type NoteRow = {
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

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow
        Insert: Partial<ProfileRow> & { id: string }
        Update: Partial<ProfileRow>
        Relationships: []
      }
      notes: {
        Row: NoteRow
        Insert: Partial<NoteRow>
        Update: Partial<NoteRow>
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

export type Note = NoteRow
