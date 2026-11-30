"use client"

import { useEffect, useState, useMemo } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Search,
  XCircle,
  Eye,
  Check,
  X,
  CreditCard,
  RefreshCw,
  Sparkles,
  FileText,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { MotifLoadingState } from "@/components/brand/motifs"
import { AdminStatRow } from "@/components/admin/AdminStatRow"
import { AdminFilterBar } from "@/components/admin/AdminFilterBar"

export default function AdminScholarshipsPage() {
  const [scholarships, setScholarships] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  // Modal State
  const [selectedItem, setSelectedItem] = useState<any | null>(null)
  const [actionType, setActionType] = useState<"approve" | "reject" | "view" | null>(null)
  const [reviewNotes, setReviewNotes] = useState("")
  const [submittingAction, setSubmittingAction] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const loadScholarships = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/scholarships", { credentials: "include" })
      const data = await res.json()
      if (res.ok && data.scholarships) {
        setScholarships(data.scholarships)
      }
    } catch (err) {
      console.error("Failed to load scholarships:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadScholarships()
  }, [])

  const filteredItems = useMemo(() => {
    return scholarships.filter((item) => {
      const matchesStatus =
        statusFilter === "all" || item.scholarship.status === statusFilter

      const q = searchQuery.toLowerCase().trim()
      const matchesSearch =
        !q ||
        item.student?.name?.toLowerCase().includes(q) ||
        item.student?.email?.toLowerCase().includes(q) ||
        item.application?.applicationReference?.toLowerCase().includes(q) ||
        item.pathway?.name?.toLowerCase().includes(q) ||
        item.course?.title?.toLowerCase().includes(q)

      return matchesStatus && matchesSearch
    })
  }, [scholarships, statusFilter, searchQuery])

  const stats = useMemo(() => {
    const total = scholarships.length
    const pending = scholarships.filter((s) => s.scholarship.status === "pending_review").length
    const approved = scholarships.filter((s) => s.scholarship.status === "approved").length
    const feePaid = scholarships.filter((s) => s.scholarship.status === "fee_paid").length
    const rejected = scholarships.filter((s) => s.scholarship.status === "rejected").length
    return { total, pending, approved, feePaid, rejected }
  }, [scholarships])

  const handleOpenAction = (item: any, type: "approve" | "reject" | "view") => {
    setSelectedItem(item)
    setActionType(type)
    setReviewNotes(
      type === "approve"
        ? "Candidate demonstrates high aptitude and aligns strongly with our cohort criteria. Approved for 100% tuition scholarship."
        : type === "reject"
        ? "We regret that we cannot grant a scholarship at this time due to high volume."
        : ""
    )
    setActionError(null)
  }

  const handleExecuteDecision = async () => {
    if (!selectedItem || !actionType || actionType === "view") return
    setSubmittingAction(true)
    setActionError(null)

    try {
      const res = await fetch("/api/admin/scholarships", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scholarshipId: selectedItem.scholarship.id,
          action: actionType,
          reviewNotes,
        }),
        credentials: "include",
      })

      const result = await res.json()
      if (!res.ok) {
        throw new Error(result.error || `Failed to ${actionType} scholarship`)
      }

      setActionType(null)
      setSelectedItem(null)
      loadScholarships()
    } catch (err: any) {
      setActionError(err.message || "Failed to submit decision")
    } finally {
      setSubmittingAction(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending_review":
        return <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50">Pending Review</Badge>
      case "approved":
        return <Badge variant="outline" className="text-blue-600 border-blue-300 bg-blue-50">Approved (Awaiting Fee)</Badge>
      case "fee_paid":
        return <Badge variant="outline" className="text-emerald-700 border-emerald-300 bg-emerald-50">Fee Paid / Admitted</Badge>
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link href="/admin">
            <Button variant="ghost" size="sm" className="mb-2 -ml-2 text-muted-foreground">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Admin
            </Button>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-[#231651]">
            Scholarship Applications &amp; Review
          </h1>
          <p className="text-sm text-muted-foreground">
            Review merit and need-based scholarship applications, approve awards, and trigger ₦20,500 commitment fees.
          </p>
        </div>

        <Button
          onClick={loadScholarships}
          variant="outline"
          size="sm"
          className="gap-1.5 self-start sm:self-auto"
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {/* Stat Cards */}
      <AdminStatRow
        items={[
          { key: "total", label: "Total Applications", value: stats.total, icon: Award },
          { key: "pending", label: "Pending Review", value: stats.pending, icon: Clock },
          { key: "approved", label: "Approved (Fee Due)", value: stats.approved, icon: Sparkles },
          { key: "feePaid", label: "Fee Paid / Admitted", value: stats.feePaid, icon: CheckCircle2 },
          { key: "rejected", label: "Rejected", value: stats.rejected, icon: XCircle },
        ]}
      />

      {/* Filter Bar */}
      <AdminFilterBar
        title="Search & Filters"
        description="Filter scholarships by status or search candidates."
        onClear={() => {
          setSearchQuery("")
          setStatusFilter("all")
        }}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by student, email, ref, track..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending_review">Pending Review</SelectItem>
              <SelectItem value="approved">Approved (Fee Due)</SelectItem>
              <SelectItem value="fee_paid">Fee Paid / Admitted</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </AdminFilterBar>

      {/* Main Table Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Scholarship Applications</CardTitle>
              <CardDescription>
                Showing {filteredItems.length} of {scholarships.length} applications
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-12 flex justify-center">
              <MotifLoadingState label="Loading scholarship records..." />
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No scholarship applications found matching criteria.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-xs uppercase tracking-wider text-muted-foreground bg-muted/30">
                    <th className="text-left p-3 font-semibold">Reference &amp; Candidate</th>
                    <th className="text-left p-3 font-semibold">Track / Course</th>
                    <th className="text-left p-3 font-semibold">Mode</th>
                    <th className="text-left p-3 font-semibold">Questionnaire Preview</th>
                    <th className="text-left p-3 font-semibold">Status</th>
                    <th className="text-left p-3 font-semibold">Date Applied</th>
                    <th className="text-right p-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredItems.map((item) => {
                    const sch = item.scholarship
                    const app = item.application
                    const student = item.student
                    const trackTitle = item.pathway?.name || item.course?.title || "Specialized Track"

                    return (
                      <tr key={sch.id} className="hover:bg-accent/40 transition-colors">
                        <td className="p-3">
                          <div className="font-semibold text-[#231651]">{student?.name}</div>
                          <div className="text-xs text-muted-foreground">{student?.email}</div>
                          <code className="text-[10px] font-mono bg-muted px-1.5 py-0.5 rounded mt-1 inline-block">
                            {app?.applicationReference}
                          </code>
                        </td>

                        <td className="p-3 font-medium">
                          {trackTitle}
                          <p className="text-xs text-muted-foreground">{item.programme?.name}</p>
                        </td>

                        <td className="p-3">
                          <Badge variant="outline" className="capitalize text-xs">
                            {sch.deliveryMode}
                          </Badge>
                        </td>

                        <td className="p-3 max-w-xs">
                          <div className="text-xs truncate">
                            <strong>Why:</strong> {sch.whySkillup}
                          </div>
                          <div className="text-xs truncate text-muted-foreground">
                            <strong>Need:</strong> {sch.financialCircumstances}
                          </div>
                        </td>

                        <td className="p-3">
                          {getStatusBadge(sch.status)}
                        </td>

                        <td className="p-3 text-xs text-muted-foreground">
                          {new Date(sch.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </td>

                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenAction(item, "view")}
                              className="text-xs h-8 px-2.5"
                            >
                              <Eye className="w-3.5 h-3.5 mr-1" /> View
                            </Button>

                            {sch.status === "pending_review" && (
                              <>
                                <Button
                                  variant="default"
                                  size="sm"
                                  onClick={() => handleOpenAction(item, "approve")}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8 px-2.5"
                                >
                                  <Check className="w-3.5 h-3.5 mr-1" /> Approve
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => handleOpenAction(item, "reject")}
                                  className="text-xs h-8 px-2.5"
                                >
                                  <X className="w-3.5 h-3.5 mr-1" /> Reject
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Decision / View Modal */}
      {selectedItem && (
        <Dialog open={Boolean(actionType)} onOpenChange={() => setActionType(null)}>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold text-[#231651]">
                {actionType === "approve"
                  ? "Approve Scholarship Application"
                  : actionType === "reject"
                  ? "Reject Scholarship Application"
                  : "Scholarship Questionnaire & Details"}
              </DialogTitle>
              <DialogDescription>
                Candidate: {selectedItem.student?.name} &bull; {selectedItem.student?.email}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 my-2 text-sm max-h-[60vh] overflow-y-auto pr-1">
              {actionError && (
                <div className="p-3 rounded-lg bg-rose-50 text-rose-800 text-xs border border-rose-200">
                  {actionError}
                </div>
              )}

              <div className="bg-muted/40 rounded-xl p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Reference:</span>
                  <span className="font-mono font-bold">{selectedItem.application?.applicationReference}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Specialization:</span>
                  <span className="font-semibold">{selectedItem.pathway?.name || selectedItem.course?.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery Mode:</span>
                  <span className="capitalize font-semibold">{selectedItem.scholarship?.deliveryMode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Commitment Fee Due upon Approval:</span>
                  <span className="font-bold text-[#0A5C4A]">₦20,500</span>
                </div>
              </div>

              <div>
                <span className="font-bold text-xs uppercase tracking-wider text-muted-foreground">
                  Motivation &amp; Background
                </span>
                <p className="mt-1 p-3 rounded-lg bg-muted/20 text-xs leading-relaxed">
                  {selectedItem.scholarship?.reason}
                </p>
              </div>

              <div>
                <span className="font-bold text-xs uppercase tracking-wider text-muted-foreground">
                  Why SkillUp Academy?
                </span>
                <p className="mt-1 p-3 rounded-lg bg-muted/20 text-xs leading-relaxed">
                  {selectedItem.scholarship?.whySkillup}
                </p>
              </div>

              <div>
                <span className="font-bold text-xs uppercase tracking-wider text-muted-foreground">
                  Financial Circumstances &amp; Need
                </span>
                <p className="mt-1 p-3 rounded-lg bg-muted/20 text-xs leading-relaxed">
                  {selectedItem.scholarship?.financialCircumstances}
                </p>
              </div>

              {actionType !== "view" && (
                <div className="space-y-1.5 pt-2 border-t">
                  <label htmlFor="reviewNotes" className="text-xs font-bold text-muted-foreground">
                    Review Notes / Feedback (Included in applicant email):
                  </label>
                  <Textarea
                    id="reviewNotes"
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    rows={3}
                    placeholder="Enter review decision rationale..."
                  />
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setActionType(null)} disabled={submittingAction}>
                Close
              </Button>
              {actionType === "approve" && (
                <Button
                  onClick={handleExecuteDecision}
                  disabled={submittingAction}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {submittingAction ? "Approving & Dispatching Email..." : "Confirm Approval & Send Fee Link"}
                </Button>
              )}
              {actionType === "reject" && (
                <Button
                  variant="destructive"
                  onClick={handleExecuteDecision}
                  disabled={submittingAction}
                >
                  {submittingAction ? "Submitting Decision..." : "Confirm Rejection"}
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
