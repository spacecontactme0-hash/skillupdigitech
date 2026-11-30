"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, CheckCircle2, Clock, GraduationCap, Search, Users } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { MotifLoadingState } from "@/components/brand/motifs"
import { useToast } from "@/hooks/use-toast"
import { useAuthStore } from "@/lib/store"
import { formatDate } from "@/lib/utils/format"

function formatNgn(amount: number) {
  return `₦${Number(amount || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export default function PartnerStudentsPage() {
  const { token } = useAuthStore()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [students, setStudents] = useState<any[]>([])
  const [counts, setCounts] = useState({ total: 0, unpaid: 0, partiallyPaid: 0, paid: 0 })
  const [statusFilter, setStatusFilter] = useState("all")
  const [search, setSearch] = useState("")

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const qs = new URLSearchParams()
        if (statusFilter !== "all") qs.set("status", statusFilter)
        if (search.trim()) qs.set("search", search.trim())
        const res = await fetch(`/api/partner/students?${qs.toString()}`, {
          credentials: "include",
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error || "Failed to load referred students")
        setStudents(json.students || [])
        setCounts(json.counts || { total: 0, unpaid: 0, partiallyPaid: 0, paid: 0 })
      } catch (err: any) {
        toast({ title: "Error", description: err.message, variant: "destructive" })
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [statusFilter, search, token, toast])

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
              Student Roster
            </Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[#231651] tracking-tight sm:text-3xl">
            Referred Students &amp; Instalment Progress
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Privacy-safe learner roster. Fully paid students advance your monthly marginal bracket volume and unlock
            higher commission tiers.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="rounded-xl">
            <Link href="/partner/brackets">Marginal Brackets</Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="rounded-xl">
            <Link href="/partner/earnings">Commission Ledger</Link>
          </Button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <section aria-label="Student Roster KPIs" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Attributed
            </CardTitle>
            <Users className="h-4 w-4 text-[#613399]" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#231651]">{counts.total}</div>
            <p className="mt-1 text-xs text-muted-foreground">Registered via your tracking links</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Unpaid / Free Trial
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-muted-foreground">{counts.unpaid}</div>
            <p className="mt-1 text-xs text-muted-foreground">Awaiting tuition deposit</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Partially Paid (50%)
            </CardTitle>
            <GraduationCap className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-amber-600">{counts.partiallyPaid}</div>
            <p className="mt-1 text-xs text-muted-foreground">Proportional deposit commission active</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Fully Paid (100%)
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-[#0A5C4A]" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#0A5C4A]">{counts.paid}</div>
            <p className="mt-1 text-xs text-muted-foreground">Counts toward monthly marginal bracket</p>
          </CardContent>
        </Card>
      </section>

      <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)] overflow-hidden">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b pb-4">
          <div>
            <CardTitle className="flex items-center gap-2 font-display text-lg text-[#150C33]">
              <Users className="h-5 w-5 text-[#613399]" />
              Attributed Learners Roster
            </CardTitle>
            <CardDescription>
              Privacy-safe student tracking with real-time tuition installment progress.
            </CardDescription>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Search referred students by name or reference"
                className="h-11 rounded-xl border-border pl-10"
                placeholder="Search student ref or name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-11 w-full rounded-xl border-border sm:w-48">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="registered">Registered</SelectItem>
                <SelectItem value="enrolled">Enrolled</SelectItem>
                <SelectItem value="payment_pending">Payment Pending</SelectItem>
                <SelectItem value="partially_paid">Partially Paid</SelectItem>
                <SelectItem value="paid">Fully Paid</SelectItem>
                <SelectItem value="commission_pending">Commission Pending</SelectItem>
                <SelectItem value="commission_earned">Commission Earned</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <MotifLoadingState label="Loading referred students..." />
          ) : students.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E8E3F5] bg-[#F8FAFB] p-8 text-center">
              <p className="text-sm font-semibold text-[#150C33]">No referred students found</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Share your referral link to begin tracking registrations, instalments, and commissions.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E8E3F5] text-xs uppercase text-muted-foreground">
                    <th className="py-3 pr-4">Learner</th>
                    <th className="py-3 pr-4">Programme / Course</th>
                    <th className="py-3 pr-4">Instalment Progress</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4">Commission</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E3F5]">
                  {students.map((s) => (
                    <tr key={s.attributionId}>
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-[#150C33]">{s.displayName}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {s.studentRef} &bull; {formatDate(new Date(s.registeredAt))}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="font-medium text-[#231651]">{s.programmeName}</p>
                        {s.courseTitle ? (
                          <p className="text-xs text-muted-foreground">{s.courseTitle}</p>
                        ) : null}
                      </td>
                      <td className="min-w-[200px] py-3.5 pr-4">
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-mono font-semibold text-[#0A5C4A]">
                              {formatNgn(s.amountReceivedNgn)}
                            </span>
                            <span className="text-muted-foreground">
                              / {formatNgn(s.totalTuitionNgn)} ({s.percentagePaid}%)
                            </span>
                          </div>
                          <Progress value={s.percentagePaid} className="h-1.5" />
                          {s.outstandingBalanceNgn > 0 ? (
                            <p className="text-[11px] text-amber-700">
                              Balance: {formatNgn(s.outstandingBalanceNgn)}
                            </p>
                          ) : null}
                        </div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <Badge variant="outline" className="capitalize">
                          {s.referralStatus.replace(/_/g, " ")}
                        </Badge>
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-xs">
                        <p className="font-bold text-[#150C33]">Accrued: {formatNgn(s.commissionAccruedNgn)}</p>
                        <p className="text-muted-foreground">
                          Pending: {formatNgn(s.commissionPendingNgn)} &bull; Avail: {formatNgn(s.commissionAvailableNgn)}
                        </p>
                        {s.commissionReversedNgn > 0 ? (
                          <p className="text-destructive">Reversed: -{formatNgn(s.commissionReversedNgn)}</p>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
