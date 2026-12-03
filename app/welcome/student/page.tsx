"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  Gift,
  GraduationCap,
  Laptop,
  Loader2,
  ShieldCheck,
  Sparkles,
  User,
  Wifi,
  Zap,
} from "lucide-react"
import { OnboardingShell, type OnboardingShellStep } from "@/components/auth/onboarding-shell"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { MotifLoadingState } from "@/components/brand/motifs"
import { WhatsAppCommunityCard } from "@/components/skillup/whatsapp-community-card"
import { useToast } from "@/hooks/use-toast"
import { getRoleHomePath } from "@/lib/role-routing"
import { useAuthStore, useCartStore, usePreferencesStore } from "@/lib/store"
import type { Course } from "@/lib/types"
import { cn } from "@/lib/utils"
import { formatCurrency } from "@/lib/utils/format"

interface LivePathway {
  id: string
  code: string
  name: string
  description?: string | null
}

interface LiveProgramme {
  id: string
  code: "CAREER_READINESS" | "SKILL_ACQUISITION" | string
  name: string
  type: string
  description?: string | null
  pathways?: LivePathway[]
}

interface LiveCohort {
  id: string
  programmeId: string
  pathwayId?: string | null
  code: string
  name: string
  deliveryArrangement: "hybrid" | "online" | string
  maxCapacity?: number | null
  currentEnrolled?: number | null
  status?: string | null
  startDate?: string | null
  fixedTimetableSummary?: string | null
}

const ONBOARDING_STEPS: OnboardingShellStep[] = [
  {
    id: "programme",
    title: "Programme & Track",
    description: "Select your Career Readiness track or Skill Acquisition course from our live catalog.",
  },
  {
    id: "delivery",
    title: "Campus, Schedule & BYOL",
    description: "Choose Online or Hybrid (Enugu Main Learning Centre) and confirm lab standards.",
  },
  {
    id: "details",
    title: "Learner & Safeguarding",
    description: "Confirm your contact details or teen guardian consent to launch your workspace.",
  },
]

export default function StudentWelcomePage() {
  const router = useRouter()
  const { user, token, hydrated, setAuth } = useAuthStore()
  const { addToCart } = useCartStore()
  const { currency } = usePreferencesStore()
  const { toast } = useToast()

  const [bootstrapping, setBootstrapping] = useState(true)
  const [currentStep, setCurrentStep] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  // Live PostgreSQL data
  const [programmes, setProgrammes] = useState<LiveProgramme[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [cohorts, setCohorts] = useState<LiveCohort[]>([])

  // Step 1 state
  const [programmeCode, setProgrammeCode] = useState<"CAREER_READINESS" | "SKILL_ACQUISITION">("CAREER_READINESS")
  const [selectedPathwayCode, setSelectedPathwayCode] = useState<string>("SOFTWARE_ENGINEER")
  const [selectedCourseId, setSelectedCourseId] = useState<string>("")

  // Step 2 state
  const [deliveryArrangement, setDeliveryArrangement] = useState<"online" | "hybrid">("hybrid")
  const [selectedCohortId, setSelectedCohortId] = useState<string>("")
  const [byolAcknowledged, setByolAcknowledged] = useState(false)

  // Step 3 state (Age-aware)
  const [studentCategory, setStudentCategory] = useState<"adult" | "minor">("adult")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [whatsappNumber, setWhatsappNumber] = useState("")
  const [learningGoal, setLearningGoal] = useState("")
  const [dateOfBirth, setDateOfBirth] = useState("")
  const [schoolName, setSchoolName] = useState("")
  const [gradeLevel, setGradeLevel] = useState("")
  const [guardianName, setGuardianName] = useState("")
  const [guardianEmail, setGuardianEmail] = useState("")
  const [guardianPhone, setGuardianPhone] = useState("")

  useEffect(() => {
    if (!hydrated) return
    let cancelled = false

    const init = async () => {
      try {
        // Resolve session cleanly via HttpOnly cookie even on hard refresh (fixes infinite spinner!)
        let activeUser = user
        let activeToken = token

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
          router.replace("/login?redirect=/welcome/student")
          return
        }

        if (activeUser.role !== "student") {
          router.replace(getRoleHomePath(activeUser.role))
          return
        }

        // Pre-fill existing learner details cleanly
        const userExt = activeUser as unknown as {
          studentCategory?: "adult" | "minor"
          schoolName?: string
          guardianName?: string
          guardianEmail?: string
          guardianPhone?: string
          byolAcknowledged?: boolean
        }
        if (userExt.studentCategory === "minor") setStudentCategory("minor")
        if (userExt.schoolName) setSchoolName(userExt.schoolName)
        if (userExt.guardianName) setGuardianName(userExt.guardianName)
        if (userExt.guardianEmail) setGuardianEmail(userExt.guardianEmail)
        if (userExt.guardianPhone) setGuardianPhone(userExt.guardianPhone)
        if (userExt.byolAcknowledged) setByolAcknowledged(true)
        if (activeUser.studentProfile?.phoneNumber) setPhoneNumber(activeUser.studentProfile.phoneNumber)
        if (activeUser.studentProfile?.whatsappNumber) setWhatsappNumber(activeUser.studentProfile.whatsappNumber)
        if (activeUser.studentProfile?.dateOfBirth) setDateOfBirth(activeUser.studentProfile.dateOfBirth)
        if (activeUser.studentProfile?.trainingInterest) setLearningGoal(activeUser.studentProfile.trainingInterest)

        const authHeaders: HeadersInit = activeToken ? { Authorization: `Bearer ${activeToken}` } : {}

        // Load live PostgreSQL catalog + cohorts + mark onboarding welcome seen (non-blocking)
        const [progRes, courseRes, cohortRes] = await Promise.all([
          fetch("/api/programmes", { credentials: "include" }),
          fetch("/api/courses", { credentials: "include" }),
          fetch("/api/cohorts", { credentials: "include" }),
          fetch("/api/onboarding/state", {
            method: "PATCH",
            credentials: "include",
            headers: { "Content-Type": "application/json", ...authHeaders },
            body: JSON.stringify({ markWelcomeSeen: true }),
          }).catch(() => null),
        ])

        if (cancelled) return

        if (progRes.ok) {
          const pData = await progRes.json()
          const liveProgs: LiveProgramme[] = pData?.programmes || []
          setProgrammes(liveProgs)
          const careerProg = liveProgs.find((p) => p.code === "CAREER_READINESS")
          if (careerProg?.pathways?.length) {
            setSelectedPathwayCode(careerProg.pathways[0].code)
          }
        }

        if (courseRes.ok) {
          const cData = await courseRes.json()
          const liveCourses: Course[] = cData?.courses || []
          setCourses(liveCourses)
          const firstPaid = liveCourses.find((c) => (c.price?.[currency] ?? 0) > 0)
          if (firstPaid) setSelectedCourseId(firstPaid.id)
        }

        if (cohortRes.ok) {
          const chData = await cohortRes.json()
          setCohorts(chData?.cohorts || [])
        }
      } catch (err) {
        console.error("Student onboarding load error:", err)
      } finally {
        if (!cancelled) setBootstrapping(false)
      }
    }

    void init()
    return () => {
      cancelled = true
    }
  }, [currency, hydrated, router, setAuth, token, user])

  const foundationCourses = useMemo(
    () => courses.filter((c) => (c.price?.NGN ?? 0) <= 0),
    [courses],
  )

  const paidCourses = useMemo(
    () => courses.filter((c) => (c.price?.NGN ?? 0) > 0),
    [courses],
  )

  const careerProgramme = useMemo(
    () => programmes.find((p) => p.code === "CAREER_READINESS"),
    [programmes],
  )

  const careerPathways = useMemo<LivePathway[]>(() => {
    if (careerProgramme?.pathways?.length) return careerProgramme.pathways
    return [
      { id: "sw", code: "SOFTWARE_ENGINEER", name: "Software Engineer", description: "Full-Stack TypeScript, React, Next.js & PostgreSQL" },
      { id: "ai", code: "AI_ENGINEER", name: "AI Engineer", description: "Applied LLMs, RAG, AI Automation & Evaluation" },
      { id: "sm", code: "SOCIAL_MEDIA_MANAGEMENT", name: "Social Media Management", description: "Digital Marketing, Content Strategy & Video" },
    ]
  }, [careerProgramme])

  const filteredCohorts = useMemo(() => {
    return cohorts.filter((c) => c.deliveryArrangement === deliveryArrangement)
  }, [cohorts, deliveryArrangement])

  const selectedCourse = useMemo(
    () => courses.find((c) => c.id === selectedCourseId) || paidCourses[0] || null,
    [courses, paidCourses, selectedCourseId],
  )

  const handleNext = () => {
    setError("")
    if (currentStep === 1 && deliveryArrangement === "hybrid" && !byolAcknowledged) {
      setError("Please confirm the Bring Your Own Laptop (BYOL) requirement before selecting Hybrid Enugu classes.")
      return
    }
    setCurrentStep((prev) => Math.min(prev + 1, ONBOARDING_STEPS.length - 1))
  }

  const handleBack = () => {
    setError("")
    setCurrentStep((prev) => Math.max(prev - 1, 0))
  }

  const handleComplete = async (destination: "checkout" | "dashboard") => {
    setError("")

    if (studentCategory === "adult" && phoneNumber.trim().length < 7) {
      setError("Please enter your active phone or WhatsApp number so your cohort coordinator can reach you.")
      return
    }
    if (studentCategory === "minor" && (!guardianName.trim() || !guardianEmail.trim())) {
      setError("Parent or guardian name and email are required for learners aged 13–18.")
      return
    }
    if (deliveryArrangement === "hybrid" && !byolAcknowledged) {
      setError("BYOL acknowledgement is required for Hybrid Enugu Learning Centre cohorts.")
      return
    }

    setSaving(true)
    try {
      const authHeaders: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {}
      const res = await fetch("/api/profile/setup", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify({
          programmeCode,
          pathwayCode: programmeCode === "CAREER_READINESS" ? selectedPathwayCode : undefined,
          courseSlug: programmeCode === "SKILL_ACQUISITION" ? selectedCourse?.slug : undefined,
          cohortId: selectedCohortId || undefined,
          deliveryArrangement,
          byolAcknowledged,
          studentCategory,
          phoneNumber: phoneNumber.trim(),
          whatsappNumber: (whatsappNumber || phoneNumber).trim(),
          trainingInterest: learningGoal.trim() || `${programmeCode} — ${selectedPathwayCode}`,
          dateOfBirth: dateOfBirth || "",
          schoolName: schoolName.trim() || undefined,
          gradeLevel: gradeLevel.trim() || undefined,
          guardianName: studentCategory === "minor" ? guardianName.trim() : undefined,
          guardianEmail: studentCategory === "minor" ? guardianEmail.trim().toLowerCase() : "",
          guardianPhone: studentCategory === "minor" ? guardianPhone.trim() : "",
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || "Could not save onboarding choices.")
      }

      if (data?.user) {
        setAuth(data.user, token || "")
      }

      if (data?.guardianConsentDispatched) {
        toast({
          title: "Onboarding saved & guardian email sent",
          description: `We sent a digital safeguarding consent request to ${guardianEmail}.`,
        })
      } else {
        toast({
          title: "Welcome to SkillUp!",
          description: "Your track preferences and academy profile are now active.",
        })
      }

      if (destination === "checkout") {
        if (selectedCourse) {
          addToCart({ courseId: selectedCourse.id, course: selectedCourse })
          router.push("/checkout")
        } else {
          router.push("/courses")
        }
      } else {
        router.push("/dashboard")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save onboarding details.")
      setSaving(false)
    }
  }

  if (!hydrated || bootstrapping) {
    return (
      <div className="mx-auto max-w-2xl py-16">
        <MotifLoadingState label="Preparing your SkillUp onboarding workspace..." />
      </div>
    )
  }

  if (!user || user.role !== "student") {
    return null
  }

  return (
    <OnboardingShell
      badge="Student Progressive Onboarding"
      title={`Welcome, ${user.name.split(" ")[0]}`}
      description="Configure your track, Enugu campus or online delivery mode, and learner profile in 3 quick steps."
      currentStep={currentStep}
      steps={ONBOARDING_STEPS}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>All tuition prices shown are synced live from SkillUp&apos;s PostgreSQL catalog.</span>
          <Link href="/dashboard" className="font-semibold text-[#613399] hover:underline">
            Finish later in dashboard &rarr;
          </Link>
        </div>
      }
    >
      {error ? (
        <Alert variant="destructive" className="mb-6 rounded-2xl">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {/* ===================== STEP 1: LIVE PROGRAMME & TRACK ===================== */}
      {currentStep === 0 ? (
        <div className="space-y-6">
          {/* Programme Switcher Cards */}
          <div className="grid gap-3.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setProgrammeCode("CAREER_READINESS")
                setDeliveryArrangement("hybrid")
              }}
              className={cn(
                "rounded-2xl border p-4 text-left transition-all cursor-pointer",
                programmeCode === "CAREER_READINESS"
                  ? "border-[#231651] bg-[#F3EFFA] shadow-xs"
                  : "border-border bg-card hover:border-[#613399]/40",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#231651] text-[#D6FFF6]">
                  <GraduationCap className="h-4 w-4" />
                </span>
                <Badge variant="mint" className="text-[10px]">Hybrid &amp; Online</Badge>
              </div>
              <h3 className="mt-3 font-display text-sm font-bold text-[#231651]">Career Readiness Programme</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                12–16 week structured cohorts with live mentoring, Enugu lab workshops, and capstone evaluation.
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setProgrammeCode("SKILL_ACQUISITION")
                setDeliveryArrangement("online")
              }}
              className={cn(
                "rounded-2xl border p-4 text-left transition-all cursor-pointer",
                programmeCode === "SKILL_ACQUISITION"
                  ? "border-[#231651] bg-[#F3EFFA] shadow-xs"
                  : "border-border bg-card hover:border-[#613399]/40",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#613399] text-white">
                  <BookOpen className="h-4 w-4" />
                </span>
                <Badge variant="lavender" className="text-[10px]">100% Online</Badge>
              </div>
              <h3 className="mt-3 font-display text-sm font-bold text-[#231651]">Skill Acquisition Programme</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Flexible individual courses ideal for teenagers (13–18), undergraduates, and rapid upskilling.
              </p>
            </button>
          </div>

          {/* Live Pathway OR Live Course Picker */}
          {programmeCode === "CAREER_READINESS" ? (
            <div className="space-y-3">
              <Label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Choose Your Career Pathway
              </Label>
              <div className="grid gap-3">
                {careerPathways.map((pathway) => (
                  <button
                    key={pathway.code}
                    type="button"
                    onClick={() => setSelectedPathwayCode(pathway.code)}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                      selectedPathwayCode === pathway.code
                        ? "border-[#231651] bg-[#F3EFFA]"
                        : "border-border bg-card hover:border-[#613399]/40",
                    )}
                  >
                    <div>
                      <p className="font-display text-sm font-bold text-[#231651]">{pathway.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {pathway.description || "Structured career track with core labs and verified capstone."}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
                        selectedPathwayCode === pathway.code
                          ? "border-[#231651] bg-[#231651] text-[#D6FFF6]"
                          : "border-border",
                      )}
                    >
                      {selectedPathwayCode === pathway.code ? <CheckCircle2 className="h-3.5 w-3.5" /> : null}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <Label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Choose Your Target Course (Live Catalog Tuition)
              </Label>
              <div className="grid max-h-64 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                {paidCourses.map((course) => (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => setSelectedCourseId(course.id)}
                    className={cn(
                      "flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all cursor-pointer",
                      selectedCourseId === course.id
                        ? "border-[#231651] bg-[#F3EFFA]"
                        : "border-border bg-card hover:border-[#613399]/40",
                    )}
                  >
                    <div>
                      <p className="font-display text-xs font-bold text-[#231651]">{course.title}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{course.category}</p>
                    </div>
                    <p className="mt-2 font-mono text-xs font-bold text-[#613399]">
                      {formatCurrency(course.price?.[currency] ?? 0, currency)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Free Foundation Bundle Live Preview */}
          <div className="rounded-2xl border border-[#0A5C4A]/20 bg-[#D6FFF6]/45 p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0A5C4A]">
              <Gift className="h-4 w-4 shrink-0" />
              <span>Automatically Included FREE (&#8358;0) With Every Track</span>
            </div>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {(foundationCourses.length > 0
                ? foundationCourses
                : [
                    { id: "ai101", title: "Basic AI 101" },
                    { id: "bdl101", title: "Basic Digital Literacy" },
                  ]
              ).map((fc) => (
                <div
                  key={fc.id}
                  className="flex items-center justify-between rounded-xl border border-[#0A5C4A]/15 bg-white/90 px-3 py-2 text-xs"
                >
                  <span className="font-semibold text-[#150C33]">{fc.title}</span>
                  <Badge variant="mint" className="text-[10px]">FREE (&#8358;0)</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* ===================== STEP 2: DELIVERY, LIVE COHORT & BYOL ===================== */}
      {currentStep === 1 ? (
        <div className="space-y-6">
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Choose Learning Delivery Mode
            </Label>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setDeliveryArrangement("online")}
                className={cn(
                  "rounded-2xl border p-4 text-left transition-all cursor-pointer",
                  deliveryArrangement === "online"
                    ? "border-[#231651] bg-[#F3EFFA]"
                    : "border-border bg-card hover:border-[#613399]/40",
                )}
              >
                <Badge variant="lavender" className="text-[10px]">100% Online</Badge>
                <h3 className="mt-2.5 font-display text-sm font-bold text-[#231651]">Remote Online Cohort</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Study from anywhere with recorded modules, weekly live virtual sessions, and direct mentor support.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryArrangement("hybrid")}
                className={cn(
                  "rounded-2xl border p-4 text-left transition-all cursor-pointer",
                  deliveryArrangement === "hybrid"
                    ? "border-[#231651] bg-[#F3EFFA]"
                    : "border-border bg-card hover:border-[#613399]/40",
                )}
              >
                <Badge variant="mint" className="text-[10px]">Enugu Campus + Online</Badge>
                <h3 className="mt-2.5 font-display text-sm font-bold text-[#231651]">Hybrid (Enugu Main Centre)</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Combine online modules with in-person hands-on lab workshops at 14 Garden Avenue, GRA, Enugu.
                </p>
              </button>
            </div>
          </div>

          {/* Live Cohort Availability List */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Available {deliveryArrangement === "hybrid" ? "Hybrid Enugu" : "Online"} Cohorts
              </Label>
              <span className="font-mono text-[11px] text-muted-foreground">
                {filteredCohorts.length} scheduled
              </span>
            </div>

            {filteredCohorts.length > 0 ? (
              <div className="grid gap-2.5">
                {filteredCohorts.map((cohort) => {
                  const cap = cohort.maxCapacity || 30
                  const enrolled = cohort.currentEnrolled || 0
                  const isFull = cohort.status === "full" || enrolled >= cap
                  return (
                    <button
                      key={cohort.id}
                      type="button"
                      disabled={isFull}
                      onClick={() => setSelectedCohortId(cohort.id)}
                      className={cn(
                        "flex flex-col justify-between gap-2 rounded-2xl border p-4 text-left transition-all sm:flex-row sm:items-center",
                        isFull
                          ? "cursor-not-allowed border-border bg-muted/50 opacity-60"
                          : selectedCohortId === cohort.id
                            ? "cursor-pointer border-[#231651] bg-[#F3EFFA]"
                            : "cursor-pointer border-border bg-card hover:border-[#613399]/40",
                      )}
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-sm font-bold text-[#231651]">{cohort.name}</span>
                          <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#613399] border border-border">
                            {cohort.code}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {cohort.fixedTimetableSummary || "Fixed cohort schedule (Midweek Virtual + Saturday Physical Lab)"}
                        </p>
                      </div>
                      <Badge variant={isFull ? "destructive" : "mint"} className="shrink-0 text-[10px]">
                        {isFull ? "Cohort Full" : `${Math.max(cap - enrolled, 0)} / ${cap} seats open`}
                      </Badge>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-[#F8FAFB] p-4 text-xs text-muted-foreground">
                Cohort placement is assigned automatically once your enrolment activates.
              </div>
            )}
          </div>

          {/* Fixed Timetable & Campus Infrastructure Notice */}
          <div className="rounded-2xl border border-border bg-[#F8FAFB] p-4 space-y-2.5 text-xs">
            <div className="flex items-center gap-2 font-bold text-[#231651]">
              <Calendar className="h-4 w-4 text-[#613399]" />
              <span>Fixed Cohort Timetable Policy</span>
            </div>
            <p className="leading-relaxed text-muted-foreground">
              SkillUp operates on structured, academy-assigned timetables (e.g. Wednesday live virtual sessions and
              Saturday in-person Enugu lab workshops). Students cannot pick arbitrary lab days, and the academy may
              revise timetables with advance notice.
            </p>
            {deliveryArrangement === "hybrid" ? (
              <div className="flex flex-wrap gap-3 pt-1 font-semibold text-[#0A5C4A]">
                <span className="inline-flex items-center gap-1"><Building2 className="h-3.5 w-3.5" /> 14 Garden Ave, GRA, Enugu</span>
                <span className="inline-flex items-center gap-1"><Zap className="h-3.5 w-3.5" /> 100% Solar + Generator</span>
                <span className="inline-flex items-center gap-1"><Wifi className="h-3.5 w-3.5" /> Enterprise Fibre</span>
              </div>
            ) : null}
          </div>

          {/* Mandatory BYOL Acknowledgement for Hybrid */}
          {deliveryArrangement === "hybrid" ? (
            <div className="rounded-2xl border border-[#613399]/30 bg-[#F3EFFA]/65 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#231651]">
                <Laptop className="h-4 w-4 text-[#613399]" />
                <span>Mandatory Bring Your Own Laptop (BYOL) Standard</span>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Every hybrid learner brings their own functioning laptop to lab workshops (recommended: Intel Core i5 /
                Ryzen 5+, 8GB RAM, 256GB SSD). SkillUp supplies studio desks, continuous power, and enterprise Wi-Fi.
              </p>
              <div className="flex items-start gap-2.5 pt-1">
                <Checkbox
                  id="byol-ack"
                  checked={byolAcknowledged}
                  onCheckedChange={(checked) => setByolAcknowledged(checked === true)}
                  className="mt-0.5"
                />
                <Label htmlFor="byol-ack" className="cursor-pointer text-xs font-semibold leading-relaxed text-[#231651]">
                  I acknowledge the Mandatory BYOL laptop standard and fixed Enugu cohort timetable.
                </Label>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ===================== STEP 3: AGE-AWARE COMPLETION ===================== */}
      {currentStep === 2 ? (
        <div className="space-y-6">
          {/* Confirm Age Group */}
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Confirm Learner Age Category
            </Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setStudentCategory("adult")}
                className={cn(
                  "flex items-center gap-2.5 rounded-2xl border p-3.5 text-left transition-all cursor-pointer",
                  studentCategory === "adult"
                    ? "border-[#231651] bg-[#F3EFFA] text-[#231651]"
                    : "border-border bg-card text-muted-foreground",
                )}
              >
                <GraduationCap className="h-4 w-4 shrink-0" />
                <div>
                  <p className="text-xs font-bold">Adult Learner (18+)</p>
                  <p className="text-[11px] text-muted-foreground">Direct enrolment</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setStudentCategory("minor")}
                className={cn(
                  "flex items-center gap-2.5 rounded-2xl border p-3.5 text-left transition-all cursor-pointer",
                  studentCategory === "minor"
                    ? "border-[#231651] bg-[#F3EFFA] text-[#231651]"
                    : "border-border bg-card text-muted-foreground",
                )}
              >
                <User className="h-4 w-4 shrink-0" />
                <div>
                  <p className="text-xs font-bold">Teen Scholar (13–18)</p>
                  <p className="text-[11px] text-muted-foreground">Includes guardian consent</p>
                </div>
              </button>
            </div>
          </div>

          {/* Shared Contact Fields */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="onb-phone">Phone Number {studentCategory === "adult" ? "*" : "(Optional)"}</Label>
              <Input
                id="onb-phone"
                type="tel"
                placeholder="e.g. +234 803 000 0000"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                disabled={saving}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="onb-whatsapp">WhatsApp Number (Optional)</Label>
              <Input
                id="onb-whatsapp"
                type="tel"
                placeholder="Same as phone if blank"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                disabled={saving}
              />
            </div>
          </div>

          {studentCategory === "adult" ? (
            <div className="space-y-1.5">
              <Label htmlFor="onb-goal">Primary Learning Goal</Label>
              <Textarea
                id="onb-goal"
                rows={3}
                placeholder="e.g. Launch a career as a full-stack developer or automate workflows with AI..."
                value={learningGoal}
                onChange={(e) => setLearningGoal(e.target.value)}
                disabled={saving}
              />
            </div>
          ) : (
            <div className="space-y-4 rounded-2xl border border-[#613399]/25 bg-[#F3EFFA]/65 p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#231651]">
                <ShieldCheck className="h-4 w-4 text-[#0A5C4A]" />
                <span>Teen Safeguarding &amp; Parent / Guardian Consent</span>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1">
                  <Label htmlFor="teen-dob" className="text-xs">Date of Birth</Label>
                  <Input
                    id="teen-dob"
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="h-10 bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="teen-school" className="text-xs">School Name</Label>
                  <Input
                    id="teen-school"
                    placeholder="e.g. Queen's School Enugu"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="h-10 bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="teen-grade" className="text-xs">Class / Grade</Label>
                  <Input
                    id="teen-grade"
                    placeholder="e.g. SS2 / Year 11"
                    value={gradeLevel}
                    onChange={(e) => setGradeLevel(e.target.value)}
                    className="h-10 bg-white"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1">
                  <Label htmlFor="onb-guardian-name" className="text-xs">Guardian Full Name *</Label>
                  <Input
                    id="onb-guardian-name"
                    placeholder="e.g. Dr. Ngozi Okafor"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    required
                    className="h-10 bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="onb-guardian-email" className="text-xs">Guardian Email *</Label>
                  <Input
                    id="onb-guardian-email"
                    type="email"
                    placeholder="parent@example.com"
                    value={guardianEmail}
                    onChange={(e) => setGuardianEmail(e.target.value)}
                    required
                    className="h-10 bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="onb-guardian-phone" className="text-xs">Guardian Phone</Label>
                  <Input
                    id="onb-guardian-phone"
                    type="tel"
                    placeholder="+234..."
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    className="h-10 bg-white"
                  />
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Saving will automatically dispatch a verified Brevo consent email to your parent or guardian.
              </p>
            </div>
          )}
        </div>
      ) : null}

      <WhatsAppCommunityCard
        compact
        className="mt-6"
        description="Follow the SkillUp-Digitech channel on WhatsApp for cohort announcements and onboarding updates, or chat with support if you need help."
      />

      {/* Navigation & Completion Controls */}
      <div className="mt-6 flex flex-col gap-3 border-t border-border/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Button type="button" variant="outline" onClick={handleBack} disabled={currentStep === 0 || saving}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        {currentStep < ONBOARDING_STEPS.length - 1 ? (
          <Button type="button" variant="cta" size="lg" onClick={handleNext}>
            Continue
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={saving}
              onClick={() => void handleComplete("dashboard")}
            >
              <Sparkles className="h-4 w-4 text-[#0A5C4A]" />
              Start Free Foundation Courses
            </Button>
            <Button
              type="button"
              variant="cta"
              size="lg"
              disabled={saving}
              onClick={() => void handleComplete("checkout")}
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {saving ? "Saving..." : "Proceed to Payment"}
              {!saving ? <ArrowRight className="h-4 w-4" /> : null}
            </Button>
          </div>
        )}
      </div>
    </OnboardingShell>
  )
}
