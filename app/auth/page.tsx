"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { Loader2, Mail, AlertCircle, CheckCircle } from "lucide-react"

export default function AuthPage() {
  const { user, loading, signIn, signUp, signInWithMagicLink, isConfigured } = useAuth()
  const { toast } = useToast()
  const router = useRouter()
  const [stateLoading, setLoading] = useState(false)
  const [magicLinkSent, setMagicLinkSent] = useState(false)
  const [emailConfirmationModal, setEmailConfirmationModal] = useState(false)
  const [signUpEmail, setSignUpEmail] = useState("")
  
  console.log("[AuthPage] Current state:", { user: !!user, loading, isConfigured })
  console.log("[AuthPage] Modal state:", { emailConfirmationModal, signUpEmail })

  // Redirect when user becomes authenticated - DISABLED TO PREVENT LOOPS
  // useEffect(() => {
  //   if (user && !loading) {
  //     console.log("[AuthPage] User detected, redirecting to dashboard")
  //     window.location.href = "/dashboard"
  //   }
  // }, [user, loading])

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    console.log("SignIn submitted", { email, password })
    const { error, data } = await signIn(email, password)
    console.log("SignIn result", { error, data })

    if (error) {
      console.log("SignIn error:", error)
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
      setLoading(false)
    } else {
      // Success - redirect immediately
      console.log("Sign in successful, redirecting to dashboard...")
      console.log("About to redirect with window.location.href")
      window.location.href = "/dashboard"
    }
  }

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const fullName = formData.get("fullName") as string

    console.log("SignUp submitted", { email, password, fullName })
    const { error, data } = await signUp(email, password, fullName)
    console.log("SignUp result - Full details:", { error, data })
    console.log("SignUp error details:", error)
    console.log("SignUp data details:", data)

    if (error) {
      console.log("SignUp error:", error)
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } else {
      console.log("SignUp success, showing confirmation modal")
      console.log("Setting signUpEmail to:", email)
      console.log("Setting emailConfirmationModal to: true")
      
      // Store email and show confirmation modal
      setSignUpEmail(email)
      setEmailConfirmationModal(true)
      
      // Also show toast as backup
      toast({
        title: "Account created!",
        description: "Please check your email to verify your account",
        duration: 8000,
      })
      
      // Additional fallback alert for testing
      setTimeout(() => {
        alert(`✅ Account created! Please check your email (${email}) to verify your account.`)
      }, 500)
      
      console.log("Modal and toast should now be visible")
    }

    setLoading(false)
  }

  const handleMagicLink = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string

    const { error } = await signInWithMagicLink(email)

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } else {
      setMagicLinkSent(true)
      toast({
        title: "Magic link sent!",
        description: "Check your email for the login link",
      })
    }

    setLoading(false)
  }

  if (!isConfigured && !loading) {
    if (user) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold">QuickNotes</CardTitle>
              <CardDescription>You are signed in!</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard">
                <Button className="w-full" onClick={() => { console.log('[AuthPage] Go to Notes button clicked'); }}>
                  Go to Notes
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      )
    }
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">QuickNotes</CardTitle>
            <CardDescription>Your minimal note-taking companion</CardDescription>
          </CardHeader>
          <CardContent>
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Setup Required:</strong> Please configure your Supabase environment variables to enable
                authentication.
                <br />
                <br />
                Add the following to your <code>.env.local</code> file:
                <br />
                <code className="text-xs">
                  NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
                  <br />
                  NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
                </code>
              </AlertDescription>
            </Alert>
            <div className="mt-4 text-center">
              <Button variant="outline" onClick={() => window.location.reload()}>
                Refresh Page
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">QuickNotes</CardTitle>
          <CardDescription>Your minimal note-taking companion</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="signin">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
              <TabsTrigger value="magic">Magic Link</TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signin-email">Email</Label>
                  <Input id="signin-email" name="email" type="email" placeholder="Enter your email" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signin-password">Password</Label>
                  <Input
                    id="signin-password"
                    name="password"
                    type="password"
                    placeholder="Enter your password"
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={stateLoading}>
                  {stateLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Sign In
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  className="w-full" 
                  onClick={() => {
                    console.log("Test redirect clicked")
                    alert("Button clicked! About to redirect...")
                    window.location.href = "/dashboard"
                  }}
                >
                  🧪 Test Direct Redirect
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-name">Full Name</Label>
                  <Input id="signup-name" name="fullName" type="text" placeholder="Enter your full name" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input id="signup-email" name="email" type="email" placeholder="Enter your email" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password</Label>
                  <Input
                    id="signup-password"
                    name="password"
                    type="password"
                    placeholder="Create a password"
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Sign Up
                </Button>
              </form>
            </TabsContent>
 
            <TabsContent value="magic">
              {magicLinkSent ? (
                <div className="text-center space-y-4">
                  <Mail className="mx-auto h-12 w-12 text-muted-foreground" />
                  <div>
                    <h3 className="font-semibold">Check your email</h3>
                    <p className="text-sm text-muted-foreground">We've sent you a magic link to sign in</p>
                  </div>
                  <Button variant="outline" onClick={() => setMagicLinkSent(false)} className="w-full">
                    Send another link
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleMagicLink} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="magic-email">Email</Label>
                    <Input id="magic-email" name="email" type="email" placeholder="Enter your email" required />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Send Magic Link
                  </Button>
                </form>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Email Confirmation Modal */}
      <Dialog open={emailConfirmationModal} onOpenChange={setEmailConfirmationModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/20">
              <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <DialogTitle className="text-xl font-semibold">Check Your Email!</DialogTitle>
            <DialogDescription className="text-center space-y-2">
              <p>We've sent a confirmation email to:</p>
              <p className="font-medium text-foreground">{signUpEmail}</p>
              <p className="text-sm">
                Click the link in the email to verify your account and complete your registration.
              </p>
            </DialogDescription>
          </DialogHeader>
          
          <div className="mt-6 space-y-4">
            <Alert>
              <Mail className="h-4 w-4" />
              <AlertDescription className="text-sm">
                <strong>Didn't receive the email?</strong>
                <br />
                • Check your spam/junk folder
                <br />
                • Make sure you entered the correct email address
                <br />
                • The email may take a few minutes to arrive
              </AlertDescription>
            </Alert>
            
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                onClick={() => setEmailConfirmationModal(false)}
                className="flex-1"
              >
                Got it
              </Button>
              <Button 
                onClick={() => {
                  // Trigger resend (you could add resend logic here)
                  setEmailConfirmationModal(false)
                  toast({
                    title: "Email resent",
                    description: "Check your inbox again in a few minutes"
                  })
                }}
                className="flex-1"
              >
                Resend Email
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}