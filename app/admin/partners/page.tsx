"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  Building2,
  CheckCircle2,
  Coins,
  Download,
  Flag,
  FolderKanban,
  Handshake,
  Loader2,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  Users,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { ConnectedThinkingMotif, MotifLoadingState } from "@/components/brand/motifs"
import { MetricCard } from "@/components/skillup/metric-card"
import { useToast } from "@/hooks/use-toast"
import { useAuthStore } from "@/lib/store"
import { formatDate } from "@/lib/utils/format"

function formatNgn(amount: number) {
  return `₦${Number(amount || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export default function AdminPartnersPage() {
  const { token } = useAuthStore()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [data, setData] = useState<any>(null)

  // Attribution override modal
  const [overrideTarget, setOverrideTarget] = useState<any>(null)
  const [overridePartnerId, setOverridePartnerId] = useState<string>("")
  const [overrideReason, setOverrideReason] = useState("")

  // Dispute resolution modal
  const [disputeTarget, setDisputeTarget] = useState<any>(null)
  const [resolutionNote, setResolutionNote] = useState("")
  const [adjustmentAmountNgn, setAdjustmentAmountNgn] = useState("0")

  // KYC rejection modal
  const [kycTarget, setKycTarget] = useState<any>(null)
  const [kycNote, setKycNote] = useState("")

  // Campus linking state
  const [campusSelections, setCampusSelections] = useState<Record<string, string>>({})

  // Group quote create form
  const [quoteOrg, setQuoteOrg] = useState("")
  const [quotePartnerId, setQuotePartnerId] = useState<string>("none")
  const [quoteProgrammeId, setQuoteProgrammeId] = useState<string>("")
  const [quoteSeats, setQuoteSeats] = useState("20")
  const [quoteOrigPrice, setQuoteOrigPrice] = useState("150000")
  const [quoteDiscount, setQuoteDiscount] = useState("20000")

  // New rule form
  const [ruleName, setRuleName] = useState("")
  const [ruleCategory, setRuleCategory] = useState("partner_override")
  const [ruleRatePct, setRuleRatePct] = useState("12.5")
  const [rulePartnerId, setRulePartnerId] = useState<string>("none")

  // New resource form
  const [resTitle, setResTitle] = useState("")
  const [resCategory, setResCategory] = useState("copy_script")
  const [resFileUrl, setResFileUrl] = useState("")
  const [resCopyText, setResCopyText] = useState("")

  const authHeaders = () => ({
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  })

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/partners", {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Failed to load partner workspace")
      setData(json)
      if (json.programmes?.[0]?.id && !quoteProgrammeId) {
        setQuoteProgrammeId(json.programmes[0].id)
      }
      const initialCampuses: Record<string, string> = {}
      for (const c of json.campuses || []) {
        initialCampuses[c.id] = c.venuePartnerId || "none"
      }
      setCampusSelections(initialCampuses)
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [token])

  const mutate = async (url: string, method: "POST" | "PATCH", payload: Record<string, unknown>, okMsg: string) => {
    setSaving(true)
    try {
      const res = await fetch(url, {
        method,
        credentials: "include",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Operation failed")
      toast({ title: "Saved", description: okMsg })
      await load()
      return true
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
      return false
    } finally {
      setSaving(false)
    }
  }

  if (loading && !data) {
    return <MotifLoadingState label="Loading partner management console..." />
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">Unable to load admin partner data.</CardContent>
      </Card>
    )
  }

  const venueEligiblePartners = (data.partners || []).filter((p: any) => p.approvedModels?.includes("venue"))

  return (
    <div className="mx-auto max-w-7xl space-y-6 sm:space-y-8 p-4 md:p-6 lg:p-8">
      {/* ================= EXECUTIVE PARTNER HERO ================= */}
      <section className="relative overflow-hidden rounded-3xl bg-skillup-hero p-6 text-white shadow-[var(--shadow-lifted)] sm:p-8">
        <ConnectedThinkingMotif className="pointer-events-none absolute inset-0 h-full w-full text-[#D6FFF6] opacity-[0.09]" />
        <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <Badge variant="mint" className="text-xs font-bold uppercase tracking-wider">
                Partner Ecosystem Console
              </Badge>
              <Badge variant="outline" className="border-white/25 text-white/90 text-xs">
                Network Governance
              </Badge>
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl md:text-4xl">
              Partner Ecosystem Oversight
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#E8E3F5]/90">
              Manage affiliate partner accounts, KYC verifications, campus venue partnerships, corporate group quotes,
              multi-tier attributions, and commission disputes.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button variant="mint" size="lg" asChild className="min-h-11 rounded-2xl text-xs sm:text-sm font-semibold">
              <Link href="/admin/partners/applications">
                <Users className="h-4 w-4 mr-1.5" />
                Applications Queue ({data.summary.pendingApplications})
              </Link>
            </Button>
            <Button variant="outline-dark" size="lg" asChild className="min-h-11 rounded-2xl text-xs sm:text-sm">
              <Link href="/admin/partners/payouts">
                <Coins className="h-4 w-4 mr-1.5" />
                Payouts &amp; Batches
              </Link>
            </Button>
            <Button variant="outline-dark" size="lg" asChild className="min-h-11 rounded-2xl text-xs sm:text-sm">
              <a href="/api/admin/partners/export?type=liability">
                <Download className="mr-1.5 h-4 w-4" />
                Liability CSV
              </a>
            </Button>
            <Button variant="outline-dark" size="lg" asChild className="min-h-11 rounded-2xl text-xs sm:text-sm">
              <a href="/api/admin/partners/export?type=ledger">
                <Download className="mr-1.5 h-4 w-4" />
                Sanitized Ledger
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* ================= CANONICAL PARTNER KPIS ================= */}
      <section aria-label="Partner Ecosystem KPIs" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Active Partners
            </CardTitle>
            <Handshake className="h-4 w-4 text-[#613399]" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#231651]">
              {data.summary.activePartners}{" "}
              <span className="text-base font-normal text-muted-foreground">/ {data.summary.totalPartners}</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {data.summary.pendingApplications} applications awaiting review
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              KYC &amp; Disputes Queue
            </CardTitle>
            <ShieldCheck className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#231651]">
              {data.summary.pendingKyc} <span className="text-sm font-semibold text-muted-foreground">KYC</span> ·{" "}
              {data.summary.openDisputes} <span className="text-sm font-semibold text-muted-foreground">Disputes</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Compliance checks &amp; 14-day statement review</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Accrued Commissions
            </CardTitle>
            <Coins className="h-4 w-4 text-[#613399]" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#231651]">
              {formatNgn(data.summary.liabilityTotals.accruedNgn)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Pending release hold: {formatNgn(data.summary.liabilityTotals.pendingNgn)}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Available Wallet Liability
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#0A5C4A]">
              {formatNgn(data.summary.liabilityTotals.availableNgn)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Settled to date: {formatNgn(data.summary.liabilityTotals.paidOutNgn)}
            </p>
          </CardContent>
        </Card>
      </section>

      <Tabs defaultValue="partners" className="space-y-4">
        <div className="rounded-2xl border border-border/80 bg-card p-1.5 shadow-[var(--shadow-soft)]">
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 bg-transparent p-0">
            <TabsTrigger value="partners" className="rounded-xl px-3.5 py-2 font-medium">Directory ({data.partners.length})</TabsTrigger>
            <TabsTrigger value="kyc" className="rounded-xl px-3.5 py-2 font-medium">KYC Queue ({data.summary.pendingKyc})</TabsTrigger>
            <TabsTrigger value="venues" className="rounded-xl px-3.5 py-2 font-medium">Venue Campuses ({data.campuses.length})</TabsTrigger>
            <TabsTrigger value="quotes" className="rounded-xl px-3.5 py-2 font-medium">Group Quotes ({data.quotes.length})</TabsTrigger>
            <TabsTrigger value="attributions" className="rounded-xl px-3.5 py-2 font-medium">Attributions ({data.attributions.length})</TabsTrigger>
            <TabsTrigger value="disputes" className="rounded-xl px-3.5 py-2 font-medium">Disputes ({data.disputes.length})</TabsTrigger>
            <TabsTrigger value="rules" className="rounded-xl px-3.5 py-2 font-medium">Rules &amp; Settings</TabsTrigger>
            <TabsTrigger value="resources" className="rounded-xl px-3.5 py-2 font-medium">Marketing Kit</TabsTrigger>
          </TabsList>
        </div>

        {/* 1. Directory */}
        <TabsContent value="partners">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Partner Accounts & Wallet Balances</CardTitle>
              <CardDescription>Approve Venue/Institutional models, suspend/reactivate partners, and audit balances.</CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                    <th className="py-2 pr-3">Code / Partner</th>
                    <th className="py-2 pr-3">Status & KYC</th>
                    <th className="py-2 pr-3">Approved Models</th>
                    <th className="py-2 pr-3">Referrals</th>
                    <th className="py-2 pr-3">Available</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.partners.map((p: any) => {
                    const hasVenue = p.approvedModels?.includes("venue")
                    return (
                      <tr key={p.id} className="border-b last:border-0">
                        <td className="py-3 pr-3">
                          <div className="font-semibold">{p.ownerName}</div>
                          <div className="text-xs text-muted-foreground">
                            {p.partnerCode} · {p.ownerEmail}
                          </div>
                        </td>
                        <td className="py-3 pr-3">
                          <div className="flex flex-wrap gap-1.5">
                            <Badge variant={p.status === "active" ? "default" : "destructive"}>{p.status}</Badge>
                            <Badge variant="outline">KYC: {p.kycStatus}</Badge>
                          </div>
                        </td>
                        <td className="py-3 pr-3">
                          <div className="flex flex-wrap gap-1">
                            {(p.approvedModels || []).map((m: string) => (
                              <Badge key={m} variant="secondary" className="text-xs">
                                {m}
                              </Badge>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 pr-3">{p.referralCount}</td>
                        <td className="py-3 pr-3 font-medium">{formatNgn(p.wallet.availableNgn)}</td>
                        <td className="py-3 text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={saving}
                              onClick={() => {
                                const nextModels = hasVenue
                                  ? p.approvedModels.filter((m: string) => m !== "venue")
                                  : [...new Set([...(p.approvedModels || ["referral"]), "venue"])]
                                void mutate(
                                  "/api/admin/partners",
                                  "PATCH",
                                  { partnerId: p.id, approvedModels: nextModels },
                                  `Updated approved models for ${p.partnerCode}`,
                                )
                              }}
                            >
                              {hasVenue ? "Remove Venue" : "Enable Venue"}
                            </Button>
                            <Button
                              size="sm"
                              variant={p.status === "suspended" ? "default" : "destructive"}
                              disabled={saving}
                              onClick={() =>
                                void mutate(
                                  "/api/admin/partners",
                                  "PATCH",
                                  {
                                    partnerId: p.id,
                                    status: p.status === "suspended" ? "active" : "suspended",
                                    suspensionReason:
                                      p.status === "suspended" ? null : "Suspended by administrator",
                                  },
                                  `Updated status for ${p.partnerCode}`,
                                )
                              }
                            >
                              {p.status === "suspended" ? "Reactivate" : "Suspend"}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 2. KYC Queue */}
        <TabsContent value="kyc">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Partner KYC Submissions</CardTitle>
              <CardDescription>Verify identity or CAC documents prior to enabling payout releases.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.kycQueue.length === 0 ? (
                <p className="text-sm text-muted-foreground">No KYC submissions recorded yet.</p>
              ) : (
                data.kycQueue.map((k: any) => (
                  <div
                    key={k.id}
                    className="flex flex-col justify-between gap-3 rounded-lg border p-4 md:flex-row md:items-center"
                  >
                    <div className="space-y-1 text-sm">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{k.partnerName || k.partnerCode}</span>
                        <Badge variant="outline">{k.documentType}</Badge>
                        <Badge variant={k.status === "verified" ? "default" : k.status === "rejected" ? "destructive" : "secondary"}>
                          {k.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Legal Name: {k.legalOrOrgName} · Masked ID: {k.documentNumberMasked || "N/A"} · Doc URL:{" "}
                        <a href={k.documentStorageUrl} target="_blank" rel="noreferrer" className="underline">
                          View Submission
                        </a>
                      </p>
                      {k.reviewNote ? <p className="text-xs text-muted-foreground">Note: {k.reviewNote}</p> : null}
                    </div>
                    {k.status === "pending" ? (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          disabled={saving}
                          onClick={() =>
                            void mutate(
                              `/api/admin/partners/kyc/${k.id}/review`,
                              "POST",
                              { decision: "verified", reviewNote: "KYC verified by admin" },
                              "KYC submission verified.",
                            )
                          }
                        >
                          Verify KYC
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={saving}
                          onClick={() => {
                            setKycTarget(k)
                            setKycNote("")
                          }}
                        >
                          Reject
                        </Button>
                      </div>
                    ) : null}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 3. Venue Campuses */}
        <TabsContent value="venues">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Building2 className="h-4 w-4 text-primary" />
                Venue Partner Campus Assignments (D6 10% Share)
              </CardTitle>
              <CardDescription>
                Link physical/hybrid SkillUp campuses to approved Venue Partners (`venue` model enabled).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.campuses.map((c: any) => (
                <div
                  key={c.id}
                  className="flex flex-col gap-3 rounded-lg border p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <div className="font-semibold">
                      {c.name} <span className="text-xs font-normal text-muted-foreground">({c.city})</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Current Venue Partner: {c.venuePartnerCode ? `${c.venuePartnerName} (${c.venuePartnerCode})` : "Unassigned (SkillUp owned)"}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Select
                      value={campusSelections[c.id] || "none"}
                      onValueChange={(v) => setCampusSelections((prev) => ({ ...prev, [c.id]: v }))}
                    >
                      <SelectTrigger className="w-[240px]">
                        <SelectValue placeholder="Select venue partner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Unassigned</SelectItem>
                        {venueEligiblePartners.map((p: any) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.ownerName} ({p.partnerCode})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      size="sm"
                      disabled={saving}
                      onClick={() =>
                        void mutate(
                          "/api/admin/partners/venues",
                          "POST",
                          {
                            campusId: c.id,
                            venuePartnerId:
                              campusSelections[c.id] && campusSelections[c.id] !== "none"
                                ? campusSelections[c.id]
                                : null,
                          },
                          `Updated venue partner link for ${c.name}`,
                        )
                      }
                    >
                      Save Link
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 4. Group Quotes */}
        <TabsContent value="quotes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Approve 20+ Learner Group Discount Quote</CardTitle>
              <CardDescription>Discounts reduce net cleared tuition used as the D2 commission calculation basis.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-3">
              <div>
                <Label>Organisation Name</Label>
                <Input value={quoteOrg} onChange={(e) => setQuoteOrg(e.target.value)} placeholder="e.g. Covenant Tech Hub" />
              </div>
              <div>
                <Label>Partner (Optional)</Label>
                <Select value={quotePartnerId} onValueChange={setQuotePartnerId}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Unlinked / Direct Institutional</SelectItem>
                    {data.partners.map((p: any) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.ownerName} ({p.partnerCode})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Programme</Label>
                <Select value={quoteProgrammeId} onValueChange={setQuoteProgrammeId}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {data.programmes.map((prog: any) => (
                      <SelectItem key={prog.id} value={prog.id}>
                        {prog.name} ({prog.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Seats (Min 20)</Label>
                <Input type="number" min={20} value={quoteSeats} onChange={(e) => setQuoteSeats(e.target.value)} />
              </div>
              <div>
                <Label>Original Tuition / Seat (₦)</Label>
                <Input type="number" value={quoteOrigPrice} onChange={(e) => setQuoteOrigPrice(e.target.value)} />
              </div>
              <div>
                <Label>Approved Discount / Seat (₦)</Label>
                <Input type="number" value={quoteDiscount} onChange={(e) => setQuoteDiscount(e.target.value)} />
              </div>
              <div className="md:col-span-3">
                <Button
                  disabled={saving}
                  onClick={() =>
                    void mutate(
                      "/api/admin/partners/quotes",
                      "POST",
                      {
                        action: "create",
                        organisationName: quoteOrg,
                        partnerId: quotePartnerId === "none" ? null : quotePartnerId,
                        programmeId: quoteProgrammeId,
                        seatCount: Number(quoteSeats),
                        originalUnitPriceNgn: Number(quoteOrigPrice),
                        discountAmountPerSeatNgn: Number(quoteDiscount),
                      },
                      "Approved 20+ group quote created.",
                    )
                  }
                >
                  Create & Approve Group Quote
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Existing Group Quotes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.quotes.length === 0 ? (
                <p className="text-sm text-muted-foreground">No group quotes created yet.</p>
              ) : (
                data.quotes.map((q: any) => (
                  <div key={q.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm">
                    <div>
                      <div className="font-semibold">
                        {q.organisationName} · {q.seatCount} seats{" "}
                        <Badge variant={q.status === "approved" ? "default" : "secondary"}>{q.status}</Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Unit: ₦{q.originalUnitPrice} − Discount: ₦{q.discountAmountPerSeat} = Final: ₦{q.finalUnitPrice}
                        {q.partnerCode ? ` · Partner: ${q.partnerCode}` : ""}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {q.status !== "approved" ? (
                        <Button
                          size="sm"
                          disabled={saving}
                          onClick={() =>
                            void mutate("/api/admin/partners/quotes", "POST", { action: "approve", quoteId: q.id }, "Quote approved")
                          }
                        >
                          Approve
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={saving}
                          onClick={() =>
                            void mutate("/api/admin/partners/quotes", "POST", { action: "revoke", quoteId: q.id }, "Quote revoked")
                          }
                        >
                          Revoke
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 5. Attributions */}
        <TabsContent value="attributions">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <UserCheck className="h-4 w-4 text-primary" />
                Student Referral Attributions (Audited Overrides)
              </CardTitle>
              <CardDescription>
                Student records use masked refs. Every partner override writes an immutable history + audit entry.
              </CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-sm">
                <thead>
                  <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                    <th className="py-2 pr-3">Student Ref</th>
                    <th className="py-2 pr-3">Partner</th>
                    <th className="py-2 pr-3">Source</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Attributed At</th>
                    <th className="py-2 text-right">Override</th>
                  </tr>
                </thead>
                <tbody>
                  {data.attributions.map((a: any) => (
                    <tr key={a.id} className="border-b last:border-0">
                      <td className="py-3 pr-3 font-medium">
                        {a.studentDisplayName} ({a.studentRef})
                      </td>
                      <td className="py-3 pr-3">
                        {a.partnerName} <span className="text-xs text-muted-foreground">({a.partnerCode})</span>
                      </td>
                      <td className="py-3 pr-3">{a.attributionSource}</td>
                      <td className="py-3 pr-3">
                        <Badge variant={a.status === "active" ? "default" : "secondary"}>{a.status}</Badge>
                      </td>
                      <td className="py-3 pr-3 text-xs text-muted-foreground">{formatDate(new Date(a.attributedAt))}</td>
                      <td className="py-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setOverrideTarget(a)
                            setOverridePartnerId(a.partnerId)
                            setOverrideReason("")
                          }}
                        >
                          Override
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 6. Disputes */}
        <TabsContent value="disputes">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Flag className="h-4 w-4 text-primary" />
                14-Day Statement Disputes
              </CardTitle>
              <CardDescription>Resolve partner commission disputes with optional manual ledger adjustment.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.disputes.length === 0 ? (
                <p className="text-sm text-muted-foreground">No partner commission disputes logged.</p>
              ) : (
                data.disputes.map((d: any) => (
                  <div key={d.id} className="flex flex-col justify-between gap-3 rounded-lg border p-4 md:flex-row md:items-center">
                    <div className="space-y-1 text-sm">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">
                          {d.partnerCode} · {d.studentDisplayName} ({d.studentRef})
                        </span>
                        <Badge variant={d.disputeStatus === "resolved" ? "default" : "destructive"}>
                          {d.disputeStatus}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Payment {d.paymentReference} · {d.entryCategory} · {formatNgn(d.commissionAmountNgn)}
                      </p>
                      <p className="text-xs">{d.disputeNote}</p>
                    </div>
                    {d.disputeStatus === "disputed" ? (
                      <Button
                        size="sm"
                        onClick={() => {
                          setDisputeTarget(d)
                          setResolutionNote("")
                          setAdjustmentAmountNgn("0")
                        }}
                      >
                        Resolve Dispute
                      </Button>
                    ) : null}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 7. Rules & Settings */}
        <TabsContent value="rules" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <SlidersHorizontal className="h-4 w-4 text-primary" />
                  Create Versioned Commission Rule
                </CardTitle>
                <CardDescription>New rule versions affect future payments only; past ledger rows remain immutable.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label>Rule Name</Label>
                  <Input value={ruleName} onChange={(e) => setRuleName(e.target.value)} placeholder="e.g. Custom Partner Rate Q4" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label>Category</Label>
                    <Select value={ruleCategory} onValueChange={setRuleCategory}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="partner_override">Partner Override</SelectItem>
                        <SelectItem value="programme_override">Programme Override</SelectItem>
                        <SelectItem value="course_override">Course Override</SelectItem>
                        <SelectItem value="referral_bracket">Referral Bracket</SelectItem>
                        <SelectItem value="venue_share">Venue Share</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Rate (%)</Label>
                    <Input type="number" step="0.5" value={ruleRatePct} onChange={(e) => setRuleRatePct(e.target.value)} />
                  </div>
                </div>
                <div>
                  <Label>Target Partner (Optional)</Label>
                  <Select value={rulePartnerId} onValueChange={setRulePartnerId}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Global / All Eligible</SelectItem>
                      {data.partners.map((p: any) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.ownerName} ({p.partnerCode})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  disabled={saving}
                  onClick={() =>
                    void mutate(
                      "/api/admin/partners/rules",
                      "POST",
                      {
                        action: "create",
                        name: ruleName,
                        ruleCategory,
                        ratePct: Number(ruleRatePct),
                        partnerId: rulePartnerId === "none" ? null : rulePartnerId,
                      },
                      "Created versioned commission rule without modifying historical ledger entries.",
                    )
                  }
                >
                  Publish Rule Version
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Pending Policy & Operational Knobs</CardTitle>
                <CardDescription>
                  Multi-level referrals remain permanently disabled (D11). Finance approval separation (R1) defaults to false.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Require KYC before payout release</p>
                    <p className="text-xs text-muted-foreground">Recommended default (D8c)</p>
                  </div>
                  <Switch
                    checked={Boolean(data.settings.kycRequiredForPayout)}
                    onCheckedChange={(checked) =>
                      void mutate("/api/admin/partners/rules", "PATCH", { kycRequiredForPayout: checked }, "Settings updated")
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Require bank name match</p>
                    <p className="text-xs text-muted-foreground">Bank account matches partner legal/org name</p>
                  </div>
                  <Switch
                    checked={Boolean(data.settings.bankNameMatchRequired)}
                    onCheckedChange={(checked) =>
                      void mutate("/api/admin/partners/rules", "PATCH", { bankNameMatchRequired: checked }, "Settings updated")
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Scheduled monthly batch day (D8a)</p>
                    <p className="text-xs text-muted-foreground">28th vs last day of month</p>
                  </div>
                  <Select
                    value={data.settings.scheduledMonthlyBatchDay || "unset"}
                    onValueChange={(val) =>
                      void mutate(
                        "/api/admin/partners/rules",
                        "PATCH",
                        { scheduledMonthlyBatchDay: val === "unset" ? null : val },
                        "Updated scheduled batch day",
                      )
                    }
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unset">Pending Approval</SelectItem>
                      <SelectItem value="28th">28th of Month</SelectItem>
                      <SelectItem value="last_day_of_month">Last Day of Month</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Active & Historical Rule Versions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {data.rules.map((r: any) => (
                <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm">
                  <div>
                    <span className="font-semibold">{r.name}</span>{" "}
                    <Badge variant="outline">v{r.version}</Badge>{" "}
                    <Badge variant="secondary">{r.ruleCategory}</Badge>
                    <div className="text-xs text-muted-foreground">
                      Rate: {r.ratePct}% · Basis: {r.calculationBasis}
                      {r.minMonthlyQualifyingStudents ? ` · Slots ${r.minMonthlyQualifyingStudents}–${r.maxMonthlyQualifyingStudents ?? "∞"}` : ""}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant={r.isActive ? "outline" : "default"}
                    disabled={saving}
                    onClick={() =>
                      void mutate(
                        "/api/admin/partners/rules",
                        "POST",
                        { action: "toggle", ruleId: r.id, isActive: !r.isActive },
                        `Rule ${!r.isActive ? "activated" : "deactivated"}`,
                      )
                    }
                  >
                    {r.isActive ? "Deactivate" : "Activate"}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 8. Marketing Kit */}
        <TabsContent value="resources" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FolderKanban className="h-4 w-4 text-primary" />
                Publish Partner Marketing Kit Asset
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              <div>
                <Label>Title</Label>
                <Input value={resTitle} onChange={(e) => setResTitle(e.target.value)} placeholder="e.g. Career Readiness WhatsApp Broadcast" />
              </div>
              <div>
                <Label>Category</Label>
                <Select value={resCategory} onValueChange={setResCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="copy_script">Copy Script</SelectItem>
                    <SelectItem value="flyer">Flyer</SelectItem>
                    <SelectItem value="brochure">Brochure</SelectItem>
                    <SelectItem value="social_graphic">Social Graphic</SelectItem>
                    <SelectItem value="whatsapp_banner">WhatsApp Banner</SelectItem>
                    <SelectItem value="guidelines">Guidelines</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Label>Asset Download URL (Optional)</Label>
                <Input value={resFileUrl} onChange={(e) => setResFileUrl(e.target.value)} placeholder="https://..." />
              </div>
              <div className="md:col-span-2">
                <Label>Approved Copy Text (Optional)</Label>
                <Textarea value={resCopyText} onChange={(e) => setResCopyText(e.target.value)} rows={3} />
              </div>
              <div>
                <Button
                  disabled={saving}
                  onClick={() =>
                    void mutate(
                      "/api/admin/partners/resources",
                      "POST",
                      { title: resTitle, category: resCategory, fileUrl: resFileUrl, copyText: resCopyText, isPublished: true },
                      "Marketing resource published.",
                    )
                  }
                >
                  Publish Resource
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">All Marketing Kit Resources</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {data.resources.map((r: any) => (
                <div key={r.id} className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm">
                  <div>
                    <span className="font-semibold">{r.title}</span>{" "}
                    <Badge variant="outline">{r.category}</Badge>{" "}
                    <Badge variant={r.isPublished ? "default" : "secondary"}>{r.isPublished ? "Published" : "Draft"}</Badge>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={saving}
                    onClick={() =>
                      void mutate("/api/admin/partners/resources", "PATCH", { resourceId: r.id }, "Updated resource status")
                    }
                  >
                    {r.isPublished ? "Unpublish" : "Publish"}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Attribution Override Dialog */}
      <Dialog open={Boolean(overrideTarget)} onOpenChange={(o) => !o && setOverrideTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Override Student Referral Attribution</DialogTitle>
            <DialogDescription>
              Reassign {overrideTarget?.studentDisplayName} ({overrideTarget?.studentRef}). Reason is permanently audited.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Target Partner</Label>
              <Select value={overridePartnerId || "unassign"} onValueChange={setOverridePartnerId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassign">Void Attribution (No Partner)</SelectItem>
                  {data.partners.map((p: any) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.ownerName} ({p.partnerCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Audit Reason (Min 10 characters)</Label>
              <Textarea value={overrideReason} onChange={(e) => setOverrideReason(e.target.value)} rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOverrideTarget(null)}>
              Cancel
            </Button>
            <Button
              disabled={saving || overrideReason.trim().length < 10}
              onClick={async () => {
                const ok = await mutate(
                  `/api/admin/partners/attributions/${overrideTarget.id}/override`,
                  "POST",
                  {
                    newPartnerId: overridePartnerId === "unassign" ? null : overridePartnerId,
                    reason: overrideReason.trim(),
                  },
                  "Student attribution overridden with audit trail.",
                )
                if (ok) setOverrideTarget(null)
              }}
            >
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Confirm Override
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dispute Resolution Dialog */}
      <Dialog open={Boolean(disputeTarget)} onOpenChange={(o) => !o && setDisputeTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Resolve Commission Dispute</DialogTitle>
            <DialogDescription>
              Optional positive/negative NGN adjustment creates an append-only `manual_adjustment` row.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Manual Adjustment Amount (NGN, optional, 0 for no change)</Label>
              <Input
                type="number"
                value={adjustmentAmountNgn}
                onChange={(e) => setAdjustmentAmountNgn(e.target.value)}
              />
            </div>
            <div>
              <Label>Resolution Note</Label>
              <Textarea value={resolutionNote} onChange={(e) => setResolutionNote(e.target.value)} rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDisputeTarget(null)}>
              Cancel
            </Button>
            <Button
              disabled={saving || resolutionNote.trim().length < 5}
              onClick={async () => {
                const adj = Number(adjustmentAmountNgn || 0)
                const ok = await mutate(
                  `/api/admin/partners/disputes/${disputeTarget.id}/resolve`,
                  "POST",
                  {
                    resolutionNote: resolutionNote.trim(),
                    adjustmentAmountNgn: Number.isFinite(adj) ? adj : 0,
                  },
                  "Dispute resolved.",
                )
                if (ok) setDisputeTarget(null)
              }}
            >
              Resolve Dispute
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* KYC Rejection Dialog */}
      <Dialog open={Boolean(kycTarget)} onOpenChange={(o) => !o && setKycTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Partner KYC Submission</DialogTitle>
            <DialogDescription>Provide a clear reason so the partner can re-upload valid KYC documents.</DialogDescription>
          </DialogHeader>
          <Textarea value={kycNote} onChange={(e) => setKycNote(e.target.value)} rows={3} placeholder="Rejection reason..." />
          <DialogFooter>
            <Button variant="outline" onClick={() => setKycTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={saving || kycNote.trim().length < 5}
              onClick={async () => {
                const ok = await mutate(
                  `/api/admin/partners/kyc/${kycTarget.id}/review`,
                  "POST",
                  { decision: "rejected", reviewNote: kycNote.trim() },
                  "KYC submission rejected.",
                )
                if (ok) setKycTarget(null)
              }}
            >
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
