"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Gift,
  GraduationCap,
  HelpCircle,
  Laptop,
  Layers,
  Loader2,
  Percent,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
  Zap,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { ConnectedThinkingMotif, GrowthPathMotif, DigitalGridMotif, MotifLoadingState } from "@/components/brand/motifs"
import { WhatsAppCommunityCard } from "@/components/skillup/whatsapp-community-card"
import { useAuthStore } from "@/lib/store"
import { useToast } from "@/hooks/use-toast"

const STEPS = [
  { step: 1, title: "Category", mobileTitle: "Category", desc: "Programme Type" },
  { step: 2, title: "Track / Course", mobileTitle: "Course", desc: "Select Discipline" },
  { step: 3, title: "Delivery Mode", mobileTitle: "Delivery", desc: "Online or Hybrid" },
  { step: 4, title: "Tuition & Apply", mobileTitle: "Tuition", desc: "Payment & Submit" },
]

function AdmissionsProgrammesContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user } = useAuthStore()
  const { toast } = useToast()

  const initialProg = searchParams.get("programme") === "skill-acquisition" ? "SKILL_ACQUISITION" : "CAREER_READINESS"
  const initialTrack = searchParams.get("track") || ""
  const initialCourse = searchParams.get("course") || ""

  // Wizard active step: 1, 2, 3, or 4
  const [currentStep, setCurrentStep] = useState<number>(1)

  // State
  const [loadingData, setLoadingData] = useState(true)
  const [programmes, setProgrammes] = useState<any[]>([])
  const [courses, setCourses] = useState<any[]>([])

  const [selectedProgrammeCode, setSelectedProgrammeCode] = useState<string>(initialProg)
  const [selectedPathwayId, setSelectedPathwayId] = useState<string>("")
  const [selectedCourseId, setSelectedCourseId] = useState<string>("")
  const [selectedDeliveryMode, setSelectedDeliveryMode] = useState<"online" | "hybrid">("online")
  const [paymentOption, setPaymentOption] = useState<"full_payment" | "instalment" | "scholarship">("full_payment")

  // Scholarship form fields
  const [scholarshipReason, setScholarshipReason] = useState("")
  const [whySkillup, setWhySkillup] = useState("")
  const [financialCircumstances, setFinancialCircumstances] = useState("")
  const [supportingInfo, setSupportingInfo] = useState("")

  // Curriculum inspection modal
  const [curriculumModalItem, setCurriculumModalItem] = useState<any | null>(null)

  // Submitting application
  const [submitting, setSubmitting] = useState(false)
  const [acknowledgedApp, setAcknowledgedApp] = useState<any | null>(null)

  // Fetch programmes and courses from API
  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/admissions/programmes")
        const data = await res.json()
        if (data.success) {
          setProgrammes(data.programmes || [])
          setCourses(data.courses || [])

          // Auto-select initial pathway or course if passed in URL
          const careerProg = (data.programmes || []).find((p: any) => p.code === "CAREER_READINESS")
          if (careerProg && careerProg.pathways && careerProg.pathways.length > 0) {
            if (initialTrack) {
              const matched = careerProg.pathways.find(
                (pw: any) =>
                  pw.code.toLowerCase().includes(initialTrack.toLowerCase()) ||
                  pw.name.toLowerCase().includes(initialTrack.toLowerCase()),
              )
              if (matched) setSelectedPathwayId(matched.id)
              else setSelectedPathwayId(careerProg.pathways[0].id)
            } else {
              setSelectedPathwayId(careerProg.pathways[0].id)
            }
          }

          if (initialCourse && data.courses) {
            const matchedC = data.courses.find(
              (c: any) => c.slug === initialCourse || c.id === initialCourse,
            )
            if (matchedC) {
              setSelectedCourseId(matchedC.id)
              setSelectedProgrammeCode("SKILL_ACQUISITION")
            } else if (data.courses.length > 0) {
              setSelectedCourseId(data.courses[0].id)
            }
          } else if (data.courses && data.courses.length > 0) {
            setSelectedCourseId(data.courses[0].id)
          }
        }
      } catch (err) {
        console.error("Failed to load admissions data:", err)
      } finally {
        setLoadingData(false)
      }
    }
    loadData()
  }, [initialCourse, initialTrack])

  // Resolve current active programme object
  const activeProgramme = programmes.find((p) => p.code === selectedProgrammeCode)
  const activePathway = activeProgramme?.pathways?.find((pw: any) => pw.id === selectedPathwayId)
  const activeCourse = courses.find((c: any) => c.id === selectedCourseId)

  // Resolve active item & pricing
  const currentItem = selectedProgrammeCode === "CAREER_READINESS" ? activePathway : activeCourse
  const currentPricing = currentItem?.pricing || {
    standardPriceNgn: selectedProgrammeCode === "CAREER_READINESS" ? 220000 : 80000,
    fullPaymentPriceNgn: selectedProgrammeCode === "CAREER_READINESS" ? 150000 : 50000,
    instalmentTotalNgn: selectedProgrammeCode === "CAREER_READINESS" ? 160000 : 60000,
    depositPercentage: 50,
    balanceDueDays: 30,
    allowedDeliveryModes: selectedProgrammeCode === "CAREER_READINESS" ? ["online", "hybrid"] : ["online"],
  }

  // Ensure selected delivery mode is valid for the current item
  const allowedModes: string[] = currentPricing.allowedDeliveryModes || ["online"]
  useEffect(() => {
    if (!allowedModes.includes(selectedDeliveryMode)) {
      setSelectedDeliveryMode(allowedModes[0] as "online" | "hybrid")
    }
  }, [allowedModes, selectedDeliveryMode])

  // Pricing math
  const standardPrice = currentPricing.standardPriceNgn
  const fullPrice = currentPricing.fullPaymentPriceNgn
  const instalmentTotal = currentPricing.instalmentTotalNgn
  const depositAmount = Math.round(instalmentTotal * ((currentPricing.depositPercentage || 50) / 100))
  const remainingBalance = instalmentTotal - depositAmount
  const savings = Math.max(0, standardPrice - fullPrice)
  const savingsPct = standardPrice > 0 ? Math.round((savings / standardPrice) * 100) : 0

  const handleApply = async () => {
    if (!user) {
      toast({
        title: "Please Sign In or Create an Account",
        description: "You must create a student account to submit an application and secure your admission.",
      })
      router.push(`/register?programme=${selectedProgrammeCode === "CAREER_READINESS" ? "career-readiness" : "skill-acquisition"}`)
      return
    }

    setSubmitting(true)
    try {
      const payload: any = {
        programmeCode: selectedProgrammeCode,
        deliveryMode: selectedDeliveryMode,
        paymentOption,
      }

      if (selectedProgrammeCode === "CAREER_READINESS") {
        payload.pathwayId = selectedPathwayId
      } else {
        payload.courseId = selectedCourseId
      }

      if (paymentOption === "scholarship") {
        if (!scholarshipReason.trim()) {
          toast({ title: "Scholarship Reason Required", description: "Please explain your reason for requesting a scholarship.", variant: "destructive" })
          setSubmitting(false)
          return
        }
        if (!whySkillup.trim()) {
          toast({ title: "Why SkillUp Required", description: "Please explain why SkillUp should award this scholarship.", variant: "destructive" })
          setSubmitting(false)
          return
        }
        if (!financialCircumstances.trim()) {
          toast({ title: "Financial Circumstances Required", description: "Please outline your circumstances.", variant: "destructive" })
          setSubmitting(false)
          return
        }

        payload.reason = scholarshipReason.trim()
        payload.whySkillup = whySkillup.trim()
        payload.financialCircumstances = financialCircumstances.trim()
        payload.supportingInfo = supportingInfo.trim()
      }

      const res = await fetch("/api/admissions/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit application.")
      }

      if (paymentOption === "scholarship") {
        setAcknowledgedApp({
          reference: data.applicationReference,
          status: "Pending Administrative Review",
          paymentOption: "Scholarship Review (₦20,500 Fee Upon Approval)",
          nextSteps: "Your scholarship request has been submitted to the Admissions Committee. You will receive an email once evaluated.",
        })
      } else if (data.authorizationUrl) {
        // Redirect to Paystack
        window.location.href = data.authorizationUrl
      } else {
        setAcknowledgedApp({
          reference: data.applicationReference,
          status: "Payment Initiated",
          paymentOption: paymentOption === "full_payment" ? "Full Payment" : "50% Part Payment",
          nextSteps: "Please finalize payment via the gateway to unlock your official admission confirmation.",
        })
      }
    } catch (err: any) {
      console.error("Apply error:", err)
      toast({
        title: "Application Error",
        description: err.message || "Failed to process application. Please try again.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (loadingData) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#613399]" />
          <p className="text-sm font-medium text-muted-foreground">Loading SkillUp Admissions Portal...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 sm:space-y-6 md:space-y-8 p-3.5 sm:p-5 md:p-6 lg:p-8">
      {/* Top Breadcrumb & Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-muted-foreground transition-colors hover:text-[#231651]"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span>Back to Homepage</span>
        </Link>
        <Badge variant="mint" className="text-[11px] sm:text-xs py-0.5 px-2.5">
          SkillUp Admissions &bull; Cohort 2026-Q1
        </Badge>
      </div>

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#231651] via-[#150C33] to-[#2B1764] p-5 sm:p-7 md:p-9 text-white shadow-xl">
        <ConnectedThinkingMotif className="pointer-events-none absolute -right-10 top-0 h-64 w-80 sm:h-72 sm:w-96 text-[#D6FFF6] opacity-15" />
        <div className="relative max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] sm:text-[11px] font-bold text-[#D6FFF6]">
            <Sparkles className="h-3 w-3 shrink-0" /> Step-by-Step Admissions Portal
          </span>
          <h1 className="font-display text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white">
            Select Your Learning Programme
          </h1>
          <p className="text-xs sm:text-sm leading-relaxed text-[#E8E3F5]/90">
            Follow our 4-step guided admissions gate to select your track, verify curriculum, configure delivery mode, and secure your cohort placement.
          </p>
        </div>
      </div>

      {/* STEP PROGRESS INDICATOR */}
      <div className="rounded-xl sm:rounded-2xl border border-border bg-card p-2 sm:p-3 shadow-sm space-y-2">
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
          {STEPS.map((s) => {
            const isCurrent = currentStep === s.step
            const isCompleted = currentStep > s.step
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => {
                  // Allow jumping to completed steps or current
                  if (s.step <= currentStep) {
                    setCurrentStep(s.step)
                  } else if (s.step === 2 && selectedProgrammeCode) {
                    setCurrentStep(2)
                  } else if (s.step === 3 && currentItem) {
                    setCurrentStep(3)
                  }
                }}
                className={`flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1 sm:gap-2.5 rounded-lg sm:rounded-xl p-1.5 sm:p-2.5 text-center sm:text-left transition-all ${
                  isCurrent
                    ? "bg-[#231651] text-white shadow-sm ring-1 ring-[#231651]"
                    : isCompleted
                    ? "bg-[#F3EFFA] text-[#231651] hover:bg-[#E8E3F5] cursor-pointer"
                    : "bg-muted/40 text-muted-foreground opacity-60 cursor-not-allowed"
                }`}
              >
                <span
                  className={`flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-md sm:rounded-lg font-mono text-[11px] sm:text-xs font-bold ${
                    isCurrent
                      ? "bg-[#D6FFF6] text-[#231651]"
                      : isCompleted
                      ? "bg-[#0A5C4A] text-white"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="h-3.5 w-3.5" /> : s.step}
                </span>
                <div className="min-w-0">
                  <div className={`text-[10px] sm:text-xs font-bold truncate ${isCurrent ? "text-white" : "text-[#231651]"}`}>
                    <span className="sm:hidden">{s.mobileTitle}</span>
                    <span className="hidden sm:inline">{s.title}</span>
                  </div>
                  <div className={`hidden md:block text-[10px] truncate ${isCurrent ? "text-[#D6FFF6]" : "text-muted-foreground"}`}>
                    {s.desc}
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {/* Mobile current step indicator sub-bar */}
        <div className="flex sm:hidden items-center justify-between px-1 text-[11px] text-muted-foreground border-t border-border/50 pt-1.5">
          <span>Step {currentStep} of 4: <strong className="text-[#231651]">{STEPS[currentStep - 1].title}</strong></span>
          <span className="text-[#613399] font-medium">{STEPS[currentStep - 1].desc}</span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* STEP 1: PROGRAMME CATEGORY SELECTOR (VISIBLE ONLY WHEN currentStep === 1) */}
      {/* ========================================================================= */}
      {currentStep === 1 && (
        <div className="animate-in fade-in-50 duration-200">
          <div className="rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-6 md:p-8 shadow-md space-y-5 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-border/70 pb-3.5 sm:pb-4">
              <div>
                <span className="font-mono text-xs font-bold text-[#613399]">STEP 1 OF 4</span>
                <h2 className="font-display text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-[#231651]">
                  Select Programme Category
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Select an option below to advance to course and track selection.
                </p>
              </div>
              <Badge variant="lavender" className="w-fit text-[11px] sm:text-xs">
                Select Option to Proceed
              </Badge>
            </div>

            <div className="grid gap-3.5 sm:gap-5 sm:grid-cols-2">
              {/* Career Readiness Option */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  setSelectedProgrammeCode("CAREER_READINESS")
                  setCurrentStep(2)
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    setSelectedProgrammeCode("CAREER_READINESS")
                    setCurrentStep(2)
                  }
                }}
                className={`group relative flex flex-col justify-between rounded-2xl sm:rounded-3xl border p-4 sm:p-6 text-left transition-all duration-200 cursor-pointer ${
                  selectedProgrammeCode === "CAREER_READINESS"
                    ? "border-[#231651] bg-[#F3EFFA] ring-2 ring-[#231651]/20 shadow-md"
                    : "border-border bg-card hover:border-[#613399]/40 hover:bg-[#F8FAFB]"
                }`}
              >
                <div className="space-y-2.5 sm:space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl sm:rounded-2xl bg-[#231651] text-[#D6FFF6]">
                      <GraduationCap className="h-5 w-5" />
                    </span>
                    <Badge variant="mint" className="text-[11px] sm:text-xs">
                      Hybrid &amp; Online
                    </Badge>
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#231651]">
                    Career Readiness Programme
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    For learners who want a complete, mentor-led career track (Software Development, AI Engineering, Social Media Management) with practical labs, capstones, and verifiable graduation clearance.
                  </p>
                </div>
                <div className="mt-4 sm:mt-6 pt-3 border-t border-border/70 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#613399]">
                  <span>12–16 Weeks Intensive</span>
                  <span className="flex items-center gap-1 font-bold text-[#0A5C4A] group-hover:translate-x-1 transition-transform">
                    Select Track
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>

              {/* Skill Acquisition Option */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  setSelectedProgrammeCode("SKILL_ACQUISITION")
                  setCurrentStep(2)
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    setSelectedProgrammeCode("SKILL_ACQUISITION")
                    setCurrentStep(2)
                  }
                }}
                className={`group relative flex flex-col justify-between rounded-2xl sm:rounded-3xl border p-4 sm:p-6 text-left transition-all duration-200 cursor-pointer ${
                  selectedProgrammeCode === "SKILL_ACQUISITION"
                    ? "border-[#231651] bg-[#F3EFFA] ring-2 ring-[#231651]/20 shadow-md"
                    : "border-border bg-card hover:border-[#613399]/40 hover:bg-[#F8FAFB]"
                }`}
              >
                <div className="space-y-2.5 sm:space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl sm:rounded-2xl bg-[#231651] text-[#D6FFF6]">
                      <BookOpen className="h-5 w-5" />
                    </span>
                    <Badge variant="lavender" className="text-[11px] sm:text-xs">
                      100% Online
                    </Badge>
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#231651]">
                    Skill Acquisition Programme
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    For secondary school students (13–18), undergraduates, and professionals who want to learn a targeted practical digital skill (Frontend, Backend, AI Automation, Graphic Design, Video Editing).
                  </p>
                </div>
                <div className="mt-4 sm:mt-6 pt-3 border-t border-border/70 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#613399]">
                  <span>2–8 Weeks Modular</span>
                  <span className="flex items-center gap-1 font-bold text-[#0A5C4A] group-hover:translate-x-1 transition-transform">
                    Select Course
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </div>

            {/* Navigation Buttons for Step 1 with clear responsive margin */}
            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 pt-4 sm:pt-5 border-t border-border/70">
              <Button
                variant="outline"
                asChild
                className="w-full sm:w-auto h-11 sm:h-10 justify-center gap-2 text-xs sm:text-sm font-semibold"
              >
                <Link href="/">
                  <ArrowLeft className="h-4 w-4" />
                  Back to Homepage
                </Link>
              </Button>
              <Button
                variant="cta"
                onClick={() => setCurrentStep(2)}
                className="w-full sm:w-auto h-11 sm:h-10 justify-center gap-2 text-xs sm:text-sm font-bold shadow-sm"
              >
                Next: Choose Track / Course
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 2: COURSE OR PATHWAY SELECTION (VISIBLE ONLY WHEN currentStep === 2) */}
      {/* ========================================================================= */}
      {currentStep === 2 && (
        <div className="animate-in fade-in-50 duration-200">
          <div className="rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-6 md:p-8 shadow-md space-y-5 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 border-b border-border/70 pb-3.5 sm:pb-4">
              <div>
                <span className="font-mono text-xs font-bold text-[#613399]">STEP 2 OF 4</span>
                <h2 className="font-display text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-[#231651]">
                  Choose Your {selectedProgrammeCode === "CAREER_READINESS" ? "Career Track" : "Skill Course"}
                </h2>
                <div className="flex flex-wrap items-center gap-1.5 mt-1 text-xs text-muted-foreground">
                  <span>Selected Category:</span>
                  <Badge variant="lavender" className="text-[10px] sm:text-[11px] py-0 px-2 font-bold">
                    {selectedProgrammeCode === "CAREER_READINESS" ? "Career Readiness" : "Skill Acquisition"}
                  </Badge>
                </div>
              </div>
              <Badge variant="mint" className="w-fit text-[11px] sm:text-xs">
                Click Card to Select
              </Badge>
            </div>

            {selectedProgrammeCode === "CAREER_READINESS" ? (
              <div className="grid gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(activeProgramme?.pathways || []).map((pw: any) => (
                  <div
                    key={pw.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedPathwayId(pw.id)
                      setCurrentStep(3)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        setSelectedPathwayId(pw.id)
                        setCurrentStep(3)
                      }
                    }}
                    className={`flex flex-col justify-between rounded-xl sm:rounded-2xl border p-4 sm:p-5 transition-all cursor-pointer ${
                      selectedPathwayId === pw.id
                        ? "border-[#231651] bg-[#F3EFFA] ring-2 ring-[#231651]/20 shadow-md"
                        : "border-border bg-card hover:border-[#613399]/40 hover:bg-[#F8FAFB]"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="lavender" className="text-[10px]">
                          {pw.code}
                        </Badge>
                        <span className="text-[11px] font-semibold text-[#0A5C4A]">12–16 Wks</span>
                      </div>
                      <h4 className="font-display text-base font-bold text-[#231651]">{pw.name}</h4>
                      <p className="text-xs text-muted-foreground line-clamp-2">{pw.description}</p>
                    </div>
                    <div className="mt-3.5 pt-2.5 border-t border-border/70 flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#231651]">
                        ₦{(pw.pricing?.fullPaymentPriceNgn || 150000).toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setCurriculumModalItem(pw)
                        }}
                        className="inline-flex items-center gap-1 py-1 px-2.5 rounded-lg bg-[#613399]/10 font-semibold text-[#613399] hover:bg-[#613399]/20 transition-colors text-xs"
                      >
                        <FileText className="h-3 w-3" />
                        <span>Syllabus</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(courses || []).map((c: any) => (
                  <div
                    key={c.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedCourseId(c.id)
                      setCurrentStep(3)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        setSelectedCourseId(c.id)
                        setCurrentStep(3)
                      }
                    }}
                    className={`flex flex-col justify-between rounded-xl sm:rounded-2xl border p-4 sm:p-5 transition-all cursor-pointer ${
                      selectedCourseId === c.id
                        ? "border-[#231651] bg-[#F3EFFA] ring-2 ring-[#231651]/20 shadow-md"
                        : "border-border bg-card hover:border-[#613399]/40 hover:bg-[#F8FAFB]"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#613399]">{c.code || "SKILL"}</span>
                        <Badge variant="lavender" className="text-[10px]">
                          {c.level}
                        </Badge>
                      </div>
                      <h4 className="font-display text-base font-bold text-[#231651]">{c.title}</h4>
                      <p className="text-xs text-muted-foreground line-clamp-2">{c.description}</p>
                    </div>
                    <div className="mt-3.5 pt-2.5 border-t border-border/70 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-bold text-[#231651]">
                          ₦{(c.pricing?.fullPaymentPriceNgn || 50000).toLocaleString()}
                        </span>
                        <span className="text-[10px] text-muted-foreground ml-1 line-through">
                          ₦{(c.pricing?.standardPriceNgn || 80000).toLocaleString()}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setCurriculumModalItem(c)
                        }}
                        className="inline-flex items-center gap-1 py-1 px-2.5 rounded-lg bg-[#613399]/10 font-semibold text-[#613399] hover:bg-[#613399]/20 transition-colors text-xs"
                      >
                        <FileText className="h-3 w-3" />
                        <span>Modules</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Navigation Buttons for Step 2 with clear responsive margin */}
            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 pt-4 sm:pt-5 border-t border-border/70">
              <Button
                variant="outline"
                onClick={() => setCurrentStep(1)}
                className="w-full sm:w-auto h-11 sm:h-10 justify-center gap-2 text-xs sm:text-sm font-semibold"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Category
              </Button>
              <Button
                variant="cta"
                onClick={() => setCurrentStep(3)}
                disabled={!currentItem}
                className="w-full sm:w-auto h-11 sm:h-10 justify-center gap-2 text-xs sm:text-sm font-bold shadow-sm"
              >
                Next: Delivery Mode
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 3: DELIVERY MODE SELECTION (VISIBLE ONLY WHEN currentStep === 3)    */}
      {/* ========================================================================= */}
      {currentStep === 3 && (
        <div className="animate-in fade-in-50 duration-200">
          <div className="rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-6 md:p-8 shadow-md space-y-5 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 border-b border-border/70 pb-3.5 sm:pb-4">
              <div>
                <span className="font-mono text-xs font-bold text-[#613399]">STEP 3 OF 4</span>
                <h2 className="font-display text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-[#231651]">
                  Select Learning Delivery Mode
                </h2>
                <div className="flex flex-wrap items-center gap-1.5 mt-1 text-xs text-muted-foreground">
                  <span>Selected:</span>
                  <strong className="text-[#231651]">{currentItem?.name || currentItem?.title}</strong>
                </div>
              </div>
              <Badge variant="lavender" className="w-fit text-[11px] sm:text-xs">
                Select Delivery Mode
              </Badge>
            </div>

            <div className="grid gap-3.5 sm:gap-4 sm:grid-cols-2">
              {/* Online Delivery Option */}
              <div
                role="button"
                tabIndex={allowedModes.includes("online") ? 0 : -1}
                onClick={() => {
                  if (allowedModes.includes("online")) {
                    setSelectedDeliveryMode("online")
                    setCurrentStep(4)
                  }
                }}
                onKeyDown={(e) => {
                  if ((e.key === "Enter" || e.key === " ") && allowedModes.includes("online")) {
                    setSelectedDeliveryMode("online")
                    setCurrentStep(4)
                  }
                }}
                className={`flex items-start gap-3.5 sm:gap-4 rounded-xl sm:rounded-2xl border p-4 sm:p-5 text-left transition-all ${
                  !allowedModes.includes("online")
                    ? "opacity-50 cursor-not-allowed bg-muted"
                    : selectedDeliveryMode === "online"
                    ? "border-[#231651] bg-[#F3EFFA] ring-2 ring-[#231651]/20 shadow-md cursor-pointer"
                    : "border-border bg-card hover:border-[#613399]/40 cursor-pointer hover:bg-[#F8FAFB]"
                }`}
              >
                <span className="inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-[#231651] text-[#D6FFF6]">
                  <Laptop className="h-5 w-5" />
                </span>
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="font-display text-sm font-bold text-[#231651]">100% Live Virtual Online</span>
                    {allowedModes.includes("online") ? (
                      <Badge variant="mint" className="text-[10px] py-0 px-1.5">Available</Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px] py-0 px-1.5">Not Offered</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Structured video modules, weekly live interactive virtual sessions, and in-app mentor code reviews accessible from anywhere.
                  </p>
                </div>
              </div>

              {/* Hybrid Delivery Option */}
              <div
                role="button"
                tabIndex={allowedModes.includes("hybrid") ? 0 : -1}
                onClick={() => {
                  if (allowedModes.includes("hybrid")) {
                    setSelectedDeliveryMode("hybrid")
                    setCurrentStep(4)
                  }
                }}
                onKeyDown={(e) => {
                  if ((e.key === "Enter" || e.key === " ") && allowedModes.includes("hybrid")) {
                    setSelectedDeliveryMode("hybrid")
                    setCurrentStep(4)
                  }
                }}
                className={`flex items-start gap-3.5 sm:gap-4 rounded-xl sm:rounded-2xl border p-4 sm:p-5 text-left transition-all ${
                  !allowedModes.includes("hybrid")
                    ? "opacity-50 cursor-not-allowed bg-muted"
                    : selectedDeliveryMode === "hybrid"
                    ? "border-[#231651] bg-[#F3EFFA] ring-2 ring-[#231651]/20 shadow-md cursor-pointer"
                    : "border-border bg-card hover:border-[#613399]/40 cursor-pointer hover:bg-[#F8FAFB]"
                }`}
              >
                <span className="inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-[#231651] text-[#D6FFF6]">
                  <Building2 className="h-5 w-5" />
                </span>
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="font-display text-sm font-bold text-[#231651]">Enugu Hybrid &amp; In-Person</span>
                    {allowedModes.includes("hybrid") ? (
                      <Badge variant="mint" className="text-[10px] py-0 px-1.5">Available</Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px] py-0 px-1.5">Not Offered</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Includes physical coding lab access at 14 Garden Avenue, GRA, Enugu, with solar + generator power guarantee, fibre Wi-Fi, and live peer workshops.
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation Buttons for Step 3 with clear responsive margin */}
            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 pt-4 sm:pt-5 border-t border-border/70">
              <Button
                variant="outline"
                onClick={() => setCurrentStep(2)}
                className="w-full sm:w-auto h-11 sm:h-10 justify-center gap-2 text-xs sm:text-sm font-semibold"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Courses
              </Button>
              <Button
                variant="cta"
                onClick={() => setCurrentStep(4)}
                className="w-full sm:w-auto h-11 sm:h-10 justify-center gap-2 text-xs sm:text-sm font-bold shadow-sm"
              >
                Next: Tuition &amp; Review
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 4: TUITION, SCHOLARSHIP & SUBMIT (VISIBLE ONLY WHEN currentStep === 4) */}
      {/* ========================================================================= */}
      {currentStep === 4 && (
        <div className="animate-in fade-in-50 duration-200 space-y-5 sm:space-y-6">
          <div className="rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-6 md:p-8 shadow-md space-y-5 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 border-b border-border/70 pb-3.5 sm:pb-4">
              <div>
                <span className="font-mono text-xs font-bold text-[#613399]">STEP 4 OF 4</span>
                <h2 className="font-display text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-[#231651]">
                  Choose Tuition or Scholarship Option
                </h2>
                <div className="flex flex-wrap items-center gap-1.5 mt-1 text-xs text-muted-foreground">
                  <span>Track:</span>
                  <strong className="text-[#231651]">{currentItem?.name || currentItem?.title}</strong>
                  <span>&bull;</span>
                  <span>Mode:</span>
                  <strong className="text-[#231651]">{selectedDeliveryMode === "hybrid" ? "Enugu Hybrid" : "100% Online"}</strong>
                </div>
              </div>
              <Badge variant="mint" className="w-fit text-[11px] sm:text-xs">
                Final Step &bull; Review &amp; Apply
              </Badge>
            </div>

            <div className="grid gap-3.5 sm:gap-4 md:grid-cols-3">
              {/* Option 1: Full Payment */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setPaymentOption("full_payment")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setPaymentOption("full_payment")
                }}
                className={`flex flex-col justify-between rounded-2xl sm:rounded-3xl border p-4 sm:p-6 transition-all cursor-pointer ${
                  paymentOption === "full_payment"
                    ? "border-[#231651] bg-[#F3EFFA] ring-2 ring-[#231651]/20 shadow-md"
                    : "border-border bg-card hover:border-[#613399]/40 hover:bg-[#F8FAFB]"
                }`}
              >
                <div className="space-y-2.5 sm:space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#0A5C4A] text-white">
                      <Percent className="h-4 w-4" />
                    </span>
                    <Badge variant="mint" className="text-[11px] sm:text-xs font-bold">
                      Save {savingsPct}% Promo
                    </Badge>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#231651]">Full Payment (Discounted)</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Pay in full upfront to unlock the maximum promotional discount and instant cohort confirmation.
                  </p>
                  <div className="pt-1.5 sm:pt-2">
                    <span className="text-[11px] sm:text-xs text-muted-foreground line-through block">
                      Reference: ₦{standardPrice.toLocaleString()}
                    </span>
                    <span className="font-display text-xl sm:text-2xl font-extrabold text-[#231651]">
                      ₦{fullPrice.toLocaleString()}
                    </span>
                    <span className="text-xs font-bold text-[#0A5C4A] block mt-0.5">
                      Save ₦{savings.toLocaleString()} ({savingsPct}%)
                    </span>
                  </div>
                </div>
                <div className="mt-3.5 pt-2.5 border-t border-border/70 text-[11px] text-muted-foreground">
                  Instant admission clearance upon verified transaction.
                </div>
              </div>

              {/* Option 2: 50% Part Payment */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setPaymentOption("instalment")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setPaymentOption("instalment")
                }}
                className={`flex flex-col justify-between rounded-2xl sm:rounded-3xl border p-4 sm:p-6 transition-all cursor-pointer ${
                  paymentOption === "instalment"
                    ? "border-[#231651] bg-[#F3EFFA] ring-2 ring-[#231651]/20 shadow-md"
                    : "border-border bg-card hover:border-[#613399]/40 hover:bg-[#F8FAFB]"
                }`}
              >
                <div className="space-y-2.5 sm:space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#613399] text-white">
                      <CreditCard className="h-4 w-4" />
                    </span>
                    <Badge variant="lavender" className="text-[11px] sm:text-xs font-bold">
                      50% Deposit
                    </Badge>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#231651]">Part Payment / Instalment</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Start with a 50% initial deposit today, with the remaining 50% balance payable within 30 days.
                  </p>
                  <div className="pt-1.5 sm:pt-2">
                    <span className="text-[11px] sm:text-xs text-muted-foreground block">Deposit Due Today:</span>
                    <span className="font-display text-xl sm:text-2xl font-extrabold text-[#613399]">
                      ₦{depositAmount.toLocaleString()}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground block mt-0.5">
                      Balance: ₦{remainingBalance.toLocaleString()} (in 30 days)
                    </span>
                  </div>
                </div>
                <div className="mt-3.5 pt-2.5 border-t border-border/70 text-[11px] text-muted-foreground">
                  Total Instalment: ₦{instalmentTotal.toLocaleString()}
                </div>
              </div>

              {/* Option 3: Scholarship Application */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setPaymentOption("scholarship")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setPaymentOption("scholarship")
                }}
                className={`flex flex-col justify-between rounded-2xl sm:rounded-3xl border p-4 sm:p-6 transition-all cursor-pointer ${
                  paymentOption === "scholarship"
                    ? "border-[#231651] bg-[#F3EFFA] ring-2 ring-[#231651]/20 shadow-md"
                    : "border-border bg-card hover:border-[#613399]/40 hover:bg-[#F8FAFB]"
                }`}
              >
                <div className="space-y-2.5 sm:space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#231651] text-[#D6FFF6]">
                      <Gift className="h-4 w-4" />
                    </span>
                    <Badge variant="outline" className="text-[11px] sm:text-xs font-bold">
                      Merit &amp; Need-Based
                    </Badge>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#231651]">Scholarship Application</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Apply for scholarship coverage. Once approved by our committee, pay only the ₦20,500 application fee.
                  </p>
                  <div className="pt-1.5 sm:pt-2">
                    <span className="text-[11px] sm:text-xs text-muted-foreground block">Application Fee (If Approved):</span>
                    <span className="font-display text-xl sm:text-2xl font-extrabold text-[#231651]">
                      ₦20,500
                    </span>
                    <span className="text-xs font-medium text-[#0A5C4A] block mt-0.5">
                      100% Tuition Waived
                    </span>
                  </div>
                </div>
                <div className="mt-3.5 pt-2.5 border-t border-border/70 text-[11px] text-muted-foreground">
                  Subject to administrative review and slots.
                </div>
              </div>
            </div>

            {/* Dedicated Scholarship Form (revealed when Scholarship is selected) */}
            {paymentOption === "scholarship" && (
              <Card className="rounded-2xl sm:rounded-3xl border border-[#613399]/30 bg-[#F3EFFA]/70 p-4 sm:p-6 shadow-sm space-y-4">
                <CardHeader className="p-0">
                  <CardTitle className="text-base sm:text-lg font-bold text-[#231651]">
                    Scholarship Application Form
                  </CardTitle>
                  <CardDescription className="text-xs text-muted-foreground">
                    Your disclosures remain strictly confidential and will only be reviewed by the SkillUp Admissions Committee.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-0 space-y-3.5 sm:space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="scholarship-reason" className="text-xs font-semibold">Reason for Requesting Scholarship Support *</Label>
                    <Textarea
                      id="scholarship-reason"
                      rows={3}
                      placeholder="Explain why you are seeking scholarship assistance for this cohort..."
                      value={scholarshipReason}
                      onChange={(e) => setScholarshipReason(e.target.value)}
                      required
                      className="text-xs sm:text-sm bg-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="why-skillup" className="text-xs font-semibold">Why Should SkillUp Digitech Academy Award You This Scholarship? *</Label>
                    <Textarea
                      id="why-skillup"
                      rows={3}
                      placeholder="Tell us about your drive, dedication, and how you will use this training to build real tech solutions..."
                      value={whySkillup}
                      onChange={(e) => setWhySkillup(e.target.value)}
                      required
                      className="text-xs sm:text-sm bg-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="financial-circumstances" className="text-xs font-semibold">Financial or Personal Circumstances *</Label>
                    <Textarea
                      id="financial-circumstances"
                      rows={3}
                      placeholder="Describe your current financial situation, employment status, or student status..."
                      value={financialCircumstances}
                      onChange={(e) => setFinancialCircumstances(e.target.value)}
                      required
                      className="text-xs sm:text-sm bg-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="supporting-info" className="text-xs font-semibold">Additional Supporting Information (Optional)</Label>
                    <Input
                      id="supporting-info"
                      placeholder="Links to portfolio, GitHub, LinkedIn, or reference notes..."
                      value={supportingInfo}
                      onChange={(e) => setSupportingInfo(e.target.value)}
                      className="text-xs sm:text-sm bg-white"
                    />
                  </div>

                  <div className="rounded-xl border border-border bg-card p-3 text-xs text-muted-foreground leading-relaxed">
                    <ShieldCheck className="h-4 w-4 text-[#0A5C4A] inline mr-1.5 shrink-0" />
                    <strong>Notice:</strong> If approved, you will be notified via Brevo email to complete the <strong>₦20,500 scholarship application fee</strong>. No tuition is charged today.
                  </div>
                </CardContent>
              </Card>
            )}

            {/* APPLICATION SUMMARY */}
            <div className="rounded-xl sm:rounded-2xl border border-border bg-[#F8FAFB] p-4 sm:p-6 space-y-4">
              <div className="flex flex-col justify-between gap-3 sm:gap-4 border-b border-border/70 pb-3.5 sm:pb-4 sm:flex-row sm:items-center">
                <div>
                  <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    Selected Track / Course
                  </span>
                  <h3 className="font-display text-base sm:text-lg md:text-xl font-bold text-[#231651]">
                    {currentItem?.name || currentItem?.title || "Selected Track"}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Category: {selectedProgrammeCode === "CAREER_READINESS" ? "Career Readiness" : "Skill Acquisition"} &bull; Delivery: {selectedDeliveryMode === "hybrid" ? "Enugu Hybrid & Online" : "100% Online"}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <span className="text-xs font-medium text-muted-foreground block">Tuition Payable Today</span>
                  <span className="font-display text-xl sm:text-2xl md:text-3xl font-extrabold text-[#231651]">
                    {paymentOption === "scholarship"
                      ? "₦0 (Fee upon approval)"
                      : paymentOption === "full_payment"
                      ? `₦${fullPrice.toLocaleString()}`
                      : `₦${depositAmount.toLocaleString()}`}
                  </span>
                  {paymentOption === "full_payment" && savings > 0 && (
                    <span className="text-xs font-bold text-[#0A5C4A] block mt-0.5">
                      Includes ₦{savings.toLocaleString()} promotional discount
                    </span>
                  )}
                  {paymentOption === "instalment" && (
                    <span className="text-xs font-bold text-[#613399] block mt-0.5">
                      50% initial deposit (Remainder: ₦{remainingBalance.toLocaleString()})
                    </span>
                  )}
                </div>
              </div>

              <div className="text-xs text-muted-foreground leading-relaxed">
                By submitting this application, your official admission request will be recorded. You will receive an application acknowledgement email via Brevo with your unique reference code.
              </div>
            </div>

            {/* Navigation & Submit CTA for Step 4 with clear responsive margin */}
            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 pt-4 sm:pt-5 border-t border-border/70">
              <Button
                variant="outline"
                onClick={() => setCurrentStep(3)}
                className="w-full sm:w-auto h-11 sm:h-10 justify-center gap-2 text-xs sm:text-sm font-semibold"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Delivery Mode
              </Button>
              <Button
                size="lg"
                variant="cta"
                onClick={handleApply}
                disabled={submitting}
                className="w-full sm:w-auto h-12 px-6 sm:px-8 font-bold text-xs sm:text-sm justify-center shadow-md"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Processing Application...
                  </>
                ) : paymentOption === "scholarship" ? (
                  <>
                    Submit Scholarship Application
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                ) : paymentOption === "full_payment" ? (
                  <>
                    Pay ₦{fullPrice.toLocaleString()} &amp; Secure Admission
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                ) : (
                  <>
                    Pay ₦{depositAmount.toLocaleString()} Deposit (50%)
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* CURRICULUM INSPECTION MODAL */}
      <Dialog open={Boolean(curriculumModalItem)} onOpenChange={(open) => !open && setCurriculumModalItem(null)}>
        <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 w-[95vw] sm:w-full">
          <DialogHeader className="text-left">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="mint" className="text-xs">Syllabus Overview</Badge>
              <span className="font-mono text-xs text-muted-foreground">{curriculumModalItem?.code}</span>
            </div>
            <DialogTitle className="font-display text-xl sm:text-2xl font-extrabold text-[#231651] mt-1">
              {curriculumModalItem?.name || curriculumModalItem?.title}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
              {curriculumModalItem?.description}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 my-3 sm:my-4">
            {curriculumModalItem?.targetOutcomes && (
              <div className="rounded-xl sm:rounded-2xl border border-border bg-[#F8FAFB] p-3.5 sm:p-4 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#231651] block">
                  Career Outcomes &amp; Skills
                </span>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {curriculumModalItem.targetOutcomes.map((o: string) => (
                    <Badge key={o} variant="lavender" className="text-[11px] sm:text-xs">
                      {o}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {curriculumModalItem?.modules && (
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#231651] block">
                  Modules &amp; Lessons ({curriculumModalItem.modules.length} Modules)
                </span>
                <Accordion type="single" collapsible className="w-full space-y-2">
                  {curriculumModalItem.modules.map((m: any, idx: number) => (
                    <AccordionItem key={m.id || idx} value={`m-${idx}`} className="border rounded-xl px-3 sm:px-4 bg-card">
                      <AccordionTrigger className="text-xs font-bold text-[#231651] hover:no-underline py-3">
                        Module 0{idx + 1}: {m.title}
                      </AccordionTrigger>
                      <AccordionContent className="text-xs text-muted-foreground space-y-2 pt-1 pb-3">
                        {(m.lessons || []).map((l: any, lIdx: number) => (
                          <div key={l.id || lIdx} className="rounded-lg border border-border/40 bg-muted/20 p-2.5 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[#231651]">{lIdx + 1}. {l.title}</span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {l.duration && <span className="text-[10px] text-muted-foreground">{l.duration}m</span>}
                                <Badge variant="outline" className="text-[10px] capitalize">{l.type}</Badge>
                              </div>
                            </div>
                            {l.content?.summary && (
                              <p className="text-[11px] text-muted-foreground leading-relaxed">{l.content.summary}</p>
                            )}
                            {l.content?.deliverable && (
                              <div className="text-[11px] font-medium text-[#0A5C4A] bg-[#D6FFF6]/40 px-2 py-0.5 rounded inline-block mt-1">
                                <strong>Deliverable:</strong> {l.content.deliverable}
                              </div>
                            )}
                          </div>
                        ))}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            )}

            {curriculumModalItem?.courses && (
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#231651] block">
                  Included Specialization Courses
                </span>
                <div className="space-y-1.5">
                  {curriculumModalItem.courses.map((pc: any, idx: number) => (
                    <div key={pc.id || idx} className="flex items-center justify-between gap-2 rounded-xl border p-2.5 text-xs bg-[#F8FAFB]">
                      <span className="font-semibold text-[#231651]">{idx + 1}. {pc.course?.title || pc.courseTitle}</span>
                      <Badge variant={pc.courseRole === "foundation" ? "mint" : "outline"} className="text-[10px]">
                        {pc.courseRole}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setCurriculumModalItem(null)} className="w-full sm:w-auto h-10">
              Close Syllabus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* APPLICATION ACKNOWLEDGEMENT MODAL */}
      <Dialog open={Boolean(acknowledgedApp)} onOpenChange={(open) => !open && setAcknowledgedApp(null)}>
        <DialogContent className="max-w-lg rounded-2xl sm:rounded-3xl p-5 sm:p-8 w-[95vw] sm:w-full">
          <DialogHeader className="text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#D6FFF6] text-[#0A5C4A]">
              <CheckCircle2 className="h-7 w-7 sm:h-8 sm:w-8" />
            </div>
            <DialogTitle className="font-display text-xl sm:text-2xl font-extrabold text-[#231651]">
              Application Received!
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
              Your application has been received and logged into our admissions database.
            </DialogDescription>
          </DialogHeader>

          <div className="my-3 sm:my-4 space-y-2.5 sm:space-y-3 rounded-xl sm:rounded-2xl border border-border bg-[#F8FAFB] p-3.5 sm:p-4 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Application Ref:</span>
              <span className="font-mono font-bold text-[#231651] truncate">{acknowledgedApp?.reference}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Status:</span>
              <span className="font-bold text-[#0A5C4A]">{acknowledgedApp?.status}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Tuition / Option:</span>
              <span className="font-semibold text-[#231651] text-right">{acknowledgedApp?.paymentOption}</span>
            </div>
            <div className="border-t border-border/70 pt-2 text-[11px] text-muted-foreground leading-relaxed">
              <strong>Next Steps:</strong> {acknowledgedApp?.nextSteps}
            </div>
          </div>

          <WhatsAppCommunityCard
            compact
            description="Join our WhatsApp community and follow for updates while your request is being reviewed, or chat with support if you need help."
          />

          <DialogFooter className="sm:justify-center pt-2">
            <Button variant="cta" onClick={() => router.push("/")} className="w-full h-11 font-bold">
              Return to Homepage
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function AdmissionsProgrammesPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#150C33] flex items-center justify-center p-6 text-white">
          <MotifLoadingState label="Loading admissions portal..." />
        </div>
      }
    >
      <AdmissionsProgrammesContent />
    </React.Suspense>
  )
}
