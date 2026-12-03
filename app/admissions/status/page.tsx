"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ShieldAlert,
  Clock,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  ArrowRight,
  BookOpen,
  Sparkles,
  HelpCircle,
  LogOut,
  RefreshCw,
  Award,
  Layers,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MotifLoadingState } from "@/components/brand/motifs"
import { WhatsAppCommunityCard } from "@/components/skillup/whatsapp-community-card"
import { clientLogout } from "@/lib/client-logout"
import { useAuthStore } from "@/lib/store"
import { formatNgn } from "@/lib/utils/format"

interface AdmissionStatusData {
  isAdmitted: boolean
  admissionReason?: string
  status:
    | "no_application"
    | "payment_pending"
    | "partially_paid"
    | "scholarship_pending"
    | "scholarship_approved"
    | "admitted"
    | "rejected"
    | "cancelled"
  application?: {
    id: string
    applicationReference: string
    deliveryMode: string
    paymentOption: string
    referencePriceNgn: number
    payableAmountNgn: number
    depositAmountNgn: number
    amountPaidNgn: number
    outstandingBalanceNgn: number
    status: string
    createdAt: string
  }
  scholarship?: {
    id: string
    status: string
    applicationFeeNgn: number
    reason: string
    financialCircumstances: string
    reviewNotes?: string
  }
  courseOrPathwayDetails?: {
    type: "course" | "pathway"
    data: {
      id: string
      name?: string
      title?: string
      code?: string
      description?: string
    }
  }
  user?: {
    name: string
    email: string
  }
}

export default function AdmissionStatusPage() {
  const router = useRouter()
  const { user, clearAuth } = useAuthStore()
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<AdmissionStatusData | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchStatus = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/admissions/status", { credentials: "include" })
      if (res.status === 401) {
        router.push("/login?redirect=/admissions/status")
        return
      }
      if (!res.ok) {
        throw new Error("Unable to load admission status.")
      }
      const json = await res.json()
      setData(json)
    } catch (err: any) {
      setError(err.message || "Failed to check admission status")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStatus()
  }, [])

  const handleLogout = async () => {
    await clientLogout()
    clearAuth()
    router.push("/login")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#150C33] flex items-center justify-center p-6 text-white">
        <MotifLoadingState label="Checking admission status..." />
      </div>
    )
  }

  const selectedTitle =
    data?.courseOrPathwayDetails?.data?.title ||
    data?.courseOrPathwayDetails?.data?.name ||
    "Selected Programme"

  return (
    <div className="min-h-screen bg-[#0E0720] text-white flex flex-col justify-between">
      {/* Top Navigation */}
      <header className="border-b border-white/10 bg-[#150C33]/80 backdrop-blur-md px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#613399] to-[#D6FFF6]/80 flex items-center justify-center font-black text-xl text-[#150C33] shadow-lg">
              S
            </div>
            <div>
              <span className="font-bold tracking-tight text-white block text-sm">
                SkillUp Digitech Academy
              </span>
              <span className="text-xs text-white/60">Admissions Portal</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs text-white/70 hidden sm:inline">
              Signed in as <strong className="text-white">{data?.user?.email || user?.email}</strong>
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-white/70 hover:text-white hover:bg-white/10 text-xs gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-3xl mx-auto w-full px-6 py-12 flex-1 flex flex-col justify-center">
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-200 text-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchStatus}
              className="border-rose-400/30 text-rose-300 hover:bg-rose-500/20 text-xs"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1" /> Retry
            </Button>
          </div>
        )}

        {/* 1. NO APPLICATION */}
        {data?.status === "no_application" && (
          <div className="bg-[#1C1242] border border-white/10 rounded-2xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#613399]/20 rounded-full blur-3xl pointer-events-none" />
            <div className="w-14 h-14 rounded-2xl bg-[#D6FFF6]/10 border border-[#D6FFF6]/30 flex items-center justify-center text-[#D6FFF6] mb-6">
              <BookOpen className="w-7 h-7" />
            </div>

            <Badge className="bg-[#613399]/50 text-white border-white/20 mb-3 px-3 py-1">
              Step 1 of 2: Programme Selection
            </Badge>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
              Welcome to SkillUp Digitech Academy!
            </h1>
            <p className="text-white/70 leading-relaxed mb-8">
              Your account is verified. To gain access to the student learning dashboard and courses,
              please select your learning programme—choose between individual digital skills or comprehensive
              career readiness tracks.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                asChild
                className="bg-[#D6FFF6] hover:bg-[#bcf9eb] text-[#150C33] font-bold h-12 px-6 rounded-xl shadow-lg gap-2"
              >
                <Link href="/admissions/programmes">
                  Select Programme & Pathway <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </div>
          </div>
        )}

        {/* 2. PAYMENT PENDING */}
        {data?.status === "payment_pending" && data.application && (
          <div className="bg-[#1C1242] border border-amber-500/20 rounded-2xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-6">
              <Clock className="w-7 h-7" />
            </div>

            <div className="flex items-center gap-2 mb-3">
              <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30 px-3 py-1">
                Awaiting Tuition Payment
              </Badge>
              <span className="text-xs text-white/50 font-mono">
                Ref: {data.application.applicationReference}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
              Complete Your Enrolment Payment
            </h1>
            <p className="text-white/70 leading-relaxed mb-6">
              You selected <strong className="text-white">{selectedTitle}</strong> (
              <span className="capitalize">{data.application.deliveryMode}</span> mode). Your admission
              and learning workspace will be activated automatically once payment is received.
            </p>

            {/* Payment Summary Box */}
            <div className="bg-white/5 rounded-xl border border-white/10 p-5 mb-8 space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/60">Selected Option:</span>
                <span className="font-semibold text-white capitalize">
                  {data.application.paymentOption === "instalment"
                    ? "50% Instalment Plan"
                    : "Full Payment (Discounted)"}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/60">Amount Payable Now:</span>
                <span className="text-xl font-black text-[#D6FFF6]">
                  {formatNgn(
                    data.application.paymentOption === "instalment"
                      ? data.application.depositAmountNgn
                      : data.application.payableAmountNgn
                  )}
                </span>
              </div>
              {data.application.paymentOption === "instalment" && (
                <div className="flex justify-between items-center text-xs text-white/50 pt-2 border-t border-white/10">
                  <span>Balance due in 30 days:</span>
                  <span>{formatNgn(data.application.outstandingBalanceNgn)}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                asChild
                className="bg-[#D6FFF6] hover:bg-[#bcf9eb] text-[#150C33] font-bold h-12 px-6 rounded-xl shadow-lg gap-2"
              >
                <Link href="/admissions/programmes">
                  <CreditCard className="w-4 h-4" /> Pay via Paystack Now
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10 h-12 px-6 rounded-xl"
              >
                <Link href="/admissions/programmes">Change Selection</Link>
              </Button>
            </div>
          </div>
        )}

        {/* 3. SCHOLARSHIP PENDING */}
        {data?.status === "scholarship_pending" && data.application && (
          <div className="bg-[#1C1242] border border-cyan-500/20 rounded-2xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-300 mb-6">
              <Sparkles className="w-7 h-7" />
            </div>

            <div className="flex items-center gap-2 mb-3">
              <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30 px-3 py-1">
                Scholarship Application Under Review
              </Badge>
              <span className="text-xs text-white/50 font-mono">
                Ref: {data.application.applicationReference}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
              Application Received & Under Review
            </h1>
            <p className="text-white/70 leading-relaxed mb-6">
              Thank you for applying for a SkillUp Academy scholarship for{" "}
              <strong className="text-white">{selectedTitle}</strong>. Our admissions committee is
              evaluating your application based on motivation, merit, and background.
            </p>

            <div className="bg-white/5 rounded-xl border border-white/10 p-5 mb-8 space-y-3">
              <div className="text-xs font-semibold text-white/40 uppercase tracking-wider">
                What happens next?
              </div>
              <ul className="space-y-2 text-sm text-white/80">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                  <span>
                    Admissions Committee review takes <strong>2 to 3 business days</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                  <span>
                    Once approved, you will receive an official decision email with instructions to pay the
                    subsidised <strong>₦20,500</strong> processing & seat-commitment fee.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                  <span>
                    Upon payment, your student learning dashboard will immediately be unlocked with full
                    curriculum access.
                  </span>
                </li>
              </ul>
            </div>

            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                onClick={fetchStatus}
                className="border-white/20 text-white hover:bg-white/10 h-11 rounded-xl text-xs gap-2"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Refresh Status
              </Button>
            </div>
          </div>
        )}

        {/* 4. SCHOLARSHIP APPROVED (FEE PENDING) */}
        {data?.status === "scholarship_approved" && data.application && (
          <div className="bg-[#1C1242] border border-[#D6FFF6]/30 rounded-2xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#D6FFF6]/20 rounded-full blur-3xl pointer-events-none" />
            <div className="w-14 h-14 rounded-2xl bg-[#D6FFF6]/10 border border-[#D6FFF6]/40 flex items-center justify-center text-[#D6FFF6] mb-6">
              <Award className="w-7 h-7" />
            </div>

            <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 mb-3 px-3 py-1">
              🎉 Scholarship Approved!
            </Badge>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
              Congratulations! Your Scholarship is Approved
            </h1>
            <p className="text-white/70 leading-relaxed mb-6">
              The Admissions Committee has approved your scholarship for{" "}
              <strong className="text-white">{selectedTitle}</strong>. To activate your admission, secure
              your cohort placement, and access your student dashboard, please pay the subsidized{" "}
              <strong>₦20,500</strong> commitment fee.
            </p>

            <div className="bg-white/5 rounded-xl border border-white/10 p-5 mb-8 space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/60">Tuition Scholarship:</span>
                <span className="text-emerald-400 font-bold">100% Covered</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/60">Processing & Seat Fee:</span>
                <span className="text-xl font-black text-[#D6FFF6]">₦20,500</span>
              </div>
            </div>

            <Button
              asChild
              className="bg-[#D6FFF6] hover:bg-[#bcf9eb] text-[#150C33] font-bold h-12 px-8 rounded-xl shadow-lg gap-2"
            >
              <Link href={`/admissions/scholarship-fee?applicationId=${data.application.id}`}>
                Pay ₦20,500 Fee to Activate Admission <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        )}

        {/* 5. ADMITTED / PARTIALLY PAID (GOOD STANDING) */}
        {(data?.status === "admitted" || data?.status === "partially_paid") && (
          <div className="bg-[#1C1242] border border-emerald-500/30 rounded-2xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-6">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 mb-3 px-3 py-1">
              ✓ Admission Active
            </Badge>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
              Admission Confirmed! Welcome to SkillUp
            </h1>
            <p className="text-white/70 leading-relaxed mb-6">
              Your admission is confirmed and your learning workspace is ready. You have full access to
              your enrolled coursework, lab resources, and live sessions.
            </p>

            {data.status === "partially_paid" && data.application && (
              <div className="bg-white/5 rounded-xl border border-white/10 p-4 mb-6 text-sm text-white/70">
                <span className="text-white font-semibold">Note on Instalment:</span> You have completed
                your first deposit of {formatNgn(data.application.amountPaidNgn)}. Outstanding balance of{" "}
                {formatNgn(data.application.outstandingBalanceNgn)} is due within 30 days.
              </div>
            )}

            <Button
              asChild
              className="bg-[#D6FFF6] hover:bg-[#bcf9eb] text-[#150C33] font-bold h-12 px-8 rounded-xl shadow-lg gap-2"
            >
              <Link href="/dashboard">
                Launch Student Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        )}

        {/* 6. REJECTED / CANCELLED */}
        {(data?.status === "rejected" || data?.status === "cancelled") && (
          <div className="bg-[#1C1242] border border-rose-500/30 rounded-2xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-6">
              <AlertCircle className="w-7 h-7" />
            </div>

            <Badge className="bg-rose-500/20 text-rose-300 border-rose-500/30 mb-3 px-3 py-1">
              Application Not Approved
            </Badge>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
              Admission Update
            </h1>
            <p className="text-white/70 leading-relaxed mb-6">
              {data.status === "cancelled"
                ? "This application was cancelled."
                : "We regret to inform you that we could not approve this specific application at this time."}
            </p>

            <Button
              asChild
              className="bg-[#D6FFF6] hover:bg-[#bcf9eb] text-[#150C33] font-bold h-12 px-6 rounded-xl"
            >
              <Link href="/admissions/programmes">Browse Other Programmes</Link>
            </Button>
          </div>
        )}

        <WhatsAppCommunityCard
          tone="dark"
          compact
          className="mt-6"
          description="Join our WhatsApp community and follow the SkillUp-Digitech channel for updates while your admission or scholarship request is being reviewed, or chat with support if you need help."
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 py-6 text-center text-xs text-white/40">
        SkillUp Digitech Academy &copy; {new Date().getFullYear()} &middot; Admissions & Enrolment Services
      </footer>
    </div>
  )
}
