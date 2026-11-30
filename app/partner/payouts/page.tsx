"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AlertTriangle, ArrowLeft, Building2, CheckCircle2, Clock, Coins, Landmark, Loader2, ShieldCheck, Wallet } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { MotifLoadingState } from "@/components/brand/motifs"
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

export default function PartnerPayoutsPage() {
  const { token } = useAuthStore()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [savingAccount, setSavingAccount] = useState(false)
  const [submittingWithdrawal, setSubmittingWithdrawal] = useState(false)
  const [data, setData] = useState<any>(null)

  const [bankName, setBankName] = useState("")
  const [bankCode, setBankCode] = useState("")
  const [accountName, setAccountName] = useState("")
  const [accountNumber, setAccountNumber] = useState("")

  const [requestedAmountNgn, setRequestedAmountNgn] = useState("10000")
  const [partnerNote, setPartnerNote] = useState("")

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/partner/payouts", {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Failed to load payouts")
      setData(json)
      if (json.payoutAccount) {
        setBankName((prev) => prev || json.payoutAccount.bankName)
        setBankCode((prev) => prev || json.payoutAccount.bankCode)
        setAccountName((prev) => prev || json.payoutAccount.accountName)
      }
      if (json.wallet?.availableNgn >= json.settings?.minPayoutNgn) {
        setRequestedAmountNgn(String(Math.floor(json.wallet.availableNgn)))
      }
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [token])

  const saveAccount = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingAccount(true)
    try {
      const res = await fetch("/api/partner/payout-account", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ bankName, bankCode, accountName, accountNumber }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Failed to save bank account")
      toast({
        title: "Payout account saved",
        description: `Account ending in ${json.account.accountNumberLast4} encrypted and queued for verification.`,
      })
      setAccountNumber("")
      await load()
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setSavingAccount(false)
    }
  }

  const submitWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmittingWithdrawal(true)
    try {
      const res = await fetch("/api/partner/payouts", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          requestedAmountNgn: Number(requestedAmountNgn),
          partnerNote,
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Withdrawal request rejected")
      toast({
        title: "Withdrawal submitted",
        description: `Request for ${formatNgn(Number(requestedAmountNgn))} submitted for batch/admin approval.`,
      })
      setPartnerNote("")
      await load()
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setSubmittingWithdrawal(false)
    }
  }

  if (loading && !data) {
    return <MotifLoadingState label="Loading partner wallet and payouts..." />
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">Unable to load payout details.</CardContent>
      </Card>
    )
  }

  const { wallet, settings, payoutAccount, kycStatus, partnerStatus, requests, transactions } = data
  const minPayout = settings.minPayoutNgn || 10000
  const kycOk = !settings.kycRequiredForPayout || kycStatus === "verified"
  const bankOk = payoutAccount?.verificationStatus === "verified"
  const canWithdraw = partnerStatus === "active" && kycOk && bankOk && wallet.availableNgn >= minPayout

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
              Settlement Operations
            </Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[#231651] tracking-tight sm:text-3xl">
            Partner Payouts &amp; Wallet
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Manage your AES-256 encrypted settlement bank account, submit commission withdrawal requests, and track
            disbursement history.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={bankOk ? "mint" : "outline"}
            className="text-xs font-semibold uppercase tracking-wider px-3 py-1"
          >
            Bank: {payoutAccount?.verificationStatus || "not_configured"}
          </Badge>
        </div>
      </div>

      {!kycOk || !bankOk ? (
        <Alert className="rounded-2xl border-amber-200 bg-amber-50/50 p-5 shadow-[var(--shadow-soft)]">
          <AlertTriangle className="h-5 w-5 text-amber-600" />
          <AlertTitle className="font-display font-bold text-amber-900">Payout Verification Checklist</AlertTitle>
          <AlertDescription className="mt-1 text-xs text-amber-800 leading-relaxed">
            {!kycOk ? `KYC status is currently "${kycStatus}". Verified KYC is required before withdrawal. ` : ""}
            {!bankOk
              ? `Bank payout account status is "${payoutAccount?.verificationStatus || "not_submitted"}". Save a valid NUBAN account below for verification.`
              : ""}
          </AlertDescription>
        </Alert>
      ) : null}

      {/* Primary KPI Grid */}
      <section aria-label="Wallet Overview KPIs" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Available to Withdraw
            </CardTitle>
            <Wallet className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#0A5C4A]">
              {formatNgn(wallet.availableNgn)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Minimum payout: {formatNgn(minPayout)}</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              In-Flight Requests
            </CardTitle>
            <Clock className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-amber-600">
              {formatNgn(wallet.withdrawalRequestedNgn)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Pending review or scheduled batch</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Paid Out
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-[#231651]" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#231651]">
              {formatNgn(wallet.paidOutNgn)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Settled bank transfers</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Pending / Accrued
            </CardTitle>
            <Coins className="h-4 w-4 text-[#613399]" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#231651]">
              {formatNgn(wallet.pendingNgn)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Total accrued: {formatNgn(wallet.accruedNgn)}</p>
          </CardContent>
        </Card>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Request Withdrawal */}
        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="border-b pb-4">
            <CardTitle className="flex items-center gap-2 font-display text-base text-[#150C33]">
              <Wallet className="h-4 w-4 text-[#613399]" />
              Request Commission Withdrawal
            </CardTitle>
            <CardDescription>
              Minimum {formatNgn(minPayout)}. Requests lock available funds immediately; failed or rejected requests restore your balance.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submitWithdrawal} className="space-y-4">
              <div>
                <Label htmlFor="req-amount">Withdrawal Amount (NGN)</Label>
                <Input
                  id="req-amount"
                  type="number"
                  min={minPayout}
                  step="100"
                  value={requestedAmountNgn}
                  onChange={(e) => setRequestedAmountNgn(e.target.value)}
                  required
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Fee: {formatNgn(settings.transferFeeNgn)} · Withholding tax: {settings.withholdingTaxPct}%
                </p>
              </div>
              <div>
                <Label htmlFor="partner-note">Note for Finance (Optional)</Label>
                <Textarea
                  id="partner-note"
                  rows={2}
                  value={partnerNote}
                  onChange={(e) => setPartnerNote(e.target.value)}
                  placeholder="Optional reference note..."
                />
              </div>
              <Button type="submit" disabled={!canWithdraw || submittingWithdrawal} className="w-full">
                {submittingWithdrawal ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {canWithdraw ? "Submit Withdrawal Request" : "Complete Checklist & Min ₦10,000 Balance"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Encrypted Bank Payout Account */}
        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="border-b pb-4">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 font-display text-base text-[#150C33]">
                <Landmark className="h-4 w-4 text-[#613399]" />
                Nominated Bank Payout Account
              </CardTitle>
              {payoutAccount ? (
                <Badge
                  variant={
                    payoutAccount.verificationStatus === "verified"
                      ? "default"
                      : payoutAccount.verificationStatus === "rejected"
                        ? "destructive"
                        : "secondary"
                  }
                >
                  {payoutAccount.verificationStatus}
                </Badge>
              ) : null}
            </div>
            <CardDescription>
              Account numbers are encrypted at rest with AES-256-GCM; only the last 4 digits are displayed.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {payoutAccount ? (
              <div className="rounded-lg border bg-muted/40 p-3 text-sm">
                <div className="font-semibold">{payoutAccount.bankName}</div>
                <div className="text-xs text-muted-foreground">
                  {payoutAccount.accountName} · {payoutAccount.maskedAccountNumber} (Code: {payoutAccount.bankCode})
                </div>
              </div>
            ) : null}

            <form onSubmit={saveAccount} className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="bank-name">Bank Name</Label>
                <Input
                  id="bank-name"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="e.g. GTBank / Access Bank"
                  required
                />
              </div>
              <div>
                <Label htmlFor="bank-code">CBN Bank Code</Label>
                <Input
                  id="bank-code"
                  value={bankCode}
                  onChange={(e) => setBankCode(e.target.value)}
                  placeholder="e.g. 058"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="acct-name">Account Holder / Organisation Name</Label>
                <Input
                  id="acct-name"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="acct-number">10-Digit NUBAN Account Number</Label>
                <Input
                  id="acct-number"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="Enter new 10-digit account number"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" variant="outline" disabled={savingAccount} className="w-full">
                  {savingAccount ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
                  Encrypt & Save Payout Account
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Withdrawal Requests History */}
      <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)] overflow-hidden">
        <CardHeader className="border-b pb-4">
          <CardTitle className="font-display text-base text-[#150C33]">Withdrawal Requests &amp; Settlement History</CardTitle>
          <CardDescription>All withdrawal requests and bank settlement reference records.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                <th className="py-2 pr-3">Requested At</th>
                <th className="py-2 pr-3">Batch</th>
                <th className="py-2 pr-3">Requested</th>
                <th className="py-2 pr-3">Deductions</th>
                <th className="py-2 pr-3">Net Payable</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 text-right">Notes / Reference</th>
              </tr>
            </thead>
            <tbody>
              {(requests || []).length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-4 text-center text-muted-foreground">
                    No withdrawal requests submitted yet.
                  </td>
                </tr>
              ) : (
                requests.map((r: any) => {
                  const tx = (transactions || []).find((t: any) => t.payoutRequestId === r.id)
                  return (
                    <tr key={r.id} className="border-b last:border-0">
                      <td className="py-2.5 pr-3 text-xs">{formatDate(new Date(r.requestedAt))}</td>
                      <td className="py-2.5 pr-3 text-xs text-muted-foreground">{r.batchId || "Individual"}</td>
                      <td className="py-2.5 pr-3 font-medium">{formatNgn(r.requestedAmountNgn)}</td>
                      <td className="py-2.5 pr-3 text-xs text-muted-foreground">
                        {formatNgn(r.feeDeductedNgn + r.taxWithheldNgn)}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold">{formatNgn(r.netPayableAmountNgn)}</td>
                      <td className="py-2.5 pr-3">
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
                      </td>
                      <td className="py-2.5 text-right text-xs text-muted-foreground">
                        {tx
                          ? `Ref: ${tx.settlementReference}`
                          : r.rejectionReason || r.partnerNote || "—"}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
