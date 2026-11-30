"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { buildVerifyOtpRoute } from "@/lib/onboarding-flow"

export function InstructorSignupForm() {
  const router = useRouter()
  const { toast } = useToast()

  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [existingAccountEmail, setExistingAccountEmail] = useState<string | null>(null)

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
    if (phoneNumber.trim().length < 7) {
      setError("Please enter a valid phone number.")
      return
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.")
      return
    }
    if (!acceptTerms) {
      setError("Please accept the Terms of Service and Privacy Policy.")
      return
    }

    setLoading(true)
    try {
      const res = await fetch("/api/auth/register-instructor", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim().toLowerCase(),
          phoneNumber: phoneNumber.trim(),
          password,
          confirmPassword: password,
          professionalHeadline: "",
          specialties: "",
          yearsOfExperience: 0,
          acceptTerms: true,
        }),
      })

      const data = await res.json()

      if (res.status === 409) {
        setExistingAccountEmail(email.trim().toLowerCase())
        setLoading(false)
        return
      }

      if (!res.ok) {
        setError(data?.error || "Instructor signup failed. Please try again.")
        setLoading(false)
        return
      }

      if (typeof window !== "undefined") {
        sessionStorage.setItem("pending-otp-email", email.trim().toLowerCase())
      }

      toast({
        title: "Verification code sent",
        description: "Verify your email to unlock Faculty Onboarding and start building courses.",
      })

      const destination =
        data?.nextRoute ||
        buildVerifyOtpRoute({
          email: email.trim().toLowerCase(),
          role: "instructor",
          source: "signup",
        })
      router.push(destination)
    } catch {
      setError("Network error while creating your instructor account. Please try again.")
      setLoading(false)
    }
  }

  return (
    <Card className="relative gap-0 overflow-hidden rounded-3xl border-border bg-card py-0 shadow-[var(--shadow-lifted)]">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#231651] via-[#613399] to-[#D6FFF6]" />

      <CardHeader className="space-y-3 border-b border-border/70 bg-[#F8FAFB] px-6 py-6 sm:px-8">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="violet">Teaching Faculty</Badge>
          <Badge variant="mint" className="text-[11px]">Fast 1-Screen Setup</Badge>
        </div>
        <div className="space-y-1">
          <CardTitle as="h1" className="font-display text-2xl font-extrabold tracking-tight text-[#231651]">
            Teach at SkillUp Academy
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            Create your faculty account now and complete your teaching specialties inside Faculty Onboarding.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 p-6 sm:p-8">
        {existingAccountEmail ? (
          <div className="rounded-2xl border border-[#613399]/30 bg-[#F3EFFA] p-4 text-sm">
            <p className="font-display font-bold text-[#231651]">Account already exists for {existingAccountEmail}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Sign in to access your existing workspace or reset your password.
            </p>
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="cta" asChild>
                <Link href="/login">Sign in</Link>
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="instructor-first-name">First Name</Label>
              <Input
                id="instructor-first-name"
                type="text"
                autoComplete="given-name"
                placeholder="e.g. Adaobi"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="instructor-last-name">Last Name</Label>
              <Input
                id="instructor-last-name"
                type="text"
                autoComplete="family-name"
                placeholder="e.g. Nwosu"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="instructor-email">Work or Personal Email</Label>
            <Input
              id="instructor-email"
              type="email"
              autoComplete="email"
              placeholder="instructor@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="instructor-phone">Phone / WhatsApp Number</Label>
            <Input
              id="instructor-phone"
              type="tel"
              autoComplete="tel"
              placeholder="e.g. +234 803 000 0000"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="instructor-password">Password</Label>
            <div className="relative">
              <Input
                id="instructor-password"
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
          </div>

          <div className="flex items-start gap-2.5 pt-1">
            <Checkbox
              id="instructor-terms"
              checked={acceptTerms}
              onCheckedChange={(checked) => setAcceptTerms(checked === true)}
              disabled={loading}
              className="mt-0.5"
            />
            <Label htmlFor="instructor-terms" className="cursor-pointer text-xs font-normal leading-relaxed text-muted-foreground">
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
                Create Instructor Account
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        <div className="flex items-center justify-between border-t border-border/70 pt-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#0A5C4A]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Profile setup follows OTP
          </span>
          <span>
            Have an account?{" "}
            <Link href="/login" className="font-bold text-[#231651] hover:underline">
              Sign in
            </Link>
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
