"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, CalendarCheck, CheckCircle2, Coins, Landmark, Loader2, ShieldCheck, Wallet } from "lucide-react"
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
import { Textarea } from "@/components/ui/textarea"
import { DigitalGridMotif, MotifLoadingState } from "@/components/brand/motifs"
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

export default function AdminPartnerPayoutsPage() {
  const { token } = useAuthStore()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [data, setData] = useState<any>(null)

  const [settleTarget, setSettleTarget] = useState<any>(null)
  const [settlementRef, setSettlementRef] = useState("")
  const [rejectTarget, setRejectTarget] = useState<any>(null)
  const [rejectAction, setRejectAction] = useState<"reject" | "fail">("reject")
  const [rejectionReason, setRejectionReason] = useState("")

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/partners/payouts", {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Failed to load payouts workspace")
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

  const callAction = async (url: string, payload: Record<string, unknown>, okMessage: string) => {
    setSaving(true)
    try {
      const res = await fetch(url, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Action failed")
      toast({ title: "Success", description: okMessage })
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
    return <MotifLoadingState label="Loading partner payouts and reconciliation..." />
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">Unable to load admin payouts workspace.</CardContent>
      </Card>
    )
  }

  const { reconciliation, payoutAccounts, payoutRequests } = data

  return (
    <div className="mx-auto max-w-7xl space-y-6 sm:space-y-8 p-4 md:p-6 lg:p-8">
      {/* ================= RECONCILIATION HERO ================= */}
      <section className="relative overflow-hidden rounded-3xl bg-skillup-hero p-6 text-white shadow-[var(--shadow-lifted)] sm:p-8">
        <DigitalGridMotif className="pointer-events-none absolute inset-0 h-full w-full text-[#D6FFF6] opacity-[0.09]" />
        <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <Badge variant="mint" className="text-xs font-bold uppercase tracking-wider">
                Financial Operations Console
              </Badge>
              <Badge
                variant={reconciliation.isReconciled ? "mint" : "destructive"}
                className="text-xs font-semibold"
              >
                {reconciliation.isReconciled ? "Ledger Reconciled 100%" : "Discrepancy Detected"}
              </Badge>
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl md:text-4xl">
              Partner Payouts &amp; Financial Reconciliation
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#E8E3F5]/90">
              Verify AES-256 encrypted partner bank accounts, compile scheduled monthly payout batches (D8a), and record
              immutable bank settlement references.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="mint"
              size="lg"
              disabled={saving}
              onClick={() =>
                void callAction(
                  "/api/admin/partners/payouts",
                  { action: "prepare_batch" },
                  "Prepared monthly payout batch for unbatched eligible requests.",
                )
              }
              className="min-h-11 rounded-2xl text-xs sm:text-sm font-semibold"
            >
              <CalendarCheck className="mr-1.5 h-4 w-4" />
              Prepare Monthly Batch
            </Button>
            <Button variant="outline-dark" size="lg" asChild className="min-h-11 rounded-2xl text-xs sm:text-sm">
              <Link href="/admin/partners">
                <ArrowLeft className="mr-1.5 h-4 w-4" />
                Partner Console
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Reconciliation KPIs */}
      <section aria-label="Reconciliation KPIs" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Net Earned (After Rev)
            </CardTitle>
            <Coins className="h-4 w-4 text-[#613399]" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#231651]">
              {formatNgn(reconciliation.netEarnedAfterReversalsNgn)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Gross: {formatNgn(reconciliation.grossEarnedNgn)} · Rev: -{formatNgn(reconciliation.reversedNgn)}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Available Wallet Balance
            </CardTitle>
            <Wallet className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#0A5C4A]">
              {formatNgn(reconciliation.availableNgn)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Pending release hold: {formatNgn(reconciliation.pendingNgn)}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              In-Flight Withdrawals
            </CardTitle>
            <ShieldCheck className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-amber-600">
              {formatNgn(reconciliation.withdrawalRequestedNgn)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Locked awaiting settlement verification</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Settled Transactions
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#231651]">
              {formatNgn(reconciliation.settledTransactionsNgn)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Discrepancy: {formatNgn(reconciliation.txToRequestDiscrepancyNgn)}
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Bank Account Verification Queue */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Landmark className="h-4 w-4 text-primary" />
            Partner Bank Payout Accounts (Decrypted Only for Settlement Verification)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {(payoutAccounts || []).length === 0 ? (
            <p className="text-sm text-muted-foreground">No partner payout accounts saved yet.</p>
          ) : (
            payoutAccounts.map((a: any) => (
              <div
                key={a.id}
                className="flex flex-col justify-between gap-3 rounded-lg border p-3.5 text-sm md:flex-row md:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-semibold">
                    <span>{a.partnerName || a.partnerCode}</span>
                    <Badge variant="outline">{a.partnerCode}</Badge>
                    <Badge
                      variant={
                        a.verificationStatus === "verified"
                          ? "default"
                          : a.verificationStatus === "rejected"
                            ? "destructive"
                            : "secondary"
                      }
                    >
                      {a.verificationStatus}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {a.bankName} ({a.bankCode}) · {a.accountName} · Account: {a.accountNumberForSettlement}
                  </div>
                </div>
                {a.verificationStatus === "pending" ? (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      disabled={saving}
                      onClick={() =>
                        void callAction(
                          "/api/admin/partners/payouts",
                          { action: "verify_account", accountId: a.id, decision: "verified" },
                          "Payout bank account verified.",
                        )
                      }
                    >
                      Verify Bank Account
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={saving}
                      onClick={() =>
                        void callAction(
                          "/api/admin/partners/payouts",
                          { action: "verify_account", accountId: a.id, decision: "rejected" },
                          "Payout bank account rejected.",
                        )
                      }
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

      {/* Withdrawal Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Withdrawal Requests & Settlement Recording</CardTitle>
          <CardDescription>
            Rejecting or failing a request releases locked funds back into the partner&apos;s available wallet.
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                <th className="py-2 pr-3">Partner</th>
                <th className="py-2 pr-3">Bank Details</th>
                <th className="py-2 pr-3">Requested</th>
                <th className="py-2 pr-3">Net Payable</th>
                <th className="py-2 pr-3">Batch / Status</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(payoutRequests || []).length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-muted-foreground">
                    No withdrawal requests submitted yet.
                  </td>
                </tr>
              ) : (
                payoutRequests.map((r: any) => {
                  const finalized = ["paid", "rejected", "failed"].includes(r.status)
                  return (
                    <tr key={r.id} className="border-b last:border-0">
                      <td className="py-3 pr-3">
                        <div className="font-semibold">{r.partnerName || r.partnerCode}</div>
                        <div className="text-xs text-muted-foreground">
                          {r.partnerCode} · {formatDate(new Date(r.requestedAt))}
                        </div>
                      </td>
                      <td className="py-3 pr-3 text-xs">
                        {r.bankSummary ? (
                          <>
                            <div className="font-medium">{r.bankSummary.bankName}</div>
                            <div className="text-muted-foreground">
                              {r.bankSummary.accountName} · {r.bankSummary.accountNumberForSettlement}
                            </div>
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="py-3 pr-3 font-medium">{formatNgn(r.requestedAmountNgn)}</td>
                      <td className="py-3 pr-3 font-semibold">{formatNgn(r.netPayableAmountNgn)}</td>
                      <td className="py-3 pr-3">
                        <div className="flex flex-wrap gap-1">
                          <Badge
                            variant={
                              r.status === "paid"
                                ? "default"
                                : r.status === "rejected" || r.status === "failed"
                                  ? "destructive"
                                  : "secondary"
                            }
                          >
                            {r.status}
                          </Badge>
                          {r.batchId ? <Badge variant="outline">{r.batchId}</Badge> : null}
                        </div>
                        {r.settlementTransaction ? (
                          <div className="mt-1 text-xs text-muted-foreground">
                            Ref: {r.settlementTransaction.settlementReference}
                          </div>
                        ) : null}
                      </td>
                      <td className="py-3 text-right">
                        {!finalized ? (
                          <div className="flex justify-end gap-1.5">
                            {r.status === "requested" ? (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={saving}
                                onClick={() =>
                                  void callAction(
                                    `/api/admin/partners/payouts/${r.id}/decision`,
                                    { action: "approve" },
                                    "Withdrawal approved.",
                                  )
                                }
                              >
                                Approve
                              </Button>
                            ) : null}
                            <Button
                              size="sm"
                              disabled={saving}
                              onClick={() => {
                                setSettleTarget(r)
                                setSettlementRef("")
                              }}
                            >
                              Record Settlement
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              disabled={saving}
                              onClick={() => {
                                setRejectTarget(r)
                                setRejectAction("reject")
                                setRejectionReason("")
                              }}
                            >
                              Reject
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">Finalized</span>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Settlement Dialog */}
      <Dialog open={Boolean(settleTarget)} onOpenChange={(o) => !o && setSettleTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Manual Bank Settlement</DialogTitle>
            <DialogDescription>
              Settling {formatNgn(settleTarget?.netPayableAmountNgn || 0)} for {settleTarget?.partnerCode}. Enter the bank transfer session/receipt reference.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Bank Settlement Reference</Label>
              <Input
                value={settlementRef}
                onChange={(e) => setSettlementRef(e.target.value)}
                placeholder="e.g. NIP-20261129-00412"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSettleTarget(null)}>
              Cancel
            </Button>
            <Button
              disabled={saving || settlementRef.trim().length < 4}
              onClick={async () => {
                const ok = await callAction(
                  `/api/admin/partners/payouts/${settleTarget.id}/decision`,
                  { action: "settle", settlementReference: settlementRef.trim(), settlementChannel: "bank_transfer" },
                  "Manual bank settlement recorded and ledger updated.",
                )
                if (ok) setSettleTarget(null)
              }}
            >
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Confirm Paid
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject / Fail Dialog */}
      <Dialog open={Boolean(rejectTarget)} onOpenChange={(o) => !o && setRejectTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject / Fail Payout Request</DialogTitle>
            <DialogDescription>
              Releasing {formatNgn(rejectTarget?.requestedAmountNgn || 0)} back to {rejectTarget?.partnerCode}&apos;s available wallet.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Reason (Min 5 chars)</Label>
              <Textarea value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={saving || rejectionReason.trim().length < 5}
              onClick={async () => {
                const ok = await callAction(
                  `/api/admin/partners/payouts/${rejectTarget.id}/decision`,
                  { action: rejectAction, rejectionReason: rejectionReason.trim() },
                  "Payout rejected and balance restored.",
                )
                if (ok) setRejectTarget(null)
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
