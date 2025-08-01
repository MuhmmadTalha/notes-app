"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import type { User } from "@supabase/supabase-js"
import { supabase } from "@/lib/supabase"

interface AuthContextType {
  user: User | null
  loading: boolean
  signUp: (email: string, password: string, fullName?: string) => Promise<any>
  signIn: (email: string, password: string) => Promise<any>
  signInWithMagicLink: (email: string) => Promise<any>
  signOut: () => Promise<void>
  isConfigured: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isConfigured, setIsConfigured] = useState(false)

  useEffect(() => {
    // Check if Supabase is configured
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    console.log("Auth Context Config Check:", { supabaseUrl, supabaseAnonKey })

    if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes("placeholder")) {
      console.log("Supabase not configured")
      setIsConfigured(false)
      setLoading(false)
      return
    }

    console.log("Supabase configured successfully")
    setIsConfigured(true)

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log("Session restored on load:", session);
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    console.log("[AuthProvider] user state changed:", user)
  }, [user])

  const signUp = async (email: string, password: string, fullName?: string) => {
    if (!isConfigured) {
      console.log("Supabase is not configured for signUp")
      return { data: null, error: { message: "Supabase is not configured" } }
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    })
    console.log("signUp result", { data, error })

    // For email confirmation signup, we don't need to create profile immediately
    // The trigger will handle it when user confirms their email
    if (error) {
      return { data, error }
    }

    // If user is created but not confirmed, that's success for email signup
    if (data?.user && !data.user.email_confirmed_at) {
      console.log("User created, awaiting email confirmation")
      return { data, error: null }
    }

    // Only try profile operations for already confirmed users
    if (data?.user && data.user.email_confirmed_at) {
      const { data: profile, error: profileError, status } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single()
      console.log("Profile fetch after signUp", { profile, profileError, status })
      if (profileError && profileError.code !== "PGRST116") { // Not found is expected
        console.log("Profile error, but signup was successful:", profileError)
        // Don't return error for profile issues during signup
      }
      if (!profile) {
        // Try to insert profile row
        const { data: insertProfile, error: insertError } = await supabase
          .from("profiles")
          .insert({
            id: data.user.id,
            email: data.user.email,
            full_name: fullName,
          })
        console.log("Profile insert after signUp", { insertProfile, insertError })
        if (insertError) {
          console.log("Profile insert error, but signup was successful:", insertError)
          // Don't return error for profile issues during signup
        }
      }
    }
    
    return { data, error }
  }

  const signIn = async (email: string, password: string) => {
    if (!isConfigured) {
      console.log("Supabase is not configured for signIn")
      return { data: null, error: { message: "Supabase is not configured" } }
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    console.log("signIn result", { data, error })

    // Try to fetch profile row after sign in
    if (data?.user) {
      const { data: profile, error: profileError, status } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single()
      console.log("Profile fetch after signIn", { profile, profileError, status })
      if (profileError && profileError.code !== "PGRST116") { // Not found is expected
        return { data, error: profileError }
      }
      if (!profile) {
        // Try to insert profile row
        const { data: insertProfile, error: insertError } = await supabase
          .from("profiles")
          .insert({
            id: data.user.id,
            email: data.user.email,
          })
        console.log("Profile insert after signIn", { insertProfile, insertError })
        if (insertError) {
          return { data, error: insertError }
        }
      }
    }
    return { data, error }
  }

  const signInWithMagicLink = async (email: string) => {
    if (!isConfigured) {
      return { data: null, error: { message: "Supabase is not configured" } }
    }

    const { data, error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    })
    return { data, error }
  }

  const signOut = async () => {
    if (isConfigured) {
      await supabase.auth.signOut()
    }
  }

  const value = {
    user,
    loading,
    signUp,
    signIn,
    signInWithMagicLink,
    signOut,
    isConfigured,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
