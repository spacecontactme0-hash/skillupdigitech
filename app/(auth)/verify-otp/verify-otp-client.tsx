"use client"

import type React from "react"
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { AlertCircle, ArrowRight, Clock3, Loader2, MailCheck, ShieldCheck } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { WhatsAppCommunityCard } from "@/components/skillup/whatsapp-community-card"
import { useToast } from "@/hooks/use-toast"
import { trackOnboardingEvent } from "@/lib/onboarding-analytics"
import {
  buildVerifyOtpRoute,
  getOtpChangeEmailRoute,
  getOtpExpiryMinutes,
  getOtpResendCooldownSeconds,
  getPostVerificationRoute,
  maskEmailAddress,
} from "@/lib/onboarding-flow"
import { useAuthStore } from "@/lib/store"

export default function VerifyOtpClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const role = searchParams.get("role") || "student"
  const mode = searchParams.get("mode")
  const source = searchParams.get("source")
  const redirectParam = searchParams.get("redirect")
  const initialCooldown = Number(searchParams.get("cooldown") || 0)

  const [email, setEmail] = useState(searchParams.get("email") || "")
  const [manualEmailInput, setManualEmailInput] = useState("")
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState("")
  const [cooldown, setCooldown] = useState(Number.isFinite(initialCooldown) ? initialCooldown : 0)
  const { setAuth } = useAuthStore()
  const { toast } = useToast()

  useEffect(() => {
    trackOnboardingEvent("otp_screen_viewed", {
      role,
      mode: mode || "none",
      source: source || "signup",
      hasEmail: Boolean(email),
    })
  }, [email, mode, role, source])

  useEffect(() => {
    if (email || typeof window === "undefined") return
    const storedEmail = sessionStorage.getItem("pending-otp-email") || ""
    if (!storedEmail) return
    setEmail(storedEmail)
    if (!searchParams.get("email")) {
      router.replace(
        buildVerifyOtpRoute({
          email: storedEmail,
          role,
          mode,
          source,
          redirect: redirectParam,
          cooldownSeconds: cooldown || undefined,
        }),
      )
    }
  }, [cooldown, email, mode, redirectParam, role, router, searchParams, source])

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setTimeout(() => {
      setCooldown((prev) => Math.max(prev - 1, 0))
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  const content = useMemo(() => {
    if (role === "instructor") {
      return {
        badge: "Instructor Verification",
        title: "Verify your faculty email",
        intro: "Enter the 6-digit code we sent to activate your instructor account and open Faculty Onboarding.",
      }
    }
    return {
      badge: "Email Verification",
      title: "Check your inbox",
      intro: "Enter the 6-digit verification code we sent to activate your SkillUp account.",
    }
  }, [role])

  const changeEmailRoute = getOtpChangeEmailRoute({ role, mode, source })
  const maskedEmail = email ? maskEmailAddress(email) : "your email"
  const resendDisabled = resending || cooldown > 0

  const handleSetManualEmail = (e: React.FormEvent) => {
    e.preventDefault()
    const normalized = manualEmailInput.trim().toLowerCase()
    if (!normalized || !normalized.includes("@")) {
      setError("Please enter a valid email address.")
      return
    }
    setError("")
    setEmail(normalized)
    if (typeof window !== "undefined") {
      sessionStorage.setItem("pending-otp-email", normalized)
    }
    router.replace(
      buildVerifyOtpRoute({
        email: normalized,
        role,
        mode,
        source,
        redirect: redirectParam,
      }),
    )
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    trackOnboardingEvent("otp_verify_started", { role, mode: mode || "none", source: source || "signup" })

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, role }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (res.status === 409) {
          throw new Error(data.error || "This email is already verified. Sign in instead.")
        }
        if (res.status === 410) {
          setCooldown(0)
          throw new Error(data.error || "This code has expired. Request a new code below.")
        }
        throw new Error(data.error || "Invalid verification code.")
      }
      setAuth(data.user, data.token)
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("pending-otp-email")
      }
      trackOnboardingEvent("otp_verify_succeeded", {
        role: data.user?.role || role,
        mode: mode || "none",
        source: source || "signup",
      })
      toast({
        title: "Email verified",
        description: "Your SkillUp account is now active.",
      })
      const destination = data.nextRoute || getPostVerificationRoute(data.user?.role || role, redirectParam)
      router.replace(destination)
      router.refresh()
    } catch (err: unknown) {
      trackOnboardingEvent("otp_verify_failed", { role, mode: mode || "none", source: source || "signup" })
      setOtp("")
      setError(err instanceof Error ? err.message : "Verification failed")
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (!email || resendDisabled) return
    setResending(true)
    setError("")

    try {
      const res = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to resend verification code")
      }

      if (typeof data?.message === "string" && /already verified/i.test(data.message)) {
        toast({ title: "Already verified", description: data.message })
        router.push("/login")
        return
      }

      const nextCooldown = Number(data.otpResendCooldownSeconds) || getOtpResendCooldownSeconds()
      setCooldown(nextCooldown)
      trackOnboardingEvent("otp_resend_requested", { role, mode: mode || "none", source: source || "signup" })
      toast({
        title: "Verification code resent",
        description: `Check ${data.maskedDestination || maskedEmail} for your fresh 6-digit code.`,
      })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to resend verification code")
    } finally {
      setResending(false)
    }
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)
    if (pasted) setOtp(pasted)
  }

  const handleChangeEmail = () => {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("pending-otp-email")
    }
    router.push(changeEmailRoute)
  }

  // Graceful recovery when visited directly without ?email= (fixes legacy dead 0-input screen)
  if (!email) {
    return (
      <Card className="gap-0 overflow-hidden rounded-3xl border-border bg-card py-0 shadow-[var(--shadow-lifted)]">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#231651] via-[#613399] to-[#D6FFF6]" />
        <CardHeader className="space-y-2 border-b border-border/70 bg-[#F8FAFB] px-6 py-6 sm:px-8">
          <Badge variant="lavender">Email Verification</Badge>
          <CardTitle as="h1" className="font-display text-2xl font-extrabold text-[#231651]">
            Confirm your email address
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            Enter the email address you signed up with so you can enter or resend your 6-digit verification code.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 p-6 sm:p-8">
          {error ? (
            <Alert variant="destructive" className="rounded-2xl">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <form onSubmit={handleSetManualEmail} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="otp-recovery-email">Email Address</Label>
              <Input
                id="otp-recovery-email"
                type="email"
                autoFocus
                placeholder="you@example.com"
                value={manualEmailInput}
                onChange={(e) => setManualEmailInput(e.target.value)}
                required
              />
            </div>
            <Button type="submit" variant="cta" size="lg" className="w-full">
              Continue to Code Entry
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="flex items-center justify-between border-t border-border/70 pt-4 text-xs text-muted-foreground">
            <Link href="/register" className="font-semibold text-[#613399] hover:underline">
              Create a new account
            </Link>
            <Link href="/login" className="font-bold text-[#231651] hover:underline">
              Back to Sign In
            </Link>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="gap-0 overflow-hidden rounded-3xl border-border bg-card py-0 shadow-[var(--shadow-lifted)]">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#231651] via-[#613399] to-[#D6FFF6]" />

      <CardHeader className="space-y-3 border-b border-border/70 bg-[#F8FAFB] px-6 py-6 sm:px-8">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="mint">{content.badge}</Badge>
          <span className="font-mono text-[11px] text-muted-foreground">Expires in ~{getOtpExpiryMinutes()}m</span>
        </div>
        <div className="space-y-1">
          <CardTitle as="h1" className="font-display text-2xl font-extrabold text-[#231651]">{content.title}</CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            {content.intro} Sent to <span className="font-semibold text-[#231651]">{maskedEmail}</span>.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 p-6 sm:p-8">
        {error ? (
          <Alert variant="destructive" className="rounded-2xl">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <form onSubmit={handleVerify} className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="otp" className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                6-Digit Verification Code
              </Label>
              <span className="font-mono text-[11px] text-[#613399]">Paste supported</span>
            </div>
            <Input
              id="otp"
              autoFocus
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              onPaste={handlePaste}
              maxLength={6}
              className="h-16 rounded-2xl border-2 border-[#E8E3F5] bg-[#F8FAFB] text-center font-mono text-3xl font-bold tracking-[0.5em] text-[#231651] focus-visible:border-[#613399]"
            />
          </div>

          <Button type="submit" variant="cta" size="lg" className="w-full" disabled={loading || otp.length !== 6}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying code...
              </>
            ) : (
              <>
                Verify &amp; Continue
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-[#F8FAFB] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-xs text-muted-foreground">
            <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-[#613399]" />
            <div>
              <p className="font-bold text-[#231651]">Didn&apos;t receive the code?</p>
              <p>{cooldown > 0 ? `Resend available in ${cooldown}s.` : "Check spam or request a fresh code."}</p>
            </div>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={handleResend} disabled={resendDisabled}>
            {resending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            {resending ? "Sending..." : "Resend Code"}
          </Button>
        </div>

        <WhatsAppCommunityCard
          compact
          title="Join Our Community on WhatsApp"
          description="Your verification email has been sent! Follow the SkillUp-Digitech channel on WhatsApp for updates while you get started, or chat with support if you need help."
        />

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#0A5C4A]">
            <MailCheck className="h-3.5 w-3.5" />
            <ShieldCheck className="h-3.5 w-3.5" />
            OTP-verified activation
          </span>
          <button
            type="button"
            onClick={handleChangeEmail}
            className="font-semibold text-[#613399] hover:underline cursor-pointer"
          >
            Use a different email
          </button>
        </div>
      </CardContent>
    </Card>
  )
}
