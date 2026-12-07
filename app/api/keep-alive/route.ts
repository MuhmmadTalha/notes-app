import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { isSupabaseConfigured, supabaseKey, supabaseUrl } from "@/lib/supabase/env"

// Called once a day by a Vercel Schedule (see vercel.json).
// Supabase pauses free projects after ~7 days without database activity,
// so one tiny query a day keeps the project awake with plenty of margin.
export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  // Vercel sends CRON_SECRET as a Bearer token. Without the secret set, nobody gets in.
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 })
  }

  if (!isSupabaseConfigured) {
    return NextResponse.json({ ok: false, error: "Supabase env vars are missing" }, { status: 500 })
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  // Real Postgres query. RLS returns no rows for an anonymous caller, so nothing leaks.
  const { error } = await supabase.from("notes").select("id", { head: true, count: "exact" }).limit(1)

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  }
  return NextResponse.json({ ok: true, at: new Date().toISOString() })
}
