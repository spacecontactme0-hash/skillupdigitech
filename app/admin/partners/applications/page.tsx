"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  Handshake,
  Loader2,
  MessageSquare,
  Search,
  XCircle,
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
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { useAuthStore } from "@/lib/store"
import { formatDate } from "@/lib/utils/format"

interface PartnerApplicationRecord {
  id: string
  applicantName: string
  email: string
  phone: string
  entityType: string
  organisationName?: string | null
  partnerCategory: string
  requestedModels: string[]
  city: string
  state: string
  audienceDescription: string
  marketingChannels: string[]
  reason: string
  experience?: string | null
  venueDetails?: Record<string, any> | null
  status: string
  internalNotes?: string | null
  applicantFeedbackRequest?: string | null
  rejectionReason?: string | null
  createdAt: string
}

const STATUS_BADGE: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  submitted: "secondary",
  under_review: "outline",
  additional_info_required: "outline",
  approved: "default",
  rejected: "destructive",
  suspended: "destructive",
}

export default function AdminPartnerApplicationsPage() {
  const { token } = useAuthStore()
  const { toast } = useToast()

  const [applications, setApplications] = useState<PartnerApplicationRecord[]>([])
  const [summary, setSummary] = useState({
    total: 0,
    submitted: 0,
    underReview: 0,
    additionalInfoRequired: 0,
    approved: 0,
    rejected: 0,
  })
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")

  const [selected, setSelected] = useState<PartnerApplicationRecord | null>(null)
  const [internalNotes, setInternalNotes] = useState("")
  const [feedbackRequest, setFeedbackRequest] = useState("")
  const [rejectionReason, setRejectionReason] = useState("")
  const [submittingAction, setSubmittingAction] = useState<string | null>(null)

  const loadApplications = async (status = statusFilter, search = searchQuery) => {
    setLoading(true)
    try {
      const qs = new URLSearchParams()
      if (status !== "all") qs.set("status", status)
      if (search.trim()) qs.set("search", search.trim())

      const res = await fetch(`/api/admin/partners/applications?${qs.toString()}`, {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to load partner applications")

      setApplications(data.applications || [])
      setSummary(
        data.summary || {
          total: 0,
          submitted: 0,
          underReview: 0,
          additionalInfoRequired: 0,
          approved: 0,
          rejected: 0,
        },
      )
    } catch (err: any) {
      toast({
        title: "Failed to load applications",
        description: err.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadApplications(statusFilter, searchQuery)
  }, [statusFilter, token])

  const openReviewModal = (app: PartnerApplicationRecord) => {
    setSelected(app)
    setInternalNotes(app.internalNotes || "")
    setFeedbackRequest(app.applicantFeedbackRequest || "")
    setRejectionReason(app.rejectionReason || "")
  }

  const handleReviewAction = async (
    action: "mark_under_review" | "request_info" | "approve" | "reject",
  ) => {
    if (!selected) return

    if (action === "request_info" && !feedbackRequest.trim()) {
      toast({
        title: "Clarification message required",
        description: "Enter what additional information is needed from the applicant.",
        variant: "destructive",
      })
      return
    }
    if (action === "reject" && !rejectionReason.trim()) {
      toast({
        title: "Rejection reason required",
        description: "Provide a clear reason before rejecting this application.",
        variant: "destructive",
      })
      return
    }

    setSubmittingAction(action)
    try {
      const res = await fetch(`/api/admin/partners/applications/${selected.id}/review`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          action,
          internalNotes,
          feedbackRequest: action === "request_info" ? feedbackRequest : undefined,
          rejectionReason: action === "reject" ? rejectionReason : undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Action failed")

      toast({
        title:
          action === "approve"
            ? `Partner Approved (${data.profile?.partnerCode || "Provisioned"})`
            : "Application Updated",
        description:
          action === "approve"
            ? "Partner account, referral link, and Brevo onboarding email provisioned."
            : `Application status set to ${data.application?.status?.replace(/_/g, " ")}.`,
      })
      setSelected(null)
      await loadApplications(statusFilter, searchQuery)
    } catch (err: any) {
      toast({
        title: "Review action failed",
        description: err.message,
        variant: "destructive",
      })
    } finally {
      setSubmittingAction(null)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 sm:space-y-8 p-4 md:p-6 lg:p-8">
      {/* Subpage Governance Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin/partners"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Partner Console
            </Link>
            <span className="text-muted-foreground/40">•</span>
            <Badge variant="lavender" className="text-[11px] font-semibold uppercase tracking-wider">
              Vetting Queue
            </Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[#231651] tracking-tight sm:text-3xl">
            Partner Applications Review
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Review incoming Referral, Venue, and Institutional partner applications. Approved applicants receive portal
            access, an immutable referral code, and Brevo welcome onboarding.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm" className="rounded-xl">
            <Link href="/admin/partners">
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Back to Overview
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="rounded-xl">
            <Link href="/admin/partners/payouts">Payout Disbursements</Link>
          </Button>
        </div>
      </div>

      {/* Summary KPIs */}
      <section aria-label="Application Vetting KPIs" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Applications
            </CardTitle>
            <Handshake className="h-4 w-4 text-[#613399]" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#231651]">{summary.total}</div>
            <p className="mt-1 text-xs text-muted-foreground">All historical applicants</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Submitted New
            </CardTitle>
            <Clock className="h-4 w-4 text-[#613399]" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#613399]">{summary.submitted}</div>
            <p className="mt-1 text-xs text-muted-foreground">Pending initial screening</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Under Review / Info
            </CardTitle>
            <Eye className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-amber-600">
              {summary.underReview + summary.additionalInfoRequired}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">In active dialog with candidate</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Approved Active
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-[#0A5C4A]" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-[#0A5C4A]">{summary.approved}</div>
            <p className="mt-1 text-xs text-muted-foreground">Active in partner directory</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Rejected
            </CardTitle>
            <XCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-extrabold text-destructive">{summary.rejected}</div>
            <p className="mt-1 text-xs text-muted-foreground">Ineligible or duplicate submissions</p>
          </CardContent>
        </Card>
      </section>

      {/* Filters */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search by applicant, organisation, email, city, or state"
              className="pl-9"
              placeholder="Search by applicant, organisation, email, city, or state..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void loadApplications(statusFilter, searchQuery)
              }}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-56">
              <SelectValue placeholder="Filter status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="submitted">Submitted</SelectItem>
              <SelectItem value="under_review">Under Review</SelectItem>
              <SelectItem value="additional_info_required">Additional Info Required</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => void loadApplications(statusFilter, searchQuery)}>
            Search
          </Button>
        </CardContent>
      </Card>

      {/* Queue */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Handshake className="h-5 w-5 text-[#613399]" />
            Application Queue ({applications.length})
          </CardTitle>
          <CardDescription>Click Review to inspect full application details and take action.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading partner applications...
            </div>
          ) : applications.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No partner applications match the current filter.
            </p>
          ) : (
            <div className="space-y-3">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col gap-3 rounded-xl border border-[#E8E3F5] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-[#150C33]">{app.applicantName}</p>
                      {app.organisationName ? (
                        <Badge variant="outline">{app.organisationName}</Badge>
                      ) : null}
                      <Badge variant={STATUS_BADGE[app.status] || "secondary"} className="capitalize">
                        {app.status.replace(/_/g, " ")}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {app.email} &bull; {app.phone} &bull; {app.city}, {app.state}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <Badge variant="secondary" className="text-[11px] capitalize">
                        {app.entityType}
                      </Badge>
                      <Badge variant="secondary" className="text-[11px] capitalize">
                        {app.partnerCategory.replace(/_/g, " ")}
                      </Badge>
                      {app.requestedModels.map((m) => (
                        <Badge key={m} variant="outline" className="text-[11px] capitalize">
                          {m}
                        </Badge>
                      ))}
                      <span className="ml-1 text-[11px] text-muted-foreground">
                        Applied {formatDate(new Date(app.createdAt))}
                      </span>
                    </div>
                  </div>
                  <Button variant="cta" size="sm" onClick={() => openReviewModal(app)}>
                    <Eye className="h-4 w-4" />
                    Review
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog open={Boolean(selected)} onOpenChange={(open) => (!open ? setSelected(null) : null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <span>{selected.applicantName}</span>
                  <Badge variant={STATUS_BADGE[selected.status] || "secondary"} className="capitalize">
                    {selected.status.replace(/_/g, " ")}
                  </Badge>
                </DialogTitle>
                <DialogDescription>
                  {selected.email} &bull; {selected.phone} &bull; {selected.city}, {selected.state}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-sm">
                <div className="grid gap-3 rounded-xl border bg-muted/30 p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted-foreground">Entity &amp; Category</p>
                    <p className="font-medium capitalize">
                      {selected.entityType} — {selected.partnerCategory.replace(/_/g, " ")}
                    </p>
                    {selected.organisationName ? (
                      <p className="text-xs text-muted-foreground">Org: {selected.organisationName}</p>
                    ) : null}
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Requested Models</p>
                    <p className="font-medium capitalize">{selected.requestedModels.join(", ")}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Audience Reach</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm">{selected.audienceDescription}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Marketing Channels</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {selected.marketingChannels.map((c) => (
                      <Badge key={c} variant="secondary">
                        {c}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Reason for Partnering</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm">{selected.reason}</p>
                </div>

                {selected.experience ? (
                  <div>
                    <p className="text-xs font-semibold uppercase text-muted-foreground">Relevant Experience</p>
                    <p className="mt-1 whitespace-pre-wrap text-sm">{selected.experience}</p>
                  </div>
                ) : null}

                {selected.venueDetails ? (
                  <div className="rounded-xl border border-[#E8E3F5] bg-[#F8FAFB] p-3.5 text-xs">
                    <p className="font-semibold text-[#231651]">Venue Details</p>
                    <p className="mt-1">Address: {selected.venueDetails.venueAddress || "—"}</p>
                    <p>Capacity: {selected.venueDetails.seatingCapacity ?? "—"}</p>
                    <p>
                      Power Backup: {selected.venueDetails.hasPowerBackup ? "Yes" : "No"} &bull; Reliable Internet:{" "}
                      {selected.venueDetails.hasReliableInternet ? "Yes" : "No"}
                    </p>
                  </div>
                ) : null}

                <div className="space-y-2">
                  <Label htmlFor="internalNotes">Internal Admin Notes (Not visible to applicant)</Label>
                  <Textarea
                    id="internalNotes"
                    rows={2}
                    value={internalNotes}
                    onChange={(e) => setInternalNotes(e.target.value)}
                    placeholder="Verification notes, call summary, or venue assessment..."
                  />
                </div>

                {selected.status !== "approved" ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="feedbackRequest">Request Additional Info Message</Label>
                      <Textarea
                        id="feedbackRequest"
                        rows={2}
                        value={feedbackRequest}
                        onChange={(e) => setFeedbackRequest(e.target.value)}
                        placeholder="Required if clicking Request Info..."
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="rejectionReason">Rejection Reason</Label>
                      <Textarea
                        id="rejectionReason"
                        rows={2}
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="Required if clicking Reject..."
                      />
                    </div>
                  </div>
                ) : null}
              </div>

              <DialogFooter className="flex flex-wrap gap-2 pt-2">
                {selected.status !== "approved" ? (
                  <>
                    <Button
                      variant="outline"
                      disabled={Boolean(submittingAction)}
                      onClick={() => void handleReviewAction("mark_under_review")}
                    >
                      <Clock className="h-4 w-4" />
                      Under Review
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={Boolean(submittingAction)}
                      onClick={() => void handleReviewAction("request_info")}
                    >
                      <MessageSquare className="h-4 w-4" />
                      Request Info
                    </Button>
                    <Button
                      variant="destructive"
                      disabled={Boolean(submittingAction)}
                      onClick={() => void handleReviewAction("reject")}
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </Button>
                    <Button
                      variant="cta"
                      disabled={Boolean(submittingAction)}
                      onClick={() => void handleReviewAction("approve")}
                    >
                      {submittingAction === "approve" ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                      Approve &amp; Provision Partner
                    </Button>
                  </>
                ) : (
                  <Button variant="outline" onClick={() => setSelected(null)}>
                    Close
                  </Button>
                )}
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
