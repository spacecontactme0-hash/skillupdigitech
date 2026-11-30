"use client"

import type React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircle, ArrowRight, Eye, EyeOff, Info, Loader2, ShieldCheck } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MotifLoadingState } from "@/components/brand/motifs"
import { useToast } from "@/hooks/use-toast"
import { buildVerifyOtpRoute } from "@/lib/onboarding-flow"
import { getSafeRedirectForRole } from "@/lib/role-routing"
import { useAuthStore } from "@/lib/store"
import type { User } from "@/lib/types"
import { loginSchema } from "@/lib/validation"

export default function LoginPage() {
  const router = useRouter()
  const { setAuth, user, token, hydrated, lastLogin, clearLastLogin } = useAuthStore()
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    remember: false,
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [error, setError] = useState("")
  const [activeSessionUser, setActiveSessionUser] = useState<User | null>(null)

  const requestedRedirect = useMemo(() => {
    if (typeof window === "undefined") return null
    return new URLSearchParams(window.location.search).get("redirect")
  }, [])

  useEffect(() => {
    if (typeof window !== "undefined") {
      const errParam = new URLSearchParams(window.location.search).get("error")
      if (errParam === "token_already_used") {
        setError("This one-time access link has already been used. Please sign in with your credentials.")
      } else if (errParam === "token_expired") {
        setError("This one-time access link has expired. Please sign in with your credentials.")
      } else if (errParam === "invalid_token") {
        setError("Invalid access link. Please sign in with your email and password.")
      }
    }
  }, [])

  useEffect(() => {
    if (!hydrated) return

    let cancelled = false

    const restoreSession = async () => {
      if (user && token) {
        if (!cancelled) {
          setActiveSessionUser(user)
          setCheckingSession(false)
        }
        return
      }

      try {
        const res = await fetch("/api/auth/me", {
          credentials: "include",
        })

        if (!res.ok) {
          if (!cancelled) setCheckingSession(false)
          return
        }

        const data = await res.json()
        if (!data?.user || !data?.token) {
          if (!cancelled) setCheckingSession(false)
          return
        }

        setAuth(data.user, data.token)

        if (!cancelled) {
          setActiveSessionUser(data.user)
          setCheckingSession(false)
        }
      } catch {
        if (!cancelled) setCheckingSession(false)
      }
    }

    void restoreSession()

    return () => {
      cancelled = true
    }
  }, [hydrated, setAuth, token, user])

  useEffect(() => {
    if (!activeSessionUser) return

    const timeout = window.setTimeout(() => {
      router.replace(getSafeRedirectForRole(activeSessionUser.role, requestedRedirect))
    }, 1400)

    return () => window.clearTimeout(timeout)
  }, [activeSessionUser, requestedRedirect, router])

  const handleContinueToDashboard = () => {
    if (!activeSessionUser) return
    router.replace(getSafeRedirectForRole(activeSessionUser.role, requestedRedirect))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const validated = loginSchema.parse({
        email: formData.email,
        password: formData.password,
      })

      const res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...validated, remember: formData.remember }),
      })
      const result = await res.json()

      if (!res.ok || !result?.user) {
        if (result?.requiresVerification) {
          const verifyRoute = buildVerifyOtpRoute({
            email: result?.email || formData.email,
            role: result?.role || "student",
            source: "login",
            redirect: requestedRedirect,
          })
          router.push(verifyRoute)
          toast({
            title: "Email verification required",
            description: "Please verify your email to continue. Use the code from signup, or tap Resend on the verify page.",
          })
          setLoading(false)
          return
        }
        setError(result?.error || "Invalid email or password")
        setLoading(false)
        return
      }

      setAuth(result.user, result.token)

      toast({
        title: "Welcome back!",
        description: formData.remember
          ? `Signed in as ${result.user.name}. Your session will be remembered for 30 days.`
          : `Signed in as ${result.user.name}.`,
      })

      const destination = getSafeRedirectForRole(result.user.role, requestedRedirect)
      router.replace(destination)
      router.refresh()
    } catch {
      setError("Please check your email and password and try again.")
      setLoading(false)
    }
  }

  return (
    <Card className="relative gap-0 overflow-hidden rounded-3xl border-border bg-card py-0 shadow-[var(--shadow-lifted)]">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#231651] via-[#613399] to-[#D6FFF6]" />

      <CardHeader className="space-y-3 border-b border-border/70 bg-[#F8FAFB] px-6 py-6 sm:px-8">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="lavender">Academy Portal</Badge>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#0A5C4A]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Secure Session
          </span>
        </div>
        <div className="space-y-1">
          <CardTitle as="h1" className="font-display text-2xl font-extrabold tracking-tight text-[#231651]">
            Welcome back
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            {lastLogin
              ? `Sign in as ${lastLogin.name} or another SkillUp account to continue.`
              : "Sign in with your SkillUp credentials to access your dashboard, courses, and timetable."}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="p-6 sm:p-8">
        {!hydrated || checkingSession ? (
          <MotifLoadingState label="Checking your SkillUp session..." className="border-0 bg-transparent shadow-none" />
        ) : activeSessionUser ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-[#F8FAFB] p-4 text-sm">
              <p className="font-display font-bold text-[#231651]">{activeSessionUser.name}</p>
              <p className="text-xs text-muted-foreground">{activeSessionUser.email}</p>
              <Badge variant="mint" className="mt-2 text-[10px] capitalize">
                {activeSessionUser.role} portal
              </Badge>
            </div>

            <Button type="button" variant="cta" size="lg" className="w-full" onClick={handleContinueToDashboard}>
              Continue to Dashboard
              <ArrowRight className="h-4 w-4" />
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              Redirecting automatically in a moment...
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {requestedRedirect ? (
              <div className="flex items-start gap-2.5 rounded-2xl border border-[#613399]/25 bg-[#F3EFFA]/70 p-3.5 text-xs text-[#231651]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#613399]" />
                <span>Sign in to continue to your requested workspace.</span>
              </div>
            ) : null}

            {lastLogin && !formData.email ? (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-[#F8FAFB] p-3.5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#231651]">{lastLogin.name}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{lastLogin.email}</p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="cta"
                    onClick={() => setFormData((previous) => ({ ...previous, email: lastLogin.email }))}
                  >
                    Use
                  </Button>
                  <Button type="button" size="sm" variant="outline" onClick={clearLastLogin}>
                    Remove
                  </Button>
                </div>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="space-y-4">
              {error ? (
                <Alert variant="destructive" className="rounded-2xl">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              ) : null}

              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  disabled={loading}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link href="/forgot-password" className="text-xs font-semibold text-[#613399] hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    disabled={loading}
                    className="pr-11"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 flex items-center px-3.5 text-muted-foreground hover:text-[#231651] cursor-pointer"
                    onClick={() => setShowPassword((prev) => !prev)}
                    disabled={loading}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-0.5">
                <Checkbox
                  id="remember"
                  checked={formData.remember}
                  onCheckedChange={(checked) => setFormData({ ...formData, remember: checked === true })}
                />
                <Label htmlFor="remember" className="cursor-pointer text-xs font-normal text-muted-foreground">
                  Keep me signed in for 30 days on this device
                </Label>
              </div>

              <Button type="submit" variant="cta" size="lg" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in to SkillUp
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="border-t border-border/70 pt-5 text-center text-xs text-muted-foreground">
              New to SkillUp?{" "}
              <Link href="/register" className="font-bold text-[#231651] hover:underline">
                Create a student account
              </Link>{" "}
              or{" "}
              <Link href="/register-instructor" className="font-bold text-[#613399] hover:underline">
                teach with us
              </Link>
              .
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
