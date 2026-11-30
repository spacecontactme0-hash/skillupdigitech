"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { ArrowLeft, Save, Trash2 } from "lucide-react"
import { useAuthStore } from "@/lib/store"
import type { Course, CourseCategory, CourseLevel, Category } from "@/lib/types"
import { AdminActionDialog } from "@/components/admin/AdminActionDialog"

const levels: CourseLevel[] = ["Beginner Courses", "Intermediate Courses", "Pro Courses"]
const levelLabels: Record<CourseLevel, string> = {
  "Beginner Courses": "Beginner Courses",
  "Intermediate Courses": "Intermediate Courses",
  "Pro Courses": "Pro Courses",
}

const legacyLevelMap: Record<string, CourseLevel> = {
  beginner: "Beginner Courses",
  intermediate: "Intermediate Courses",
  advanced: "Pro Courses",
}

export default function AdminCourseEditPage() {
  const params = useParams()
  const router = useRouter()
  const courseId = params.courseId as string
  const { token } = useAuthStore()

  const [course, setCourse] = useState<Course | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState<CourseCategory | "">("")
  const [level, setLevel] = useState<CourseLevel | "">("")
  const [priceNGN, setPriceNGN] = useState("0")
  const [priceUSD, setPriceUSD] = useState("0")
  const [priceEUR, setPriceEUR] = useState("0")
  const [priceGBP, setPriceGBP] = useState("0")
  const [thumbnail, setThumbnail] = useState("")
  const [duration, setDuration] = useState("0")
  const [overview, setOverview] = useState("")
  const [publishNow, setPublishNow] = useState(false)
  const [approved, setApproved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deletePending, setDeletePending] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState("")
  const [errorMessage, setErrorMessage] = useState("")

  // Admission & Dynamic Pricing Engine
  const [standardPriceNgn, setStandardPriceNgn] = useState("0")
  const [fullPaymentPriceNgn, setFullPaymentPriceNgn] = useState("0")
  const [instalmentTotalNgn, setInstalmentTotalNgn] = useState("0")
  const [depositPercentage, setDepositPercentage] = useState("50")
  const [deliveryModes, setDeliveryModes] = useState<"online" | "hybrid" | "both">("online")
  const [isAcceptingApplications, setIsAcceptingApplications] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [courseRes, categoriesRes] = await Promise.all([
          fetch(`/api/courses/${courseId}`, {
            headers: { Authorization: `Bearer ${token || ""}` },
          }),
          fetch("/api/categories"),
        ])
        if (!courseRes.ok) {
          router.push("/admin/courses")
          return
        }
        const courseData = await courseRes.json()
        const categoriesData = await categoriesRes.json()
        const fetchedCourse: Course = courseData.course
        setCourse(fetchedCourse)
        setTitle(fetchedCourse.title || "")
        setDescription(fetchedCourse.description || "")
        setCategory(fetchedCourse.category || "")
        const normalizedLevel =
          legacyLevelMap[String(fetchedCourse.level).toLowerCase()] ||
          (fetchedCourse.level as CourseLevel)
        setLevel(normalizedLevel || "")
        setPriceNGN(String(fetchedCourse.price?.NGN ?? 0))
        setPriceUSD(String(fetchedCourse.price?.USD ?? 0))
        setPriceEUR(String(fetchedCourse.price?.EUR ?? 0))
        setPriceGBP(String(fetchedCourse.price?.GBP ?? 0))
        setThumbnail(fetchedCourse.thumbnail || "")
        setDuration(String(fetchedCourse.totalDuration ?? 0))
        setOverview((fetchedCourse.overview || []).join("\n"))
        setPublishNow(Boolean(fetchedCourse.published))
        setApproved(Boolean(fetchedCourse.approved))
        setCategories(categoriesData.categories || [])

        // Fetch admission pricing configuration
        try {
          const pricingRes = await fetch(`/api/admissions/pricing?courseId=${courseId}`)
          if (pricingRes.ok) {
            const pricingData = await pricingRes.json()
            if (pricingData?.config) {
              const p = pricingData.config
              setStandardPriceNgn(String(p.standardPriceNgn || fetchedCourse.price?.NGN || 0))
              setFullPaymentPriceNgn(String(p.fullPaymentPriceNgn || 0))
              setInstalmentTotalNgn(String(p.instalmentTotalNgn || 0))
              setDepositPercentage(String(p.depositPercentage || 50))
              const modes = p.allowedDeliveryModes || ["online"]
              if (modes.includes("online") && modes.includes("hybrid")) {
                setDeliveryModes("both")
              } else if (modes.includes("hybrid")) {
                setDeliveryModes("hybrid")
              } else {
                setDeliveryModes("online")
              }
              setIsAcceptingApplications(p.isAcceptingApplications ?? true)
            } else {
              setStandardPriceNgn(String(fetchedCourse.price?.NGN ?? 0))
              setFullPaymentPriceNgn(String(Math.round((fetchedCourse.price?.NGN ?? 0) * 0.9)))
              setInstalmentTotalNgn(String(fetchedCourse.price?.NGN ?? 0))
            }
          }
        } catch {
          setStandardPriceNgn(String(fetchedCourse.price?.NGN ?? 0))
        }
      } catch (error) {
        console.error("Failed to load course:", error)
      }
    }
    load()
  }, [courseId, router, token])

  const handleSave = async () => {
    if (!course) return
    setSaving(true)
    setSuccessMessage("")
    setErrorMessage("")
    try {
      const prices = [Number(priceNGN) || 0, Number(priceUSD) || 0, Number(priceEUR) || 0, Number(priceGBP) || 0]
      if (!prices.some((value) => value > 0)) {
        setErrorMessage("At least one price must be greater than 0.")
        return
      }

      const overviewItems = overview
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean)

      const res = await fetch(`/api/courses/${course.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || ""}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
          level,
          price: {
            NGN: Number(priceNGN) || 0,
            USD: Number(priceUSD) || 0,
            EUR: Number(priceEUR) || 0,
            GBP: Number(priceGBP) || 0,
          },
          overview: overviewItems.length ? overviewItems : undefined,
          thumbnail: thumbnail.trim() || "/placeholder.jpg",
          totalDuration: Number(duration) || 0,
          published: publishNow,
          approved,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to update course")
      }

      // Save Admissions & Dynamic Pricing configuration
      try {
        await fetch("/api/admissions/pricing", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token || ""}`,
          },
          body: JSON.stringify({
            courseId: course.id,
            standardPriceNgn: Number(standardPriceNgn || priceNGN),
            fullPaymentPriceNgn: Number(fullPaymentPriceNgn || Math.round(Number(standardPriceNgn || priceNGN) * 0.9)),
            instalmentTotalNgn: Number(instalmentTotalNgn || standardPriceNgn || priceNGN),
            depositPercentage: Number(depositPercentage || 50),
            allowedDeliveryModes: deliveryModes === "both" ? ["online", "hybrid"] : [deliveryModes],
            isAcceptingApplications,
          }),
        })
      } catch (priceErr) {
        console.error("Failed to update admissions pricing:", priceErr)
      }

      setSuccessMessage("Course and admissions pricing updated successfully.")
      setCourse(data.course)
    } catch (error: any) {
      setErrorMessage(error?.message || "Failed to update course.")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!course) return
    setDeletePending(true)
    try {
      const res = await fetch(`/api/courses/${course.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token || ""}`,
        },
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "Failed to delete course")
      }
      router.push("/admin/courses")
    } catch (error: any) {
      setErrorMessage(error?.message || "Failed to delete course.")
      throw error
    } finally {
      setDeletePending(false)
    }
  }

  if (!course) {
    return (
      <div className="p-8">
        <p className="text-muted-foreground">Loading course details...</p>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <Link href="/admin/courses">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Review
          </Button>
        </Link>
      </div>

      <div className="mb-6">
        <h1 className="text-3xl font-bold">Edit Course Details</h1>
        <p className="text-muted-foreground mt-2">Admin edit for full course details and approval.</p>
      </div>

      {successMessage && (
        <Alert className="mb-6">
          <AlertTitle>Saved</AlertTitle>
          <AlertDescription>{successMessage}</AlertDescription>
        </Alert>
      )}

      {errorMessage && (
        <Alert className="mb-6" variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Course Details</CardTitle>
            <CardDescription>Title, description, category, and level</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title *</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="overview">Overview (one item per line)</Label>
              <Textarea id="overview" value={overview} onChange={(e) => setOverview(e.target.value)} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Category *</Label>
                <Select value={category} onValueChange={(value) => setCategory(value as CourseCategory)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((item) => (
                      <SelectItem key={item.id} value={item.name}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Level *</Label>
                <Select value={level} onValueChange={(value) => setLevel(value as CourseLevel)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    {levels.map((item) => (
                      <SelectItem key={item} value={item}>
                        {levelLabels[item]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Admissions &amp; Dynamic Pricing Engine</CardTitle>
            <CardDescription>
              Configure standard tuition, discounted full payment, 50% instalment terms, and allowed learning delivery modes.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="standard-price-ngn">Standard Tuition (₦) *</Label>
                <Input
                  id="standard-price-ngn"
                  type="number"
                  value={standardPriceNgn}
                  onChange={(e) => {
                    setStandardPriceNgn(e.target.value)
                    setPriceNGN(e.target.value)
                    const val = Number(e.target.value) || 0
                    setFullPaymentPriceNgn(String(Math.round(val * 0.9)))
                    setInstalmentTotalNgn(String(val))
                  }}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="full-payment-ngn">Full Payment Discounted (₦)</Label>
                <Input
                  id="full-payment-ngn"
                  type="number"
                  value={fullPaymentPriceNgn}
                  onChange={(e) => setFullPaymentPriceNgn(e.target.value)}
                />
                <span className="text-[11px] text-muted-foreground">Default: 10% discount</span>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="instalment-total-ngn">Instalment Total (₦)</Label>
                <Input
                  id="instalment-total-ngn"
                  type="number"
                  value={instalmentTotalNgn}
                  onChange={(e) => setInstalmentTotalNgn(e.target.value)}
                />
                <span className="text-[11px] text-muted-foreground">Full price without discount</span>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="deposit-pct">Deposit Percentage (%)</Label>
                <Input
                  id="deposit-pct"
                  type="number"
                  min={10}
                  max={90}
                  value={depositPercentage}
                  onChange={(e) => setDepositPercentage(e.target.value)}
                />
                <span className="text-[11px] text-muted-foreground">Default: 50%</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
              <div className="grid gap-2">
                <Label>Allowed Delivery Modes *</Label>
                <Select
                  value={deliveryModes}
                  onValueChange={(val: "online" | "hybrid" | "both") => setDeliveryModes(val)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select delivery modes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="online">100% Online Only</SelectItem>
                    <SelectItem value="hybrid">Hybrid Only (Enugu Learning Centre &amp; Online)</SelectItem>
                    <SelectItem value="both">Both Online &amp; Hybrid</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col justify-end">
                <label className="flex items-center gap-2 text-sm font-medium cursor-pointer p-2 border rounded-lg hover:bg-muted/30">
                  <input
                    type="checkbox"
                    checked={isAcceptingApplications}
                    onChange={(e) => setIsAcceptingApplications(e.target.checked)}
                    className="h-4 w-4"
                  />
                  <span>Accepting Admissions Applications for this Course</span>
                </label>
              </div>
            </div>

            <div className="pt-4 border-t">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                International Currencies Reference
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="price-usd">USD ($)</Label>
                  <Input id="price-usd" type="number" value={priceUSD} onChange={(e) => setPriceUSD(e.target.value)} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="price-eur">EUR (€)</Label>
                  <Input id="price-eur" type="number" value={priceEUR} onChange={(e) => setPriceEUR(e.target.value)} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="price-gbp">GBP (£)</Label>
                  <Input id="price-gbp" type="number" value={priceGBP} onChange={(e) => setPriceGBP(e.target.value)} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Media</CardTitle>
            <CardDescription>Thumbnail and duration</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="thumbnail">Thumbnail URL</Label>
              <Input id="thumbnail" value={thumbnail} onChange={(e) => setThumbnail(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="duration">Estimated Duration (minutes)</Label>
              <Input id="duration" type="number" value={duration} onChange={(e) => setDuration(e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Publishing</CardTitle>
            <CardDescription>Visibility and approval controls</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={publishNow}
                onChange={(e) => setPublishNow(e.target.checked)}
                className="h-4 w-4"
              />
              Published
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={approved}
                onChange={(e) => setApproved(e.target.checked)}
                className="h-4 w-4"
              />
              Approved
            </label>
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-2">
          <Button onClick={handleSave} disabled={saving}>
            <Save className="h-4 w-4 mr-2" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
          <Button type="button" variant="outline" asChild>
            <Link href={`/admin/courses/${course.id}/content`}>Edit Content</Link>
          </Button>
          <Button type="button" variant="destructive" onClick={() => setDeleteDialogOpen(true)} disabled={deletePending}>
            <Trash2 className="h-4 w-4 mr-2" />
            {deletePending ? "Deleting..." : "Delete Course"}
          </Button>
        </div>
      </div>

      <AdminActionDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete course"
        description="This permanently deletes the course and all associated content."
        warningBadge="Destructive Action"
        secondaryDescription={course ? `Course: ${course.title}` : undefined}
        confirmLabel="Delete Course"
        successToast="Course deleted successfully."
        errorToast="Failed to delete course."
        executeAction={handleDelete}
      />
    </div>
  )
}
