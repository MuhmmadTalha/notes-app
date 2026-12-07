"use client"

import { Suspense, useState, type FormEvent, type ReactNode } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/contexts/auth-context"
import { noteStyle } from "@/lib/note-colors"
import { Logo } from "@/components/logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type Tab = "signin" | "signup" | "magic"

export default function AuthPage() {
  return (
    <div className="grid min-h-dvh md:grid-cols-[1fr_1.1fr]">
      <aside className="relative hidden items-center justify-center border-r bg-secondary/60 p-12 md:flex">
        <div
          style={noteStyle("butter")}
          className="index-card w-full max-w-sm -rotate-2 rounded-lg"
          aria-hidden="true"
        >
          <div className="index-card-header flex items-end px-6 pb-2">
            <p className="text-lg font-semibold tracking-tight">Note to self</p>
          </div>
          <p className="ruled-text px-6 pb-6 text-lg text-foreground/80">
            Write it down while it’s small.
            <br />
            Find it again when it matters.
          </p>
        </div>
      </aside>

      <main className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">
            <Suspense>
              <AuthForms />
            </Suspense>
            <p className="mt-8 border-t pt-5 text-sm text-muted-foreground">
              Just want to write?{" "}
              <Link href="/dashboard" className="font-medium text-foreground underline-offset-4 hover:underline">
                Continue without an account
              </Link>
              . Your notes are saved in this browser only.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

function AuthForms() {
  const router = useRouter()
  const params = useSearchParams()
  const { signIn, signUp, signInWithMagicLink, resendConfirmation, isConfigured } = useAuth()

  const initialTab = (["signin", "signup", "magic"] as const).find((t) => t === params.get("tab")) ?? "signin"
  const [tab, setTab] = useState<Tab>(initialTab)
  const [busy, setBusy] = useState(false)
  const [sentTo, setSentTo] = useState<{ email: string; kind: "confirm" | "magic" } | null>(null)
  const linkError = params.get("error") === "link_invalid"

  if (!isConfigured) return <SetupNotice />

  const run = async (e: FormEvent<HTMLFormElement>, action: (form: FormData) => Promise<void>) => {
    e.preventDefault()
    setBusy(true)
    try {
      await action(new FormData(e.currentTarget))
    } finally {
      setBusy(false)
    }
  }

  const handleSignIn = (e: FormEvent<HTMLFormElement>) =>
    run(e, async (form) => {
      const { error } = await signIn(String(form.get("email")), String(form.get("password")))
      if (error) return void toast.error(error.message)
      router.replace("/dashboard")
      router.refresh()
    })

  const handleSignUp = (e: FormEvent<HTMLFormElement>) =>
    run(e, async (form) => {
      const email = String(form.get("email"))
      const { error } = await signUp(email, String(form.get("password")), String(form.get("fullName") || ""))
      if (error) return void toast.error(error.message)
      setSentTo({ email, kind: "confirm" })
    })

  const handleMagicLink = (e: FormEvent<HTMLFormElement>) =>
    run(e, async (form) => {
      const email = String(form.get("email"))
      const { error } = await signInWithMagicLink(email)
      if (error) return void toast.error(error.message)
      setSentTo({ email, kind: "magic" })
    })

  if (sentTo) {
    const resend = async () => {
      setBusy(true)
      const { error } =
        sentTo.kind === "confirm" ? await resendConfirmation(sentTo.email) : await signInWithMagicLink(sentTo.email)
      setBusy(false)
      if (error) toast.error(error.message)
      else toast.success("Sent again. It can take a minute to arrive.")
    }

    return (
      <section className="w-full max-w-sm">
        <h1 className="text-3xl font-bold tracking-[-0.03em]">Check your email</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">
          We sent a {sentTo.kind === "confirm" ? "confirmation" : "sign-in"} link to{" "}
          <span className="font-medium text-foreground">{sentTo.email}</span>. Open it on this device to continue.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Nothing there? Check your spam folder, or send the link again.
        </p>
        <div className="mt-8 flex flex-wrap gap-2">
          <Button onClick={resend} disabled={busy} variant="outline">
            {busy && <Loader2 className="animate-spin" />}
            Send again
          </Button>
          <Button variant="ghost" onClick={() => setSentTo(null)}>
            Use a different email
          </Button>
        </div>
      </section>
    )
  }

  const title = { signin: "Welcome back", signup: "Create your account", magic: "Sign in with a link" }[tab]

  return (
    <section className="w-full max-w-sm">
      <h1 className="text-3xl font-bold tracking-[-0.03em]">{title}</h1>

      {linkError && (
        <p role="alert" className="mt-4 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm">
          That link has expired or was already used. Sign in, or request a new link.
        </p>
      )}

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="mt-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="signin">Sign in</TabsTrigger>
          <TabsTrigger value="signup">Sign up</TabsTrigger>
          <TabsTrigger value="magic">Email link</TabsTrigger>
        </TabsList>

        <TabsContent value="signin" className="mt-6">
          <form onSubmit={handleSignIn} className="space-y-4">
            <Field id="signin-email" label="Email">
              <Input id="signin-email" name="email" type="email" autoComplete="email" required />
            </Field>
            <Field id="signin-password" label="Password">
              <Input id="signin-password" name="password" type="password" autoComplete="current-password" required />
            </Field>
            <Submit busy={busy}>Sign in</Submit>
          </form>
        </TabsContent>

        <TabsContent value="signup" className="mt-6">
          <form onSubmit={handleSignUp} className="space-y-4">
            <Field id="signup-name" label="Name" hint="Optional">
              <Input id="signup-name" name="fullName" autoComplete="name" />
            </Field>
            <Field id="signup-email" label="Email">
              <Input id="signup-email" name="email" type="email" autoComplete="email" required />
            </Field>
            <Field id="signup-password" label="Password" hint="At least 8 characters">
              <Input
                id="signup-password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </Field>
            <Submit busy={busy}>Create account</Submit>
          </form>
        </TabsContent>

        <TabsContent value="magic" className="mt-6">
          <form onSubmit={handleMagicLink} className="space-y-4">
            <p className="text-sm leading-relaxed text-muted-foreground">
              No password needed. We’ll email you a link that signs you in.
            </p>
            <Field id="magic-email" label="Email">
              <Input id="magic-email" name="email" type="email" autoComplete="email" required />
            </Field>
            <Submit busy={busy}>Email me a link</Submit>
          </form>
        </TabsContent>
      </Tabs>
    </section>
  )
}

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <Label htmlFor={id}>{label}</Label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </div>
  )
}

function Submit({ busy, children }: { busy: boolean; children: ReactNode }) {
  return (
    <Button type="submit" className="w-full" disabled={busy}>
      {busy && <Loader2 className="animate-spin" />}
      {children}
    </Button>
  )
}

function SetupNotice() {
  return (
    <section className="w-full max-w-md">
      <h1 className="text-3xl font-bold tracking-[-0.03em]">Connect Supabase first</h1>
      <p className="mt-3 leading-relaxed text-muted-foreground">
        This copy of QuickNotes has no database yet. Copy <code className="text-foreground">.env.example</code> to{" "}
        <code className="text-foreground">.env.local</code>, add your project URL and publishable key, then restart the
        dev server. The README walks through it.
      </p>
    </section>
  )
}
