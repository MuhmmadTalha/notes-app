import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { isSupabaseConfigured, supabaseKey, supabaseUrl } from "@/lib/supabase/env"

// Pinged by a Vercel Cron Job (see vercel.json) every 6 days.
// Supabase pauses free projects after ~7 days without database activity;
// running one tiny query keeps the project awake.
export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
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
