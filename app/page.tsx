"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    console.log("[Redirect check] user:", user, "loading:", loading);
    if (!loading && !user) {
      router.replace("/auth")
    } else if (!loading && user) {
      router.replace("/dashboard")
    }
  }, [user, loading, router])

  // Show nothing while redirecting
  return null
}

