"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  ShieldCheck,
  UserRound,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"
import { GrowthPathMotif, MotifLoadingState } from "@/components/brand/motifs"
import { WhatsAppCommunityCard } from "@/components/skillup/whatsapp-community-card"
import { getRoleHomePath } from "@/lib/role-routing"
import { useAuthStore } from "@/lib/store"

export default function InstructorWelcomePage() {
  const router = useRouter()
  const { user, token, hydrated, setAuth } = useAuthStore()
  const [mounted, setMounted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [step, setStep] = useState<1 | 2>(1)

  // Step 1: Teaching Profile fields
  const [headline, setHeadline] = useState("")
  const [bio, setBio] = useState("")
  const [specialties, setSpecialties] = useState("")
  const [yearsOfExperience, setYearsOfExperience] = useState("2")
  const [phoneNumber, setPhoneNumber] = useState("")

  // Step 2: Academic Standards acknowledgements
  const [ackApprovalPolicy, setAckApprovalPolicy] = useState(false)
  const [ackRubricGrading, setAckRubricGrading] = useState(false)
  const [ackLiveAttendance, setAckLiveAttendance] = useState(false)

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted || !hydrated) return
    let cancelled = false

    const load = async () => {
      try {
        let activeUser = user
        let activeToken = token

        // Restore HttpOnly cookie session on hard refresh (zero infinite spinner)
        if (!activeUser || !activeToken) {
          const meRes = await fetch("/api/auth/me", { credentials: "include" })
          if (meRes.ok) {
            const meData = await meRes.json()
            if (meData?.user) {
              activeUser = meData.user
              activeToken = meData.token || activeToken
              setAuth(meData.user, meData.token || "")
            }
          }
        }

        if (cancelled) return

        if (!activeUser) {
          router.replace("/login?redirect=/welcome/instructor")
          return
        }
        if (activeUser.role !== "instructor") {
          router.replace(getRoleHomePath(activeUser.role))
          return
        }

        setHeadline(activeUser.instructorProfile?.professionalHeadline || "")
        setBio(activeUser.bio || "")
        setSpecialties((activeUser.instructorProfile?.specialties || []).join(", "))
        setYearsOfExperience(String(activeUser.instructorProfile?.yearsOfExperience ?? 2))
        setPhoneNumber(activeUser.instructorProfile?.phoneNumber || "")

        const authHeaders: HeadersInit = activeToken ? { Authorization: `Bearer ${activeToken}` } : {}
        await fetch("/api/onboarding/state", {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json", ...authHeaders },
          body: JSON.stringify({ markWelcomeSeen: true }),
        }).catch(() => {})
      } catch (err) {
        console.error("Instructor onboarding load error:", err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [mounted, hydrated, router, setAuth, token, user])

  const allStandardsChecked = ackApprovalPolicy && ackRubricGrading && ackLiveAttendance
  const stepProgress = step === 1 ? 50 : 100

  const authHeaders = useMemo<Record<string, string>>(() => {
    const headers: Record<string, string> = {}
    if (token) headers.Authorization = `Bearer ${token}`
    return headers
  }, [token])

  const handleSaveStep1 = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setError("")

    const parsedSpecialties = specialties
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)

    if (headline.trim().length < 5) {
      setError("Please enter a concise professional headline (at least 5 characters).")
      return
    }
    if (phoneNumber.trim().length < 7) {
      setError("Please provide a valid phone or WhatsApp contact number.")
      return
    }
    if (parsedSpecialties.length === 0) {
      setError("Please add at least one technical specialty (e.g. React, Python, UI/UX).")
      return
    }

    setSaving(true)
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({
          bio: bio.trim() || undefined,
          instructorProfile: {
            phoneNumber: phoneNumber.trim(),
            professionalHeadline: headline.trim(),
            specialties: parsedSpecialties,
            yearsOfExperience: Math.max(0, Math.min(60, Number(yearsOfExperience) || 0)),
          },
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Unable to save teaching profile.")
      }
      if (data.user) {
        setAuth(data.user, token || "")
      }
      setStep(2)
    } catch (err: any) {
      setError(err?.message || "Could not save your teaching profile.")
    } finally {
      setSaving(false)
    }
  }

  const handleCompleteOnboarding = async () => {
    if (!allStandardsChecked) {
      setError("Please confirm all three SkillUp academic standards before entering your console.")
      return
    }
    setSaving(true)
    setError("")
    try {
      await fetch("/api/onboarding/state", {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({ markPublishingGuidelinesReviewed: true }),
      })
      router.push("/instructor")
    } catch {
      router.push("/instructor")
    } finally {
      setSaving(false)
    }
  }

  if (!mounted || !hydrated || loading) {
    return (
      <div className="mx-auto max-w-2xl py-16">
        {mounted ? (
          <MotifLoadingState label="Preparing your Faculty Onboarding..." />
        ) : (
          <p className="text-center text-sm text-muted-foreground">Preparing your Faculty Onboarding...</p>
        )}
      </div>
    )
  }

  if (!user || user.role !== "instructor") {
    return null
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 py-4 md:py-6">
      <Card className="relative gap-0 overflow-hidden rounded-3xl border-border bg-card py-0 shadow-[var(--shadow-lifted)]">
        <CardHeader className="relative space-y-4 overflow-hidden bg-skillup-hero px-6 py-7 text-white sm:px-8">
          <GrowthPathMotif className="pointer-events-none absolute -right-8 -bottom-6 h-40 w-68 text-[#D6FFF6] opacity-35" />

          <div className="relative z-10 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="mint" className="text-[11px] font-bold uppercase tracking-wider">
                Faculty Onboarding · Step {step} of 2
              </Badge>
              <Badge variant="outline" className="border-[#D6FFF6]/35 bg-white/10 text-[11px] text-[#D6FFF6]">
                {step === 1 ? "Teaching Profile" : "Academic Standards"}
              </Badge>
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {step === 1 ? `Set up your faculty profile, ${user.name.split(" ")[0]}` : "Confirm SkillUp Academic Standards"}
            </h1>
            <CardDescription className="max-w-2xl text-sm leading-relaxed text-[#E8E3F5]/90">
              {step === 1
                ? "Share your engineering headline, specialties, and contact details so learners and cohort coordinators know your domain expertise."
                : "Review how SkillUp handles course quality approval, rubric-based grading, and live Enugu / virtual session attendance."}
            </CardDescription>
          </div>

          <div className="relative z-10 space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#E8E3F5]">Onboarding Progress</span>
              <span className="font-mono font-bold text-[#D6FFF6]">{stepProgress}%</span>
            </div>
            <Progress
              value={stepProgress}
              aria-label={`Faculty onboarding progress ${stepProgress}%`}
              className="h-2 bg-white/15 [&_[data-slot=progress-indicator]]:bg-[#D6FFF6]"
            />
          </div>
        </CardHeader>

        <CardContent className="p-6 sm:p-8">
          {error ? (
            <div
              role="alert"
              className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive"
            >
              {error}
            </div>
          ) : null}

          {step === 1 ? (
            <form onSubmit={handleSaveStep1} className="space-y-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#613399]">
                <UserRound className="h-4 w-4" />
                Step 1 · Teaching Profile
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="faculty-headline">Professional Headline *</Label>
                  <Input
                    id="faculty-headline"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="e.g. Senior Full-Stack Engineer & Next.js Instructor"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="faculty-phone">Phone / WhatsApp Number *</Label>
                  <Input
                    id="faculty-phone"
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="e.g. +234 803 000 0000"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="faculty-years">Years of Industry / Teaching Experience *</Label>
                  <Input
                    id="faculty-years"
                    type="number"
                    min={0}
                    max={60}
                    value={yearsOfExperience}
                    onChange={(e) => setYearsOfExperience(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="faculty-specialties">Technical Specialties (comma-separated) *</Label>
                  <Input
                    id="faculty-specialties"
                    value={specialties}
                    onChange={(e) => setSpecialties(e.target.value)}
                    placeholder="e.g. TypeScript, React, Python, AI Engineering, Product Design"
                    required
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="faculty-bio">Short Teaching Bio</Label>
                  <Textarea
                    id="faculty-bio"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Describe production systems you've built and how you mentor students through practical projects..."
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse items-center justify-between gap-3 border-t border-border/70 pt-5 sm:flex-row">
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-11 text-xs text-muted-foreground"
                  onClick={() => setStep(2)}
                >
                  Skip profile for now
                </Button>
                <Button type="submit" variant="cta" size="lg" disabled={saving} className="min-h-11 w-full rounded-xl sm:w-auto">
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving Profile...
                    </>
                  ) : (
                    <>
                      Save &amp; Continue to Standards
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A5C4A]">
                <ShieldCheck className="h-4 w-4" />
                Step 2 · SkillUp Academic Standards
              </div>

              <div className="space-y-3">
                <label
                  htmlFor="std-approval"
                  className="flex cursor-pointer items-start gap-3.5 rounded-2xl border border-border bg-[#F8FAFB] p-4 transition-colors hover:border-[#613399]/50"
                >
                  <Checkbox
                    id="std-approval"
                    checked={ackApprovalPolicy}
                    onCheckedChange={(v) => setAckApprovalPolicy(Boolean(v))}
                    className="mt-0.5"
                  />
                  <div className="space-y-1 text-xs sm:text-sm">
                    <p className="font-display font-bold text-[#231651]">Course Admin-Approval Policy</p>
                    <p className="leading-relaxed text-muted-foreground">
                      New courses start as drafts and go through academic admin review before appearing on the public
                      catalog.
                    </p>
                  </div>
                </label>

                <label
                  htmlFor="std-rubric"
                  className="flex cursor-pointer items-start gap-3.5 rounded-2xl border border-border bg-[#F8FAFB] p-4 transition-colors hover:border-[#613399]/50"
                >
                  <Checkbox
                    id="std-rubric"
                    checked={ackRubricGrading}
                    onCheckedChange={(v) => setAckRubricGrading(Boolean(v))}
                    className="mt-0.5"
                  />
                  <div className="space-y-1 text-xs sm:text-sm">
                    <p className="flex items-center gap-1.5 font-display font-bold text-[#231651]">
                      <ClipboardCheck className="h-4 w-4 text-[#613399]" />
                      Rubric Grading &amp; Capstone Feedback
                    </p>
                    <p className="leading-relaxed text-muted-foreground">
                      Practical assignments and capstone deliverables are evaluated using SkillUp academic rubrics
                      with actionable written feedback for graduation clearance.
                    </p>
                  </div>
                </label>

                <label
                  htmlFor="std-attendance"
                  className="flex cursor-pointer items-start gap-3.5 rounded-2xl border border-border bg-[#F8FAFB] p-4 transition-colors hover:border-[#613399]/50"
                >
                  <Checkbox
                    id="std-attendance"
                    checked={ackLiveAttendance}
                    onCheckedChange={(v) => setAckLiveAttendance(Boolean(v))}
                    className="mt-0.5"
                  />
                  <div className="space-y-1 text-xs sm:text-sm">
                    <p className="flex items-center gap-1.5 font-display font-bold text-[#231651]">
                      <CalendarClock className="h-4 w-4 text-[#0A5C4A]" />
                      Live Session &amp; Enugu Lab Attendance
                    </p>
                    <p className="leading-relaxed text-muted-foreground">
                      Instructors record roster attendance in the Attendance Console for both live virtual classes and
                      Enugu Main Learning Centre practical workshops.
                    </p>
                  </div>
                </label>
              </div>

              <div className="flex flex-col-reverse items-center justify-between gap-3 border-t border-border/70 pt-5 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="min-h-11 w-full rounded-xl sm:w-auto"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Profile
                </Button>
                <Button
                  type="button"
                  variant="cta"
                  size="lg"
                  disabled={saving || !allStandardsChecked}
                  onClick={handleCompleteOnboarding}
                  className="min-h-11 w-full rounded-xl sm:w-auto"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Activating Console...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Enter Instructor Console
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          <WhatsAppCommunityCard
            compact
            className="mt-6"
            description="Follow the SkillUp-Digitech channel on WhatsApp for faculty updates while your profile and courses are reviewed, or chat with support if you need help."
          />
        </CardContent>
      </Card>
    </div>
  )
}
