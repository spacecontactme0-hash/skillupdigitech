"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Coins,
  Copy,
  GraduationCap,
  Layers,
  MousePointerClick,
  Share2,
  Users,
  Wallet,
} from "lucide-react"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ConnectedThinkingMotif, GrowthPathMotif, MotifLoadingState } from "@/components/brand/motifs"
import { MetricCard } from "@/components/skillup/metric-card"
import { useToast } from "@/hooks/use-toast"
import { useAuthStore } from "@/lib/store"

function formatNgn(amount: number) {
  return `₦${Number(amount || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export default function PartnerOverviewPage() {
  const { token } = useAuthStore()
  const { toast } = useToast()
  const [range, setRange] = useState("30d")
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/partner/overview?range=${encodeURIComponent(range)}`, {
          credentials: "include",
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error || "Failed to load overview")
        setData(json)
      } catch (err: any) {
        toast({
          title: "Could not load partner overview",
          description: err.message,
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [range, token, toast])

  if (loading || !data) {
    return (
      <div className="p-6 md:p-8">
        <MotifLoadingState label="Loading partner metrics..." />
      </div>
    )
  }

  const { profile, defaultReferralUrl, onboardingSummary, kpis, currentMonthBracket, timeSeries } = data

  const copyReferralLink = async () => {
    try {
      await navigator.clipboard.writeText(defaultReferralUrl)
      toast({ title: "Referral link copied", description: defaultReferralUrl })
    } catch {
      toast({ title: "Copy failed", description: "Select and copy the link manually.", variant: "destructive" })
    }
  }

  const bracketProgressPct = currentMonthBracket.nextBracketAt
    ? Math.min(100, Math.round((currentMonthBracket.qualifyingStudents / currentMonthBracket.nextBracketAt) * 100))
    : 100

  return (
    <div className="mx-auto max-w-7xl space-y-6 sm:space-y-8 p-4 md:p-6 lg:p-8">
      {/* Onboarding / Status Banner */}
      {profile.status !== "active" ? (
        <Alert className="rounded-2xl border-[#613399]/30 bg-[#F3EFFA] p-5 shadow-[var(--shadow-soft)]">
          <AlertTriangle className="h-5 w-5 text-[#613399]" />
          <AlertTitle className="font-display font-bold text-[#231651]">
            {profile.status === "onboarding"
              ? "Complete Onboarding to Activate Your Referral Links"
              : `Account Status: ${profile.status}`}
          </AlertTitle>
          <AlertDescription className="mt-1 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>
              {onboardingSummary.linkActivationGatesCompleted}/{onboardingSummary.linkActivationGatesTotal} mandatory
              activation steps completed. Referral links will begin tracking attributions once your account is active.
            </span>
            <Button size="sm" variant="cta" asChild className="rounded-xl">
              <Link href="/partner/onboarding">
                Finish Onboarding
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      {/* ================= EXECUTIVE PARTNER HERO ================= */}
      <section className="relative overflow-hidden rounded-3xl bg-skillup-hero p-6 text-white shadow-[var(--shadow-lifted)] sm:p-8">
        <ConnectedThinkingMotif className="pointer-events-none absolute inset-0 h-full w-full text-[#D6FFF6] opacity-[0.09]" />
        <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="mint" className="font-mono text-xs font-bold uppercase tracking-wider">
                CODE: {profile.partnerCode}
              </Badge>
              <Badge variant="outline" className="border-white/25 text-white capitalize text-xs">
                Status: {profile.status}
              </Badge>
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl md:text-4xl">
              SkillUp Partner Portal
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#E8E3F5]/90">
              Track real-time student attributions, 100% tuition clearing progress, monthly marginal commission brackets,
              and AES-256 encrypted payout disbursements.
            </p>
            <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 backdrop-blur-sm">
              <span className="text-xs text-[#E8E3F5]/70 font-sans hidden sm:inline">Default Link:</span>
              <span className="break-all font-mono text-xs text-[#D6FFF6] sm:text-sm">{defaultReferralUrl}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button variant="mint" size="lg" onClick={() => void copyReferralLink()} className="min-h-11 rounded-2xl text-xs sm:text-sm font-semibold">
              <Copy className="h-4 w-4 mr-1.5" />
              Copy Link
            </Button>
            <Button variant="outline-dark" size="lg" asChild className="min-h-11 rounded-2xl text-xs sm:text-sm">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Learn practical AI, software development, and digital skills with SkillUp Digitech Academy! Register here: ${defaultReferralUrl}`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Share2 className="h-4 w-4 mr-1.5" />
                Share WhatsApp
              </a>
            </Button>
            <Button variant="outline-dark" size="lg" asChild className="min-h-11 rounded-2xl text-xs sm:text-sm">
              <Link href="/partner/links">Campaign Links</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Primary KPI Grid */}
      <section aria-label="Partner Key Metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Referral Clicks
            </CardTitle>
            <MousePointerClick className="h-4 w-4 text-[#613399]" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#231651]">{kpis.totalClicks}</div>
            <p className="mt-1 text-xs text-muted-foreground">{kpis.conversionRatePct}% click-to-signup</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Referred Students
            </CardTitle>
            <Users className="h-4 w-4 text-[#613399]" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#231651]">{kpis.totalReferrals}</div>
            <p className="mt-1 text-xs text-muted-foreground">{kpis.enrolledStudents} registered &amp; enrolled</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Payment Breakdown
            </CardTitle>
            <GraduationCap className="h-4 w-4 text-[#0A5C4A]" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#0A5C4A]">
              {kpis.fullyPaidStudents} <span className="text-sm font-semibold text-muted-foreground">Paid</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {kpis.partiallyPaidStudents} deposit · {kpis.unpaidStudents} pending
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Cleared Revenue
            </CardTitle>
            <Coins className="h-4 w-4 text-[#613399]" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#231651]">
              {formatNgn(kpis.totalRevenueGeneratedNgn)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Accrued: {formatNgn(kpis.accruedNgn)}</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Available Balance
            </CardTitle>
            <Wallet className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#0A5C4A]">
              {formatNgn(kpis.availableNgn)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Pending: {formatNgn(kpis.pendingNgn)} · Settled: {formatNgn(kpis.paidOutNgn)}
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Charts + Monthly Bracket */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)] lg:col-span-8">
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b pb-4">
            <div>
              <CardTitle className="font-display text-lg text-[#150C33]">Referral Performance Over Time</CardTitle>
              <CardDescription>Clicks and attributed registrations across the selected period.</CardDescription>
            </div>
            <Select value={range} onValueChange={setRange}>
              <SelectTrigger className="h-10 w-44 rounded-xl border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="7d">Last 7 Days</SelectItem>
                <SelectItem value="30d">Last 30 Days</SelectItem>
                <SelectItem value="this_month">This Month</SelectItem>
                <SelectItem value="last_month">Last Month</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent>
            {timeSeries.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-[#E8E3F5] bg-[#F8FAFB] p-6 text-center">
                <p className="text-sm font-semibold text-[#150C33]">No referral activity in this period yet</p>
                <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                  Share your referral link or campaign links to start seeing clicks and student registrations here.
                </p>
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={timeSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8E3F5" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="clicks" name="Clicks" fill="#613399" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="registrations" name="Registrations" fill="#0A5C4A" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Current Monthly Bracket */}
        <Card className="relative overflow-hidden rounded-2xl border-border bg-card shadow-[var(--shadow-soft)] lg:col-span-4">
          <GrowthPathMotif className="pointer-events-none absolute -right-10 -top-6 h-48 w-48 text-[#613399] opacity-[0.07]" />
          <CardHeader className="border-b pb-4">
            <CardTitle className="flex items-center gap-2 font-display text-lg text-[#150C33]">
              <Layers className="h-5 w-5 text-[#613399]" />
              Current Monthly Bracket
            </CardTitle>
            <CardDescription>Month: {currentMonthBracket.month} (Africa/Lagos timezone)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="rounded-2xl border border-[#E8E3F5] bg-[#F3EFFA]/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Active Marginal Rate</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-[#231651]">
                {currentMonthBracket.activeRatePct}%
              </p>
              <p className="mt-0.5 text-xs font-semibold text-[#613399]">{currentMonthBracket.activeLabel}</p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground font-medium">100% Paid Qualifying Students</span>
                <span className="font-mono font-bold text-[#150C33]">
                  {currentMonthBracket.qualifyingStudents}
                  {currentMonthBracket.nextBracketAt ? ` / ${currentMonthBracket.nextBracketAt}` : "+"}
                </span>
              </div>
              <Progress value={bracketProgressPct} className="h-2 rounded-full" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                {currentMonthBracket.nextBracketAt
                  ? `${currentMonthBracket.remainingToNextBracket} more fully paid student(s) this month to advance to the next marginal tier.`
                  : "You have unlocked the top 15% marginal commission bracket for this month!"}
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <Button variant="cta" size="sm" className="w-full rounded-xl" asChild>
                <Link href="/partner/brackets">View Bracket Breakdown</Link>
              </Button>
              <Button variant="outline" size="sm" className="w-full rounded-xl" asChild>
                <Link href="/partner/payouts">
                  <CheckCircle2 className="h-4 w-4 mr-1.5" />
                  Request Payout (Min ₦10,000)
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
