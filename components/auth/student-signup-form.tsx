"use client"

import type React from "react"
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  ShieldCheck,
  User,
} from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { buildVerifyOtpRoute } from "@/lib/onboarding-flow"
import { cn } from "@/lib/utils"

function getPasswordStrength(password: string): { score: number; label: string; colorClass: string } {
  if (!password) return { score: 0, label: "", colorClass: "bg-border" }
  let score = 0
  if (password.length >= 6) score += 1
  if (password.length >= 10) score += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1

  if (score <= 1) return { score: 1, label: "Weak", colorClass: "bg-destructive" }
  if (score === 2) return { score: 2, label: "Fair", colorClass: "bg-amber-500" }
  if (score === 3) return { score: 3, label: "Good", colorClass: "bg-[#613399]" }
  return { score: 4, label: "Strong", colorClass: "bg-[#0A5C4A]" }
}

export function StudentSignupForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()

  const programmeParam = searchParams.get("programme")
  const refParam = searchParams.get("ref")?.trim() || ""
  const programmeCode =
    programmeParam === "skill-acquisition" ? "SKILL_ACQUISITION" : "CAREER_READINESS"

  const [referredPartnerName, setReferredPartnerName] = useState<string | null>(null)

  useEffect(() => {
    if (!refParam) return
    let cancelled = false
    fetch(`/api/referrals/resolve?code=${encodeURIComponent(refParam)}&path=/register`, {
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.valid && data?.partnerDisplayName) {
          setReferredPartnerName(data.partnerDisplayName)
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [refParam])

  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [studentCategory, setStudentCategory] = useState<"adult" | "minor">("adult")
  const [guardianName, setGuardianName] = useState("")
  const [guardianEmail, setGuardianEmail] = useState("")
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [existingAccountEmail, setExistingAccountEmail] = useState<string | null>(null)

  const strength = useMemo(() => getPasswordStrength(password), [password])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setExistingAccountEmail(null)

    if (firstName.trim().length < 2) {
      setError("Please enter your first name.")
      return
    }
    if (lastName.trim().length < 2) {
      setError("Please enter your last name.")
      return
    }
    const fullName = `${firstName.trim()} ${lastName.trim()}`
    if (password.length < 6) {
      setError("Password must be at least 6 characters.")
      return
    }
    if (studentCategory === "minor" && (!guardianName.trim() || !guardianEmail.trim())) {
      setError("Please provide your parent or guardian's name and email for teen safeguarding consent.")
      return
    }
    if (!acceptTerms) {
      setError("Please accept the Terms of Service and Privacy Policy to continue.")
      return
    }

    setLoading(true)
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationType: "online",
          name: fullName,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim().toLowerCase(),
          password,
          confirmPassword: password,
          phoneNumber: "",
          programmeCode,
          deliveryArrangement: "online",
          byolAcknowledged: false,
          studentCategory,
          guardianName: studentCategory === "minor" ? guardianName.trim() : undefined,
          guardianEmail: studentCategory === "minor" ? guardianEmail.trim().toLowerCase() : "",
          refCode: refParam || undefined,
          acceptTerms: true,
        }),
      })

      const data = await res.json()

      if (res.status === 409 || data?.code === "ACCOUNT_EXISTS") {
        setExistingAccountEmail(email.trim().toLowerCase())
        setLoading(false)
        return
      }

      if (!res.ok) {
        setError(data?.error || "Registration failed. Please review your details and try again.")
        setLoading(false)
        return
      }

      if (typeof window !== "undefined") {
        sessionStorage.setItem("pending-otp-email", email.trim().toLowerCase())
      }

      toast({
        title: "Verification code sent",
        description: "Check your email inbox for your 6-digit SkillUp verification code.",
      })

      const destination =
        data?.nextRoute ||
        buildVerifyOtpRoute({
          email: email.trim().toLowerCase(),
          role: "student",
          source: "signup",
        })
      router.push(destination)
    } catch {
      setError("Network error while creating your account. Please try again.")
      setLoading(false)
    }
  }

  return (
    <Card className="relative gap-0 overflow-hidden rounded-3xl border-border bg-card py-0 shadow-[var(--shadow-lifted)]">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#231651] via-[#613399] to-[#D6FFF6]" />

      <CardHeader className="space-y-3 border-b border-border/70 bg-[#F8FAFB] px-6 py-6 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="lavender">Student Account</Badge>
          <div className="flex flex-wrap items-center gap-1.5">
            {referredPartnerName ? (
              <Badge variant="outline" className="text-[11px] text-[#0A5C4A] border-[#0A5C4A]/30 bg-[#D6FFF6]/40">
                Referred via {referredPartnerName}
              </Badge>
            ) : null}
            {programmeParam ? (
              <Badge variant="mint" className="text-[11px]">
                {programmeCode === "SKILL_ACQUISITION" ? "Skill Acquisition" : "Career Readiness"}
              </Badge>
            ) : null}
          </div>
        </div>
        <div className="space-y-1">
          <CardTitle as="h1" className="font-display text-2xl font-extrabold tracking-tight text-[#231651]">
            Create your SkillUp account
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            Get started in under a minute. You&apos;ll pick your cohort track and schedule right after verifying your email.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 p-6 sm:p-8">
        {existingAccountEmail ? (
          <div className="rounded-2xl border border-[#613399]/30 bg-[#F3EFFA] p-4 text-sm">
            <p className="font-display font-bold text-[#231651]">An account already exists for {existingAccountEmail}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Sign in to access your existing dashboard or enrol in an additional SkillUp programme.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="cta" asChild>
                <Link href="/login">
                  Sign in instead
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
              <Button size="sm" variant="outline" asChild>
                <Link href="/forgot-password">Reset password</Link>
              </Button>
            </div>
          </div>
        ) : null}

        {error ? (
          <Alert variant="destructive" className="rounded-2xl">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Age Group Toggle: Adult (18+) vs Teen (13-18) */}
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Learner Age Group
            </Label>
            <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Learner age group">
              <button
                type="button"
                role="radio"
                aria-checked={studentCategory === "adult"}
                onClick={() => setStudentCategory("adult")}
                className={cn(
                  "flex items-center gap-2.5 rounded-2xl border p-3 text-left transition-all cursor-pointer",
                  studentCategory === "adult"
                    ? "border-[#231651] bg-[#F3EFFA] text-[#231651] shadow-xs"
                    : "border-border bg-card text-muted-foreground hover:border-[#613399]/40",
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                    studentCategory === "adult" ? "bg-[#231651] text-[#D6FFF6]" : "bg-muted text-muted-foreground",
                  )}
                >
                  <GraduationCap className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold">Adult (18+)</span>
                  <span className="block truncate text-[11px] text-muted-foreground">Career &amp; Upskilling</span>
                </span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={studentCategory === "minor"}
                onClick={() => setStudentCategory("minor")}
                className={cn(
                  "flex items-center gap-2.5 rounded-2xl border p-3 text-left transition-all cursor-pointer",
                  studentCategory === "minor"
                    ? "border-[#231651] bg-[#F3EFFA] text-[#231651] shadow-xs"
                    : "border-border bg-card text-muted-foreground hover:border-[#613399]/40",
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                    studentCategory === "minor" ? "bg-[#231651] text-[#D6FFF6]" : "bg-muted text-muted-foreground",
                  )}
                >
                  <User className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold">Teen (13–18)</span>
                  <span className="block truncate text-[11px] text-muted-foreground">Secondary School</span>
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="student-first-name">First Name</Label>
              <Input
                id="student-first-name"
                type="text"
                autoComplete="given-name"
                placeholder="e.g. Nelson"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="student-last-name">Last Name</Label>
              <Input
                id="student-last-name"
                type="text"
                autoComplete="family-name"
                placeholder="e.g. Nwatu"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="student-email">Email Address</Label>
            <Input
              id="student-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="student-password">Password</Label>
            <div className="relative">
              <Input
                id="student-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                disabled={loading}
                className="pr-11"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={loading}
                className="absolute inset-y-0 right-0 flex items-center px-3.5 text-muted-foreground hover:text-[#231651] cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {password ? (
              <div className="flex items-center gap-2 pt-1">
                <div className="grid flex-1 grid-cols-4 gap-1">
                  {[1, 2, 3, 4].map((step) => (
                    <span
                      key={step}
                      className={cn(
                        "h-1.5 rounded-full transition-colors",
                        strength.score >= step ? strength.colorClass : "bg-border",
                      )}
                    />
                  ))}
                </div>
                <span className="font-mono text-[10px] font-semibold text-muted-foreground">{strength.label}</span>
              </div>
            ) : null}
          </div>

          {/* Inline Minor Safeguarding Consent Panel when Teen (13-18) is selected */}
          {studentCategory === "minor" ? (
            <div className="space-y-3 rounded-2xl border border-[#613399]/25 bg-[#F3EFFA]/65 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#231651]">
                <ShieldCheck className="h-4 w-4 text-[#0A5C4A]" />
                <span>Parent / Guardian Safeguarding Consent</span>
              </div>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                For learners aged 13–18, we email a quick digital approval link to your parent or guardian.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="guardian-name" className="text-xs">
                    Parent / Guardian Name
                  </Label>
                  <Input
                    id="guardian-name"
                    type="text"
                    placeholder="e.g. Mrs. Ngozi Okafor"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    required
                    disabled={loading}
                    className="h-10 bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="guardian-email" className="text-xs">
                    Parent / Guardian Email
                  </Label>
                  <Input
                    id="guardian-email"
                    type="email"
                    placeholder="parent@example.com"
                    value={guardianEmail}
                    onChange={(e) => setGuardianEmail(e.target.value)}
                    required
                    disabled={loading}
                    className="h-10 bg-white"
                  />
                </div>
              </div>
            </div>
          ) : null}

          <div className="flex items-start gap-2.5 pt-1">
            <Checkbox
              id="student-terms"
              checked={acceptTerms}
              onCheckedChange={(checked) => setAcceptTerms(checked === true)}
              disabled={loading}
              className="mt-0.5"
            />
            <Label htmlFor="student-terms" className="cursor-pointer text-xs font-normal leading-relaxed text-muted-foreground">
              I agree to the{" "}
              <Link href="/terms" className="font-semibold text-[#231651] hover:underline">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="font-semibold text-[#231651] hover:underline">
                Privacy Policy
              </Link>
              .
            </Label>
          </div>

          <Button type="submit" variant="cta" size="lg" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending verification code...
              </>
            ) : (
              <>
                Create Account &amp; Verify Email
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        <div className="flex items-center justify-between border-t border-border/70 pt-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 text-[#0A5C4A] font-medium">
            <CheckCircle2 className="h-3.5 w-3.5" />
            OTP-protected signup
          </span>
          <span>
            Already registered?{" "}
            <Link href="/login" className="font-bold text-[#231651] hover:underline">
              Sign in
            </Link>
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
