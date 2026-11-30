"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Building2, CalendarDays, CheckCircle2, Clock, Coins, Layers, TrendingUp } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { GrowthPathMotif, MotifLoadingState } from "@/components/brand/motifs"
import { MetricCard } from "@/components/skillup/metric-card"
import { useToast } from "@/hooks/use-toast"
import { useAuthStore } from "@/lib/store"
import type { MonthlyBracketReport } from "@/lib/partner/brackets"

function formatNgn(amount: number) {
  return `₦${Number(amount || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function formatMonthLabel(monthKey: string) {
  const [y, m] = monthKey.split("-").map(Number)
  if (!y || !m) return monthKey
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-NG", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
}

export default function PartnerBracketsPage() {
  const { token } = useAuthStore()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [report, setReport] = useState<(MonthlyBracketReport & { success?: boolean }) | null>(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await fetch("/api/partner/brackets", {
          credentials: "include",
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error || "Failed to load monthly bracket report")
        setReport(json)
      } catch (err: any) {
        toast({ title: "Error", description: err.message, variant: "destructive" })
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [token, toast])

  if (loading && !report) {
    return <MotifLoadingState label="Loading monthly bracket performance..." />
  }

  if (!report) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Unable to load monthly bracket breakdown right now.
        </CardContent>
      </Card>
    )
  }

  const currentMonthRow =
    report.monthlyHistory.find((m) => m.month === report.currentMonth) ?? report.monthlyHistory[0]
  const progress = report.progressToNextBracket

  return (
    <div className="mx-auto max-w-7xl space-y-6 sm:space-y-8 p-4 md:p-6 lg:p-8">
      {/* ================= ASCENSION HERO ================= */}
      <section className="relative overflow-hidden rounded-3xl bg-skillup-hero p-6 text-white shadow-[var(--shadow-lifted)] sm:p-8">
        <GrowthPathMotif className="pointer-events-none absolute inset-0 h-full w-full text-[#D6FFF6] opacity-[0.11]" />
        <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="mint" className="text-xs font-bold uppercase tracking-wider">
                {formatMonthLabel(report.currentMonth)}
              </Badge>
              <Badge variant="outline" className="border-white/25 text-white capitalize text-xs">
                Active Marginal Rate: {report.activeBracket.ratePct}%
              </Badge>
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl md:text-4xl">
              Monthly Marginal Commission Brackets
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#E8E3F5]/90">
              Brackets reset on the 1st of each calendar month (Africa/Lagos). Upgrading to 12.5% or 15% applies
              marginally to newly qualifying 100%-paid students in that bracket — prior learners remain locked at their
              earned rate.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="mint"
              size="lg"
              asChild
              className="min-h-11 rounded-2xl text-xs sm:text-sm font-semibold"
            >
              <Link href="/partner/students">
                <CheckCircle2 className="mr-1.5 h-4 w-4" />
                Inspect Student Roster
              </Link>
            </Button>
            <Button variant="outline-dark" size="lg" asChild className="min-h-11 rounded-2xl text-xs sm:text-sm">
              <Link href="/partner/earnings">
                <Coins className="mr-1.5 h-4 w-4" />
                Commission Ledger
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Primary KPI Row */}
      <section aria-label="Bracket Progression Metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Active Marginal Rate
            </CardTitle>
            <Layers className="h-4 w-4 text-[#613399]" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#231651]">{report.activeBracket.ratePct}%</div>
            <p className="mt-1 text-xs text-muted-foreground">
              Applies to qualifying student #{report.activeBracket.ordinalSlot} this month
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Qualifying Fully-Paid
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-[#0A5C4A]" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#0A5C4A]">
              {report.qualifyingStudentsThisMonth}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">100% cleared learners advancing this month's count</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Partially Paid (Pending)
            </CardTitle>
            <Clock className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-amber-600">
              {report.partiallyPaidAwaitingCompletionCount}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Proportional commission earned; count increments on final balance
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Month Net Commission
            </CardTitle>
            <Coins className="h-4 w-4 text-[#613399]" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#231651]">
              {formatNgn(currentMonthRow?.totalNetCommissionNgn ?? 0)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Referral + venue share after any reversals</p>
          </CardContent>
        </Card>
      </section>

      {/* Progress Toward Next Marginal Bracket */}
      <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
        <CardHeader className="border-b pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 font-display text-base text-[#150C33]">
                <TrendingUp className="h-4 w-4 text-[#613399]" />
                Progress Toward Next Marginal Bracket
              </CardTitle>
              <CardDescription>
                {progress.nextBracketRatePct !== null
                  ? `${progress.remainingToUnlock} more fully-paid student${progress.remainingToUnlock === 1 ? "" : "s"} needed to unlock ${progress.nextBracketRatePct}% starting at student #${progress.nextUnlockAtStudent}.`
                  : "Maximum 15% marginal bracket unlocked for all additional fully-paid learners this month."}
              </CardDescription>
            </div>
            <Badge variant="lavender" className="font-semibold">
              {progress.stageCapacity !== null
                ? `${progress.currentInStage} / ${progress.stageCapacity} slots in current stage`
                : `${report.qualifyingStudentsThisMonth} qualifying students (31+)`}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 pt-4">
          <Progress value={progress.progressPct} className="h-2.5 rounded-full" />
          <div className="flex justify-between text-xs text-muted-foreground font-medium">
            <span>Bracket 1: 1–10 (10%)</span>
            <span>Bracket 2: 11–30 (12.5%)</span>
            <span>Bracket 3: 31+ (15%)</span>
          </div>
        </CardContent>
      </Card>

      {/* Current Month Per-Bracket Breakdown */}
      <div className="grid gap-4 md:grid-cols-3">
        {report.currentMonthBrackets.map((tier) => {
          const isCurrentActive = Math.abs(report.activeBracket.ratePct - tier.ratePct) < 0.01
          return (
            <Card
              key={tier.bracketNumber}
              className={`rounded-2xl border-border bg-card shadow-[var(--shadow-soft)] transition-shadow ${
                isCurrentActive ? "border-[#613399]/60 ring-2 ring-[#613399]/20" : ""
              }`}
            >
              <CardHeader className="border-b pb-3">
                <div className="flex items-center justify-between">
                  <Badge variant={isCurrentActive ? "mint" : "outline"} className="font-medium">
                    Bracket {tier.bracketNumber} · {tier.rangeLabel}
                  </Badge>
                  <span className="font-display text-xl font-bold text-[#231651]">{tier.ratePct}%</span>
                </div>
                <CardTitle className="pt-2 font-display text-base text-[#150C33]">{tier.label}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-4 text-sm">
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="text-muted-foreground">Qualifying students</span>
                  <span className="font-semibold text-[#150C33]">{tier.qualifyingStudentsCount}</span>
                </div>
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="text-muted-foreground">Proportional deposit entries</span>
                  <span className="font-medium">{tier.depositOnlyEntriesCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Referral commission earned</span>
                  <span className="font-mono font-bold text-[#0A5C4A]">{formatNgn(tier.commissionEarnedNgn)}</span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Venue Partner Share Breakdown (D6) */}
      {report.venueShare.isVenuePartner ? (
        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="border-b pb-4">
            <CardTitle className="flex items-center gap-2 font-display text-base text-[#150C33]">
              <Building2 className="h-4 w-4 text-[#613399]" />
              Venue Partner Share ({report.venueShare.venueShareRatePct}% Career Readiness Hybrid/Physical)
            </CardTitle>
            <CardDescription>
              Tracked separately under `venue_share` inside the same wallet, covering physical/hybrid Career Readiness learners assigned to your approved SkillUp campus hubs.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 pt-4 md:grid-cols-3">
            <div className="rounded-xl border border-border/80 bg-slate-50/50 p-4">
              <p className="text-xs text-muted-foreground">Learners This Month</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#231651]">{report.venueShare.currentMonthVenueLearnersCount}</p>
            </div>
            <div className="rounded-xl border border-border/80 bg-slate-50/50 p-4">
              <p className="text-xs text-muted-foreground">Current Month Venue Share</p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#0A5C4A]">{formatNgn(report.venueShare.currentMonthVenueCommissionNgn)}</p>
            </div>
            <div className="rounded-xl border border-border/80 bg-slate-50/50 p-4">
              <p className="text-xs text-muted-foreground">All-Time Venue Share</p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#231651]">{formatNgn(report.venueShare.allTimeVenueCommissionNgn)}</p>
            </div>

            {report.venueShare.linkedCampuses.length > 0 ? (
              <div className="md:col-span-3 pt-2">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Linked Approved Campuses
                </p>
                <div className="flex flex-wrap gap-2">
                  {report.venueShare.linkedCampuses.map((c) => (
                    <Badge key={c.id} variant={c.isActive ? "mint" : "outline"}>
                      {c.name} ({c.city})
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      {/* Historical Monthly Summary Table */}
      <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)] overflow-hidden">
        <CardHeader className="border-b pb-4">
          <CardTitle className="flex items-center gap-2 font-display text-base text-[#150C33]">
            <CalendarDays className="h-4 w-4 text-[#613399]" />
            Historical Calendar-Month Bracket Summary
          </CardTitle>
          <CardDescription>
            Final 50% balance payments count toward the calendar month in which the final balance clears; prior monthly ledger rows remain immutable.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                  <th className="py-2.5 pr-4">Month</th>
                  <th className="py-2.5 pr-4">Qualifying Students</th>
                  <th className="py-2.5 pr-4">B1 / B2 / B3</th>
                  <th className="py-2.5 pr-4">Peak Rate</th>
                  <th className="py-2.5 pr-4">Referral Net</th>
                  <th className="py-2.5 pr-4">Venue Share</th>
                  <th className="py-2.5 pr-4">Reversed</th>
                  <th className="py-2.5 text-right">Total Net</th>
                </tr>
              </thead>
              <tbody>
                {report.monthlyHistory.map((row) => (
                  <tr key={row.month} className="border-b last:border-0">
                    <td className="py-3 pr-4 font-medium">
                      {formatMonthLabel(row.month)}
                      {row.month === report.currentMonth ? (
                        <Badge variant="outline" className="ml-2 text-[10px]">
                          Current
                        </Badge>
                      ) : null}
                    </td>
                    <td className="py-3 pr-4">{row.qualifyingStudentsCount}</td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      {row.bracket1Students} / {row.bracket2Students} / {row.bracket3Students}
                    </td>
                    <td className="py-3 pr-4">{row.peakRatePct}%</td>
                    <td className="py-3 pr-4">{formatNgn(row.referralCommissionNgn)}</td>
                    <td className="py-3 pr-4">{formatNgn(row.venueShareCommissionNgn)}</td>
                    <td className="py-3 pr-4 text-destructive">
                      {row.reversedCommissionNgn > 0 ? `-${formatNgn(row.reversedCommissionNgn)}` : "₦0.00"}
                    </td>
                    <td className="py-3 text-right font-semibold">{formatNgn(row.totalNetCommissionNgn)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
