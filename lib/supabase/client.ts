import { createBrowserClient } from "@supabase/ssr"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/types/database"
import { supabaseKey, supabaseUrl } from "./env"

let client: SupabaseClient<Database> | undefined

/** Browser Supabase client (singleton). Session is stored in cookies so middleware can read it. */
export function getSupabase() {
  if (!client) {
    client = createBrowserClient<Database>(supabaseUrl, supabaseKey)
  }
  return client
}
