"use client"

import type React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, CheckCircle2, Circle, Loader2, ShieldCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { GrowthPathMotif, MotifLoadingState } from "@/components/brand/motifs"
import { useToast } from "@/hooks/use-toast"
import { useAuthStore } from "@/lib/store"

export default function PartnerOnboardingPage() {
  const { token } = useAuthStore()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any>(null)
  const [completingKey, setCompletingKey] = useState<string | null>(null)

  const [documentType, setDocumentType] = useState("NIN")
  const [documentNumber, setDocumentNumber] = useState("")
  const [legalOrOrgName, setLegalOrOrgName] = useState("")
  const [documentStorageUrl, setDocumentStorageUrl] = useState("")
  const [submittingKyc, setSubmittingKyc] = useState(false)

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/partner/onboarding", {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Failed to load onboarding")
      setData(json)
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [token])

  const handleCompleteStep = async (stepKey: string) => {
    setCompletingKey(stepKey)
    try {
      const res = await fetch("/api/partner/onboarding", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ stepKey }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Could not complete step")
      setData(json)
      toast({
        title: json.summary?.partnerStatus === "active" ? "Partner Account Activated!" : "Step Completed",
        description:
          json.summary?.partnerStatus === "active"
            ? "Your referral links are now active."
            : "Checklist progress saved.",
      })
    } catch (err: any) {
      toast({ title: "Update failed", description: err.message, variant: "destructive" })
    } finally {
      setCompletingKey(null)
    }
  }

  const handleKycSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmittingKyc(true)
    try {
      const res = await fetch("/api/partner/kyc", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          documentType,
          documentNumber,
          legalOrOrgName,
          documentStorageUrl,
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "KYC submission failed")
      toast({ title: "KYC Submitted", description: "Your verification details are queued for admin review." })
      setDocumentNumber("")
      setDocumentStorageUrl("")
      await loadData()
    } catch (err: any) {
      toast({ title: "KYC error", description: err.message, variant: "destructive" })
    } finally {
      setSubmittingKyc(false)
    }
  }

  if (loading || !data) {
    return (
      <div className="p-6 md:p-8">
        <MotifLoadingState label="Loading partner onboarding..." />
      </div>
    )
  }

  const { steps, summary, kycSubmissions } = data
  const progressPct =
    summary.totalSteps > 0 ? Math.round((summary.completedSteps / summary.totalSteps) * 100) : 0

  return (
    <div className="mx-auto max-w-7xl space-y-6 sm:space-y-8 p-4 md:p-6 lg:p-8">
      {/* Subpage Governance Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/partner"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Partner Overview
            </Link>
            <span className="text-muted-foreground/40">•</span>
            <Badge variant="lavender" className="text-[11px] font-semibold uppercase tracking-wider">
              Activation Gateway
            </Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[#231651] tracking-tight sm:text-3xl">
            Partner Orientation &amp; Activation Checklist
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Complete all link-activation steps and upload government-issued KYC documents to unlock live referral tracking.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={summary.partnerStatus === "active" ? "mint" : "lavender"}
            className="text-xs font-semibold uppercase tracking-wider px-3 py-1"
          >
            Account: {summary.partnerStatus}
          </Badge>
        </div>
      </div>

      <Card className="relative overflow-hidden rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
        <GrowthPathMotif className="pointer-events-none absolute -right-12 -top-6 h-48 w-48 text-[#613399] opacity-[0.06]" />
        <CardHeader className="border-b pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="font-display text-lg text-[#150C33]">Checklist Milestones</CardTitle>
              <CardDescription>
                Live referral links remain paused until all mandatory milestones are verified.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-muted-foreground">Milestones Completed</span>
              <span className="font-mono font-bold text-[#150C33]">
                {summary.completedSteps}/{summary.totalSteps} ({progressPct}%)
              </span>
            </div>
            <Progress value={progressPct} className="h-2.5 rounded-full" />
          </div>

          <div className="space-y-3 pt-2">
            {steps.map((step: any) => (
              <div
                key={step.id}
                className="flex flex-col gap-3 rounded-xl border border-[#E8E3F5] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  {step.completed ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0A5C4A]" />
                  ) : (
                    <Circle className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-[#150C33]">{step.title}</p>
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {step.gateType.replace(/_/g, " ")}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{step.description}</p>
                  </div>
                </div>
                {!step.completed && step.stepKey !== "kyc_verification" ? (
                  <Button
                    size="sm"
                    variant="cta"
                    disabled={completingKey === step.stepKey}
                    onClick={() => void handleCompleteStep(step.stepKey)}
                  >
                    {completingKey === step.stepKey ? <Loader2 className="h-4 w-4 animate-spin" /> : "Mark Complete"}
                  </Button>
                ) : step.completed ? (
                  <Badge variant="mint">Completed</Badge>
                ) : (
                  <Badge variant="secondary">Complete via KYC Form</Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* KYC Submission */}
      <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
        <CardHeader className="border-b pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 font-display text-lg text-[#150C33]">
                <ShieldCheck className="h-5 w-5 text-[#613399]" />
                Partner KYC Verification
              </CardTitle>
              <CardDescription>
                Submit your individual ID or organisation registration details for compliance verification.
              </CardDescription>
            </div>
            <Badge variant={summary.kycStatus === "verified" ? "mint" : "outline"} className="capitalize">
              KYC: {summary.kycStatus.replace(/_/g, " ")}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <form onSubmit={handleKycSubmit} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="docType">Document Type</Label>
              <Select value={documentType} onValueChange={setDocumentType}>
                <SelectTrigger id="docType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NIN">National Identification Number (NIN)</SelectItem>
                  <SelectItem value="CAC">CAC Certificate (Organisations)</SelectItem>
                  <SelectItem value="TIN">Tax Identification Number (TIN)</SelectItem>
                  <SelectItem value="PASSPORT">International Passport</SelectItem>
                  <SelectItem value="DRIVERS_LICENSE">Driver&apos;s License</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="legalOrOrgName">Legal or Registered Organisation Name</Label>
              <Input
                id="legalOrOrgName"
                required
                value={legalOrOrgName}
                onChange={(e) => setLegalOrOrgName(e.target.value)}
                placeholder="Exact name on ID / CAC"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="docNumber">Document Reference Number (Stored Masked)</Label>
              <Input
                id="docNumber"
                required
                value={documentNumber}
                onChange={(e) => setDocumentNumber(e.target.value)}
                placeholder="Enter ID / registration number"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="docUrl">Verification Document URL (Drive / Cloud Link)</Label>
              <Input
                id="docUrl"
                type="url"
                required
                value={documentStorageUrl}
                onChange={(e) => setDocumentStorageUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" variant="cta" disabled={submittingKyc}>
                {submittingKyc ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit KYC for Review"}
              </Button>
            </div>
          </form>

          {kycSubmissions.length > 0 ? (
            <div className="space-y-2 border-t border-[#E8E3F5] pt-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Submitted KYC Records</p>
              {kycSubmissions.map((k: any) => (
                <div key={k.id} className="flex items-center justify-between rounded-xl border p-3 text-xs">
                  <div>
                    <p className="font-semibold">
                      {k.documentType} ({k.documentNumberMasked}) — {k.legalOrOrgName}
                    </p>
                    {k.reviewNote ? <p className="text-muted-foreground">Note: {k.reviewNote}</p> : null}
                  </div>
                  <Badge variant="outline" className="capitalize">
                    {k.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}
