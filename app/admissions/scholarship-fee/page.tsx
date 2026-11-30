"use client"

import { useEffect, useState, Suspense } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Award,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  BookOpen,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MotifLoadingState } from "@/components/brand/motifs"
import { useAuthStore } from "@/lib/store"

function ScholarshipFeeContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const applicationId = searchParams.get("applicationId")
  const { user } = useAuthStore()

  const [loading, setLoading] = useState(true)
  const [initializing, setInitializing] = useState(false)
  const [admissionData, setAdmissionData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch("/api/admissions/status", { credentials: "include" })
        if (res.status === 401) {
          router.push(`/login?redirect=/admissions/scholarship-fee`)
          return
        }
        const data = await res.json()
        setAdmissionData(data)
      } catch (err: any) {
        setError("Failed to fetch scholarship status")
      } finally {
        setLoading(false)
      }
    }

    fetchStatus()
  }, [router])

  const handlePayFee = async () => {
    setInitializing(true)
    setError(null)
    try {
      const res = await fetch("/api/admissions/scholarship-fee/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId }),
        credentials: "include",
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Failed to initialize fee payment")
      }

      if (data.authorizationUrl) {
        window.location.href = data.authorizationUrl
      } else {
        throw new Error("No payment URL received from gateway.")
      }
    } catch (err: any) {
      setError(err.message || "Unable to proceed to payment")
      setInitializing(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#150C33] flex items-center justify-center p-6 text-white">
        <MotifLoadingState label="Loading scholarship details..." />
      </div>
    )
  }

  const selectedTitle =
    admissionData?.courseOrPathwayDetails?.data?.title ||
    admissionData?.courseOrPathwayDetails?.data?.name ||
    "Selected Programme"

  return (
    <div className="min-h-screen bg-[#0E0720] text-white flex flex-col justify-between">
      {/* Header */}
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
              <span className="text-xs text-white/60">Scholarship Admission Portal</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="max-w-2xl mx-auto w-full px-6 py-12 flex-1 flex flex-col justify-center">
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-200 text-sm flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="bg-[#1C1242] border border-[#D6FFF6]/30 rounded-2xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#D6FFF6]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="w-16 h-16 rounded-2xl bg-[#D6FFF6]/15 border border-[#D6FFF6]/40 flex items-center justify-center text-[#D6FFF6] mb-6 shadow-inner">
            <Award className="w-8 h-8" />
          </div>

          <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 mb-3 px-3 py-1">
            🎉 Scholarship Awarded
          </Badge>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
            Activate Your Scholarship Admission
          </h1>
          <p className="text-white/70 leading-relaxed mb-6">
            Congratulations! You have been granted a full tuition scholarship for{" "}
            <strong className="text-white">{selectedTitle}</strong>. To finalize your seat reservation,
            generate your student credential, and unlock your learning dashboard, please pay the subsidized
            commitment and learning material fee.
          </p>

          <div className="bg-white/5 rounded-xl border border-white/10 p-5 mb-8 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-white/60">Tuition Award:</span>
              <span className="text-emerald-400 font-bold">100% Scholarship</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-white/60">Processing &amp; Seat Commitment Fee:</span>
              <span className="text-2xl font-black text-[#D6FFF6]">₦20,500</span>
            </div>
            <div className="flex justify-between items-center text-xs text-white/50 pt-3 border-t border-white/10">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#D6FFF6]" />
                <span>Secured by Paystack &middot; Immediate Dashboard Activation</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              onClick={handlePayFee}
              disabled={initializing}
              className="bg-[#D6FFF6] hover:bg-[#bcf9eb] text-[#150C33] font-bold h-12 px-8 rounded-xl shadow-lg gap-2 text-sm"
            >
              <CreditCard className="w-4 h-4" />
              {initializing ? "Connecting to Paystack..." : "Pay ₦20,500 via Paystack Now"}
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10 h-12 px-6 rounded-xl text-sm"
            >
              <Link href="/admissions/status">View Admission Status</Link>
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 py-6 text-center text-xs text-white/40">
        SkillUp Digitech Academy &copy; {new Date().getFullYear()} &middot; Admissions &amp; Scholarship Committee
      </footer>
    </div>
  )
}

export default function ScholarshipFeePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#150C33] flex items-center justify-center p-6 text-white">
          <MotifLoadingState label="Loading scholarship fee portal..." />
        </div>
      }
    >
      <ScholarshipFeeContent />
    </Suspense>
  )
}
