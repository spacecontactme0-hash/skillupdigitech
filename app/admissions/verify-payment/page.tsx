"use client"

import { useEffect, useState, Suspense } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { CheckCircle2, AlertCircle, ArrowRight, RefreshCw, BookOpen, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MotifLoadingState } from "@/components/brand/motifs"
import { useAuthStore } from "@/lib/store"

function VerifyPaymentContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const reference = searchParams.get("reference") || searchParams.get("trxref")
  const applicationId = searchParams.get("applicationId")

  const [verifying, setVerifying] = useState(true)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resultData, setResultData] = useState<any>(null)

  useEffect(() => {
    if (!reference) {
      setVerifying(false)
      setError("No transaction reference was found in the URL. If you completed a payment, please check your email.")
      return
    }

    const verify = async () => {
      setVerifying(true)
      setError(null)
      try {
        const res = await fetch("/api/admissions/verify-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference, applicationId }),
          credentials: "include",
        })

        const data = await res.json()

        if (!res.ok) {
          throw new Error(data.error || "Payment verification failed.")
        }

        setResultData(data)
        setSuccess(true)
      } catch (err: any) {
        setError(err.message || "Unable to verify payment with gateway.")
      } finally {
        setVerifying(false)
      }
    }

    verify()
  }, [reference, applicationId])

  if (verifying) {
    return (
      <div className="min-h-screen bg-[#150C33] flex items-center justify-center p-6 text-white">
        <MotifLoadingState label="Verifying your Paystack transaction & activating admission..." />
      </div>
    )
  }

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
              <span className="text-xs text-white/60">Admission Payment Verification</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="max-w-2xl mx-auto w-full px-6 py-12 flex-1 flex flex-col justify-center">
        {success ? (
          <div className="bg-[#1C1242] border border-emerald-500/30 rounded-2xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mb-6 shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 mb-3 px-3 py-1">
              ✓ Payment Verified &amp; Admission Confirmed
            </Badge>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
              Congratulations! Your Admission is Active
            </h1>
            <p className="text-white/70 leading-relaxed mb-6">
              Your payment has cleared and your seat at SkillUp Digitech Academy is officially confirmed.
              Your student workspace is activated with all coursework, curriculum resources, and complimentary
              foundational courses.
            </p>

            <div className="bg-white/5 rounded-xl border border-white/10 p-5 mb-8 space-y-2 text-sm">
              <div className="flex justify-between items-center text-white/70">
                <span>Transaction Reference:</span>
                <span className="font-mono text-white text-xs">{reference}</span>
              </div>
              <div className="flex justify-between items-center text-white/70">
                <span>Admission Status:</span>
                <span className="text-emerald-400 font-bold uppercase text-xs">
                  {resultData?.status === "partially_paid" ? "Active (Instalment Plan)" : "Full Admission"}
                </span>
              </div>
              <div className="flex justify-between items-center text-white/70">
                <span>Confirmation Email:</span>
                <span className="text-white text-xs">Sent with Single-Use Magic Link</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                asChild
                className="bg-[#D6FFF6] hover:bg-[#bcf9eb] text-[#150C33] font-bold h-12 px-8 rounded-xl shadow-lg gap-2 text-sm"
              >
                <Link href={resultData?.magicToken ? `/api/auth/magic-link?token=${resultData.magicToken}` : "/dashboard"}>
                  Launch Student Dashboard <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="bg-[#1C1242] border border-rose-500/30 rounded-2xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-6">
              <AlertCircle className="w-8 h-8" />
            </div>

            <Badge className="bg-rose-500/20 text-rose-300 border-rose-500/30 mb-3 px-3 py-1">
              Payment Verification Failed
            </Badge>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
              Unable to Verify Transaction
            </h1>
            <p className="text-white/70 leading-relaxed mb-6">
              {error || "We could not confirm this transaction with Paystack. Please check if your account was debited."}
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                onClick={() => window.location.reload()}
                className="bg-white/10 hover:bg-white/20 text-white font-semibold h-11 px-6 rounded-xl gap-2 text-xs"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry Verification
              </Button>
              <Button
                asChild
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10 h-11 px-6 rounded-xl text-xs"
              >
                <Link href="/admissions/status">Go to Admission Status</Link>
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 py-6 text-center text-xs text-white/40">
        SkillUp Digitech Academy &copy; {new Date().getFullYear()} &middot; Admissions &amp; Enrolment
      </footer>
    </div>
  )
}

export default function VerifyPaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#150C33] flex items-center justify-center p-6 text-white">
          <MotifLoadingState label="Loading verification portal..." />
        </div>
      }
    >
      <VerifyPaymentContent />
    </Suspense>
  )
}
