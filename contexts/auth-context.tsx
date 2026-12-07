"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import type { User } from "@supabase/supabase-js"
import { getSupabase } from "@/lib/supabase/client"
import { isSupabaseConfigured } from "@/lib/supabase/env"

type AuthResult = { error: { message: string } | null }

interface AuthContextType {
  user: User | null
  loading: boolean
  isConfigured: boolean
  signUp: (email: string, password: string, fullName?: string) => Promise<AuthResult>
  signIn: (email: string, password: string) => Promise<AuthResult>
  signInWithMagicLink: (email: string) => Promise<AuthResult>
  resendConfirmation: (email: string) => Promise<AuthResult>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const notConfigured: AuthResult = { error: { message: "Supabase is not configured. See README → Setup." } }

function callbackUrl() {
  return `${window.location.origin}/auth/callback`
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    // INITIAL_SESSION fires straight from the stored session, with no request to Supabase.
    // The user here only drives the UI; row-level security decides what data they can touch.
    // Keep this callback synchronous: awaiting Supabase calls inside it can deadlock.
    const {
      data: { subscription },
    } = getSupabase().auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signUp = useCallback(async (email: string, password: string, fullName?: string) => {
    if (!isSupabaseConfigured) return notConfigured
    const { error } = await getSupabase().auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName }, emailRedirectTo: callbackUrl() },
    })
    return { error }
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!isSupabaseConfigured) return notConfigured
    const { error } = await getSupabase().auth.signInWithPassword({ email, password })
    return { error }
  }, [])

  const signInWithMagicLink = useCallback(async (email: string) => {
    if (!isSupabaseConfigured) return notConfigured
    const { error } = await getSupabase().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: callbackUrl() },
    })
    return { error }
  }, [])

  const resendConfirmation = useCallback(async (email: string) => {
    if (!isSupabaseConfigured) return notConfigured
    const { error } = await getSupabase().auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: callbackUrl() },
    })
    return { error }
  }, [])

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured) await getSupabase().auth.signOut()
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      isConfigured: isSupabaseConfigured,
      signUp,
      signIn,
      signInWithMagicLink,
      resendConfirmation,
      signOut,
    }),
    [user, loading, signUp, signIn, signInWithMagicLink, resendConfirmation, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within an AuthProvider")
  return context
}
