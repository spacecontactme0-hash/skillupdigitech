"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, CheckCircle2, Clock, Coins, Flag, Loader2, RotateCcw, Wallet } from "lucide-react"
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
import { Textarea } from "@/components/ui/textarea"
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

export default function PartnerEarningsPage() {
  const { token } = useAuthStore()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any>(null)
  const [disputeEntry, setDisputeEntry] = useState<any>(null)
  const [disputeNote, setDisputeNote] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/partner/earnings", {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Failed to load earnings")
      setData(json)
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [token])

  const submitDispute = async () => {
    if (!disputeEntry || disputeNote.trim().length < 10) {
      toast({
        title: "Description required",
        description: "Enter at least 10 characters explaining the statement discrepancy.",
        variant: "destructive",
      })
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch(`/api/partner/earnings/${disputeEntry.id}/dispute`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ disputeNote }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Failed to submit dispute")
      toast({ title: "Dispute Submitted", description: "Our finance & partnerships team will review this entry." })
      setDisputeEntry(null)
      setDisputeNote("")
      await load()
    } catch (err: any) {
      toast({ title: "Dispute failed", description: err.message, variant: "destructive" })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading || !data) {
    return (
      <div className="p-6 md:p-8">
        <MotifLoadingState label="Loading commission ledger..." />
      </div>
    )
  }

  const { wallet, disputeWindowDays, entries } = data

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
              Financial Ledger
            </Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[#231651] tracking-tight sm:text-3xl">
            Commission Earnings &amp; Ledger
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Immutable financial audit ledger of accrued, locked, available, and settled commission payouts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="cta" size="sm" className="rounded-xl font-semibold">
            <Link href="/partner/payouts">
              <Wallet className="mr-1.5 h-4 w-4" />
              Request Withdrawal
            </Link>
          </Button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <section aria-label="Wallet Breakdown KPIs" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Accrued
            </CardTitle>
            <Coins className="h-4 w-4 text-[#613399]" />
          </CardHeader>
          <CardContent>
            <div className="font-mono text-xl font-bold text-[#150C33]">{formatNgn(wallet.accruedNgn)}</div>
            <p className="mt-1 text-[11px] text-muted-foreground">Lifetime gross earned</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Pending Hold
            </CardTitle>
            <Clock className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="font-mono text-xl font-bold text-amber-700">{formatNgn(wallet.pendingNgn)}</div>
            <p className="mt-1 text-[11px] text-muted-foreground">14-day lockup buffer</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Available
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-[#0A5C4A]" />
          </CardHeader>
          <CardContent>
            <div className="font-mono text-xl font-bold text-[#0A5C4A]">{formatNgn(wallet.availableNgn)}</div>
            <p className="mt-1 text-[11px] text-muted-foreground">Eligible for payout</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              In-Flight
            </CardTitle>
            <Wallet className="h-4 w-4 text-[#613399]" />
          </CardHeader>
          <CardContent>
            <div className="font-mono text-xl font-bold text-[#613399]">
              {formatNgn(wallet.withdrawalRequestedNgn)}
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">Awaiting batch transfer</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Paid Out
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-[#231651]" />
          </CardHeader>
          <CardContent>
            <div className="font-mono text-xl font-bold text-[#231651]">{formatNgn(wallet.paidOutNgn)}</div>
            <p className="mt-1 text-[11px] text-muted-foreground">Disbursed to bank</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Reversed
            </CardTitle>
            <RotateCcw className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="font-mono text-xl font-bold text-destructive">{formatNgn(wallet.reversedNgn)}</div>
            <p className="mt-1 text-[11px] text-muted-foreground">Refunds &amp; chargebacks</p>
          </CardContent>
        </Card>
      </section>

      <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)] overflow-hidden">
        <CardHeader className="border-b pb-4">
          <CardTitle className="flex items-center gap-2 font-display text-lg text-[#150C33]">
            <Coins className="h-5 w-5 text-[#613399]" />
            Immutable Commission Ledger ({entries.length})
          </CardTitle>
          <CardDescription>
            Audit statements and dispute resolution windows ({disputeWindowDays} days from transaction event).
          </CardDescription>
        </CardHeader>
        <CardContent>
          {entries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E8E3F5] bg-[#F8FAFB] p-8 text-center">
              <p className="text-sm font-semibold text-[#150C33]">No commission entries yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Commissions appear automatically once a referred student&apos;s payment clears.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E8E3F5] text-xs uppercase text-muted-foreground">
                    <th className="py-3 pr-3">Date</th>
                    <th className="py-3 pr-3">Learner</th>
                    <th className="py-3 pr-3">Category / Ref</th>
                    <th className="py-3 pr-3">Cleared Tuition</th>
                    <th className="py-3 pr-3">Rate</th>
                    <th className="py-3 pr-3">Commission</th>
                    <th className="py-3 pr-3">Status</th>
                    <th className="py-3">Dispute</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E3F5]">
                  {entries.map((e: any) => (
                    <tr key={e.id}>
                      <td className="py-3 pr-3 text-xs">{formatDate(new Date(e.calculatedAt))}</td>
                      <td className="py-3 pr-3">
                        <p className="font-medium">{e.studentDisplayName}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">{e.studentRef}</p>
                      </td>
                      <td className="py-3 pr-3 text-xs">
                        <Badge variant="secondary" className="capitalize">
                          {e.entryCategory.replace(/_/g, " ")}
                        </Badge>
                        <p className="mt-1 font-mono text-[11px] text-muted-foreground">{e.paymentReference}</p>
                      </td>
                      <td className="py-3 pr-3 font-mono text-xs">{formatNgn(e.eligiblePaymentAmountNgn)}</td>
                      <td className="py-3 pr-3 font-mono text-xs">{e.commissionRatePct}%</td>
                      <td
                        className={`py-3 pr-3 font-mono text-xs font-bold ${
                          e.commissionAmountNgn < 0 ? "text-destructive" : "text-[#0A5C4A]"
                        }`}
                      >
                        {formatNgn(e.commissionAmountNgn)}
                      </td>
                      <td className="py-3 pr-3">
                        <Badge variant={e.status === "reversed" ? "destructive" : "outline"} className="capitalize">
                          {e.status.replace(/_/g, " ")}
                        </Badge>
                      </td>
                      <td className="py-3">
                        {e.disputeStatus !== "none" ? (
                          <Badge variant="secondary" className="capitalize">
                            {e.disputeStatus}
                          </Badge>
                        ) : e.canDispute ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setDisputeEntry(e)
                              setDisputeNote("")
                            }}
                          >
                            <Flag className="h-3.5 w-3.5" />
                            Dispute
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={Boolean(disputeEntry)} onOpenChange={(open) => (!open ? setDisputeEntry(null) : null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Flag Statement Discrepancy</DialogTitle>
            <DialogDescription>
              Raise a dispute within {disputeWindowDays} days for payment reference{" "}
              <span className="font-mono">{disputeEntry?.paymentReference}</span>.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            rows={4}
            value={disputeNote}
            onChange={(e) => setDisputeNote(e.target.value)}
            placeholder="Describe the discrepancy (e.g. expected tuition or bracket calculation)..."
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDisputeEntry(null)}>
              Cancel
            </Button>
            <Button variant="cta" disabled={submitting} onClick={() => void submitDispute()}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit Dispute"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
