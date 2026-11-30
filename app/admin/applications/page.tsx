"use client"

import { useEffect, useState, useMemo } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  GraduationCap,
  CheckCircle2,
  Clock,
  Search,
  XCircle,
  CreditCard,
  RefreshCw,
  Award,
  Layers,
  Sparkles,
  Users,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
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
import { formatNgn } from "@/lib/utils/format"

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [paymentFilter, setPaymentFilter] = useState("all")

  const loadApplications = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/applications", { credentials: "include" })
      const data = await res.json()
      if (res.ok && data.applications) {
        setApplications(data.applications)
      }
    } catch (err) {
      console.error("Failed to load applications:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadApplications()
  }, [])

  const filteredItems = useMemo(() => {
    return applications.filter((item) => {
      const app = item.application
      const matchesStatus = statusFilter === "all" || app.status === statusFilter
      const matchesPayment = paymentFilter === "all" || app.paymentOption === paymentFilter

      const q = searchQuery.toLowerCase().trim()
      const matchesSearch =
        !q ||
        item.student?.name?.toLowerCase().includes(q) ||
        item.student?.email?.toLowerCase().includes(q) ||
        app.applicationReference?.toLowerCase().includes(q) ||
        item.pathway?.name?.toLowerCase().includes(q) ||
        item.course?.title?.toLowerCase().includes(q)

      return matchesStatus && matchesPayment && matchesSearch
    })
  }, [applications, statusFilter, paymentFilter, searchQuery])

  const stats = useMemo(() => {
    const total = applications.length
    const admitted = applications.filter((a) => a.application.status === "admitted").length
    const partiallyPaid = applications.filter((a) => a.application.status === "partially_paid").length
    const pendingPayment = applications.filter((a) => a.application.status === "payment_pending").length
    const scholarship = applications.filter((a) => a.application.paymentOption === "scholarship").length
    return { total, admitted, partiallyPaid, pendingPayment, scholarship }
  }, [applications])

  const handleDirectAdmit = async (appId: string) => {
    if (!confirm("Are you sure you want to directly grant active admission to this candidate?")) return
    try {
      const res = await fetch("/api/admin/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId: appId, status: "admitted" }),
        credentials: "include",
      })
      if (res.ok) {
        loadApplications()
      }
    } catch (err) {
      console.error("Direct admit error:", err)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "admitted":
        return <Badge variant="outline" className="text-emerald-700 border-emerald-300 bg-emerald-50">Admitted</Badge>
      case "partially_paid":
        return <Badge variant="outline" className="text-blue-700 border-blue-300 bg-blue-50">Active (50% Instalment)</Badge>
      case "payment_pending":
        return <Badge variant="outline" className="text-amber-700 border-amber-300 bg-amber-50">Pending Payment</Badge>
      case "scholarship_pending":
        return <Badge variant="outline" className="text-purple-700 border-purple-300 bg-purple-50">Scholarship Review</Badge>
      case "scholarship_approved":
        return <Badge variant="outline" className="text-cyan-700 border-cyan-300 bg-cyan-50">Scholarship Fee Due</Badge>
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link href="/admin">
            <Button variant="ghost" size="sm" className="mb-2 -ml-2 text-muted-foreground">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Admin
            </Button>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-[#231651]">
            Student Applications &amp; Admissions
          </h1>
          <p className="text-sm text-muted-foreground">
            Monitor applicant intake across Career Readiness and Skill Acquisition programmes.
          </p>
        </div>

        <Button
          onClick={loadApplications}
          variant="outline"
          size="sm"
          className="gap-1.5 self-start sm:self-auto"
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {/* Stats */}
      <AdminStatRow
        items={[
          { key: "total", label: "Total Applications", value: stats.total, icon: Users },
          { key: "admitted", label: "Fully Admitted", value: stats.admitted, icon: CheckCircle2 },
          { key: "partiallyPaid", label: "Instalment Active", value: stats.partiallyPaid, icon: CreditCard },
          { key: "pendingPayment", label: "Pending Payment", value: stats.pendingPayment, icon: Clock },
          { key: "scholarship", label: "Scholarship Track", value: stats.scholarship, icon: Award },
        ]}
      />

      {/* Filter Bar */}
      <AdminFilterBar
        title="Search & Filters"
        description="Filter applications by payment option, status, or search student records."
        onClear={() => {
          setSearchQuery("")
          setStatusFilter("all")
          setPaymentFilter("all")
        }}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search candidate name, email, ref..."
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
              <SelectItem value="admitted">Admitted</SelectItem>
              <SelectItem value="partially_paid">Partially Paid (Instalment)</SelectItem>
              <SelectItem value="payment_pending">Pending Payment</SelectItem>
              <SelectItem value="scholarship_pending">Scholarship Review</SelectItem>
              <SelectItem value="scholarship_approved">Scholarship Fee Due</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <Select value={paymentFilter} onValueChange={setPaymentFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Payment option" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Payment Options</SelectItem>
              <SelectItem value="full">Full Payment (Discounted)</SelectItem>
              <SelectItem value="instalment">50% Instalment Plan</SelectItem>
              <SelectItem value="scholarship">Scholarship</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </AdminFilterBar>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Applications Ledger</CardTitle>
          <CardDescription>
            Showing {filteredItems.length} of {applications.length} applications
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-12 flex justify-center">
              <MotifLoadingState label="Loading applications..." />
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No applications match your search criteria.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-xs uppercase tracking-wider text-muted-foreground bg-muted/30">
                    <th className="text-left p-3 font-semibold">Reference &amp; Candidate</th>
                    <th className="text-left p-3 font-semibold">Programme &amp; Track</th>
                    <th className="text-left p-3 font-semibold">Delivery</th>
                    <th className="text-left p-3 font-semibold">Payment Option</th>
                    <th className="text-left p-3 font-semibold">Cleared / Balance</th>
                    <th className="text-left p-3 font-semibold">Status</th>
                    <th className="text-left p-3 font-semibold">Applied</th>
                    <th className="text-right p-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredItems.map((item) => {
                    const app = item.application
                    const student = item.student
                    const trackTitle = item.pathway?.name || item.course?.title || "Specialized Specialization"

                    return (
                      <tr key={app.id} className="hover:bg-accent/40 transition-colors">
                        <td className="p-3">
                          <div className="font-semibold text-[#231651]">{student?.name}</div>
                          <div className="text-xs text-muted-foreground">{student?.email}</div>
                          <code className="text-[10px] font-mono bg-muted px-1.5 py-0.5 rounded mt-1 inline-block">
                            {app.applicationReference}
                          </code>
                        </td>

                        <td className="p-3 font-medium">
                          {trackTitle}
                          <p className="text-xs text-muted-foreground">{item.programme?.name}</p>
                        </td>

                        <td className="p-3">
                          <Badge variant="outline" className="capitalize text-xs">
                            {app.deliveryMode}
                          </Badge>
                        </td>

                        <td className="p-3 capitalize text-xs">
                          {app.paymentOption === "instalment"
                            ? "50% Instalment"
                            : app.paymentOption === "scholarship"
                            ? "Scholarship"
                            : "Full Payment"}
                        </td>

                        <td className="p-3 text-xs">
                          <div className="font-semibold text-emerald-700">
                            {formatNgn(app.amountPaidNgn)} paid
                          </div>
                          {app.outstandingBalanceNgn > 0 ? (
                            <div className="text-amber-700">
                              {formatNgn(app.outstandingBalanceNgn)} balance
                            </div>
                          ) : (
                            <div className="text-muted-foreground">Settled</div>
                          )}
                        </td>

                        <td className="p-3">
                          {getStatusBadge(app.status)}
                        </td>

                        <td className="p-3 text-xs text-muted-foreground">
                          {new Date(app.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </td>

                        <td className="p-3 text-right">
                          {app.status !== "admitted" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDirectAdmit(app.id)}
                              className="text-xs h-8 px-2.5"
                            >
                              Direct Admit
                            </Button>
                          )}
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
    </div>
  )
}
