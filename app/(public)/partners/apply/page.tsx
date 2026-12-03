"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, CheckCircle2, Handshake, Loader2, ShieldAlert } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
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
import { SectionShell } from "@/components/skillup/section-shell"
import { WhatsAppCommunityCard } from "@/components/skillup/whatsapp-community-card"
import {
  PARTNER_CATEGORIES,
  PARTNERSHIP_MODELS,
  type PartnerCategory,
  type PartnerEntityType,
  type PartnershipModel,
} from "@/lib/partner/constants"

const CATEGORY_LABELS: Record<PartnerCategory, string> = {
  individual: "Individual Advocate / Promoter",
  influencer_creator: "Influencer / Content Creator",
  school: "School / Educational Institution",
  church_religious: "Church / Religious Community",
  ngo: "NGO / Youth Empowerment Foundation",
  corporate_hr: "Corporate HR / Employer Team",
  venue_community_hub: "Training Venue / Co-Working Hub",
  education_consultant: "Education Consultant / Agency",
  other_organisation: "Other Approved Organisation",
}

const MODEL_LABELS: Record<PartnershipModel, { title: string; subtitle: string }> = {
  referral: {
    title: "Referral Partner",
    subtitle: "Promote SkillUp & earn 10%–15% monthly marginal commission",
  },
  venue: {
    title: "Venue Partner",
    subtitle: "Host physical Career Readiness weekend sessions (10% venue share)",
  },
  institutional: {
    title: "Institutional Partner",
    subtitle: "Sponsor or run 20+ learner cohorts with negotiated group pricing",
  },
}

const CHANNEL_OPTIONS = [
  "WhatsApp Communities & Status",
  "Instagram / TikTok / X",
  "LinkedIn Network",
  "YouTube Channel",
  "School / Campus Outreach",
  "Church / Community Announcements",
  "Email Newsletter",
  "Physical Events & Seminars",
]

export default function PartnerApplyPage() {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [entityType, setEntityType] = useState<PartnerEntityType>("individual")
  const [organisationName, setOrganisationName] = useState("")
  const [partnerCategory, setPartnerCategory] = useState<PartnerCategory>("individual")
  const [requestedModels, setRequestedModels] = useState<PartnershipModel[]>(["referral"])
  const [city, setCity] = useState("")
  const [stateName, setStateName] = useState("")
  const [audienceDescription, setAudienceDescription] = useState("")
  const [marketingChannels, setMarketingChannels] = useState<string[]>(["WhatsApp Communities & Status"])
  const [customChannel, setCustomChannel] = useState("")
  const [reason, setReason] = useState("")
  const [experience, setExperience] = useState("")

  // Venue fields
  const [venueAddress, setVenueAddress] = useState("")
  const [seatingCapacity, setSeatingCapacity] = useState("")
  const [hasPowerBackup, setHasPowerBackup] = useState(false)
  const [hasReliableInternet, setHasReliableInternet] = useState(false)
  const [contactPerson, setContactPerson] = useState("")

  const [termsAccepted, setTermsAccepted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [submittedApp, setSubmittedApp] = useState<{
    id: string
    email: string
    status: string
  } | null>(null)

  const toggleModel = (model: PartnershipModel) => {
    setRequestedModels((prev) =>
      prev.includes(model) ? prev.filter((item) => item !== model) : [...prev, model],
    )
  }

  const toggleChannel = (channel: string) => {
    setMarketingChannels((prev) =>
      prev.includes(channel) ? prev.filter((item) => item !== channel) : [...prev, channel],
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    const allChannels = [...marketingChannels]
    if (customChannel.trim()) {
      allChannels.push(customChannel.trim())
    }

    if (requestedModels.length === 0) {
      setError("Select at least one partnership model.")
      return
    }
    if (allChannels.length === 0) {
      setError("Select or enter at least one marketing channel.")
      return
    }
    if (!termsAccepted) {
      setError("Please accept the SkillUp Partnership Terms to continue.")
      return
    }

    if (firstName.trim().length < 2) {
      setError("First name is required")
      return
    }
    if (lastName.trim().length < 2) {
      setError("Last name is required")
      return
    }
    const applicantName = `${firstName.trim()} ${lastName.trim()}`

    setSubmitting(true)
    try {
      const res = await fetch("/api/partners/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicantName,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email,
          phone,
          entityType,
          organisationName: entityType === "organisation" ? organisationName : "",
          partnerCategory,
          requestedModels,
          city,
          state: stateName,
          audienceDescription,
          marketingChannels: allChannels,
          reason,
          experience,
          venueDetails: requestedModels.includes("venue")
            ? {
                venueAddress,
                seatingCapacity: seatingCapacity ? Number(seatingCapacity) : undefined,
                hasPowerBackup,
                hasReliableInternet,
                contactPerson,
              }
            : null,
          termsAccepted,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data?.error || "Unable to submit application. Please check your details.")
        return
      }

      setSubmittedApp(data.application)
    } catch {
      setError("Network error while submitting application. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  if (submittedApp) {
    return (
      <SectionShell backgroundType="gradient">
        <div className="mx-auto max-w-2xl">
          <Card className="border-[#E8E3F5] bg-white shadow-sm">
            <CardContent className="space-y-5 p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#D6FFF6] text-[#0A5C4A]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <Badge variant="mint">Application Submitted for Review</Badge>
              <h1 className="font-display text-2xl font-bold text-[#150C33] sm:text-3xl">
                Thank You for Applying!
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                We have received your partner application (<span className="font-mono">{submittedApp.id}</span>) for{" "}
                <strong>{submittedApp.email}</strong>. Partner accounts are manually reviewed by SkillUp Digitech
                administrators and are not automatically activated upon submission.
              </p>
              <div className="rounded-xl border border-[#E8E3F5] bg-[#F8FAFB] p-4 text-left text-xs text-muted-foreground">
                <p className="font-semibold text-[#150C33]">What happens next?</p>
                <ul className="mt-2 list-disc space-y-1 pl-4">
                  <li>A confirmation email has been queued to {submittedApp.email}.</li>
                  <li>Our partnerships team will review your audience, channels, and model(s).</li>
                  <li>Once approved, you will receive your Partner Portal access link and unique referral code.</li>
                </ul>
              </div>
              <WhatsAppCommunityCard
                compact
                description="Join our WhatsApp community and follow the SkillUp-Digitech channel for updates while your partner request is being reviewed, or chat with support if you need help."
              />
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Button variant="cta" asChild>
                  <Link href="/partners">Back to Partnership Overview</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/courses">Explore SkillUp Courses</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </SectionShell>
    )
  }

  return (
    <SectionShell backgroundType="gradient">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <Link
            href="/partners"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#613399] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Partner Overview
          </Link>
        </div>

        <Card className="border-[#E8E3F5] bg-white shadow-sm">
          <CardHeader className="border-b border-[#E8E3F5] bg-[#F8FAFB]/60">
            <div className="flex items-center gap-2">
              <Handshake className="h-5 w-5 text-[#613399]" />
              <Badge variant="lavender">Partner Application</Badge>
            </div>
            <CardTitle as="h1" className="font-display text-2xl text-[#150C33]">
              Apply to Become a SkillUp Partner
            </CardTitle>
            <CardDescription>
              Tell us about yourself or your organisation. Approved partners gain access to the Partner Dashboard,
              unique referral links, and verified monthly bracket commissions.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {error ? (
                <Alert variant="destructive">
                  <ShieldAlert className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              ) : null}

              {/* Entity & Category */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="entityType">Partner Entity Type</Label>
                  <Select
                    value={entityType}
                    onValueChange={(v) => setEntityType(v as PartnerEntityType)}
                  >
                    <SelectTrigger id="entityType">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="individual">Individual</SelectItem>
                      <SelectItem value="organisation">Organisation / Institution</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="partnerCategory">Partner Category</Label>
                  <Select
                    value={partnerCategory}
                    onValueChange={(v) => setPartnerCategory(v as PartnerCategory)}
                  >
                    <SelectTrigger id="partnerCategory">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PARTNER_CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {CATEGORY_LABELS[cat]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Contact Info */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="partner-first-name">First Name</Label>
                  <Input
                    id="partner-first-name"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="e.g. Nelson"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="partner-last-name">Last Name</Label>
                  <Input
                    id="partner-last-name"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="e.g. Nwatu"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="email">Dedicated Partner Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="partners@yourorg.com"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone / WhatsApp Number</Label>
                  <Input
                    id="phone"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08012345678"
                  />
                </div>

                {entityType === "organisation" ? (
                  <div className="space-y-2">
                    <Label htmlFor="organisationName">Organisation / Business Name</Label>
                    <Input
                      id="organisationName"
                      required
                      value={organisationName}
                      onChange={(e) => setOrganisationName(e.target.value)}
                      placeholder="e.g. Horizon Innovation Hub"
                    />
                  </div>
                ) : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Enugu"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stateName">State</Label>
                  <Input
                    id="stateName"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="e.g. Enugu State"
                  />
                </div>
              </div>

              {/* Models */}
              <div className="space-y-3">
                <Label>Partnership Model(s) Requested</Label>
                <div className="grid gap-3">
                  {PARTNERSHIP_MODELS.map((model) => {
                    const checked = requestedModels.includes(model)
                    return (
                      <label
                        key={model}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                          checked ? "border-[#613399] bg-[#F3EFFA]/60" : "border-[#E8E3F5] bg-white"
                        }`}
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleModel(model)}
                          className="mt-0.5"
                        />
                        <div>
                          <p className="text-sm font-semibold text-[#150C33]">{MODEL_LABELS[model].title}</p>
                          <p className="text-xs text-muted-foreground">{MODEL_LABELS[model].subtitle}</p>
                        </div>
                      </label>
                    )
                  })}
                </div>
              </div>

              {/* Venue Readiness if Venue Selected */}
              {requestedModels.includes("venue") ? (
                <div className="space-y-4 rounded-2xl border border-[#E8E3F5] bg-[#F8FAFB] p-4">
                  <p className="text-sm font-semibold text-[#231651]">Venue Partner Facility Details</p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="venueAddress">Physical Venue Address</Label>
                      <Input
                        id="venueAddress"
                        required
                        value={venueAddress}
                        onChange={(e) => setVenueAddress(e.target.value)}
                        placeholder="Street address, city, landmark"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="seatingCapacity">Estimated Seating Capacity</Label>
                      <Input
                        id="seatingCapacity"
                        type="number"
                        min={5}
                        value={seatingCapacity}
                        onChange={(e) => setSeatingCapacity(e.target.value)}
                        placeholder="e.g. 30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contactPerson">On-Site Coordination Contact</Label>
                      <Input
                        id="contactPerson"
                        value={contactPerson}
                        onChange={(e) => setContactPerson(e.target.value)}
                        placeholder="Coordinator name & phone"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-6 pt-1">
                    <label className="flex items-center gap-2 text-xs font-medium text-[#150C33]">
                      <Checkbox
                        checked={hasPowerBackup}
                        onCheckedChange={(v) => setHasPowerBackup(Boolean(v))}
                      />
                      Reliable backup power (generator / solar)
                    </label>
                    <label className="flex items-center gap-2 text-xs font-medium text-[#150C33]">
                      <Checkbox
                        checked={hasReliableInternet}
                        onCheckedChange={(v) => setHasReliableInternet(Boolean(v))}
                      />
                      Reliable broadband / Wi-Fi
                    </label>
                  </div>
                </div>
              ) : null}

              {/* Audience & Channels */}
              <div className="space-y-2">
                <Label htmlFor="audienceDescription">Audience / Community You Can Reach</Label>
                <Textarea
                  id="audienceDescription"
                  required
                  rows={3}
                  value={audienceDescription}
                  onChange={(e) => setAudienceDescription(e.target.value)}
                  placeholder="Describe your students, subscribers, church/community members, or corporate network and estimated reach..."
                />
              </div>

              <div className="space-y-3">
                <Label>Primary Marketing Channels</Label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {CHANNEL_OPTIONS.map((channel) => (
                    <label key={channel} className="flex cursor-pointer items-center gap-2.5 text-xs text-[#150C33]">
                      <Checkbox
                        checked={marketingChannels.includes(channel)}
                        onCheckedChange={() => toggleChannel(channel)}
                      />
                      <span>{channel}</span>
                    </label>
                  ))}
                </div>
                <Input
                  aria-label="Optional other promotional channel"
                  value={customChannel}
                  onChange={(e) => setCustomChannel(e.target.value)}
                  placeholder="Optional other channel (e.g. Campus radio, Alumni Slack)"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason">Why Do You Want to Partner With SkillUp?</Label>
                <Textarea
                  id="reason"
                  required
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Share your goals and how you plan to introduce learners to SkillUp Digitech..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="experience">Relevant Promotion, Community, or Training Experience (Optional)</Label>
                <Textarea
                  id="experience"
                  rows={2}
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  placeholder="Past campaigns, school/community programmes, or cohorts coordinated..."
                />
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E8E3F5] bg-[#F8FAFB] p-4">
                <Checkbox
                  checked={termsAccepted}
                  onCheckedChange={(v) => setTermsAccepted(Boolean(v))}
                  className="mt-0.5"
                />
                <span className="text-xs leading-relaxed text-muted-foreground">
                  I agree to the{" "}
                  <Link href="/terms" className="font-semibold text-[#613399] underline">
                    SkillUp Terms of Service
                  </Link>{" "}
                  and Partnership Governance Rules: I will promote SkillUp honestly, never collect cash on
                  SkillUp&apos;s behalf, never offer unauthorised fee discounts, and respect SkillUp IP &amp; branding.
                </span>
              </label>

              <Button type="submit" variant="cta" size="lg" className="w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting Application...
                  </>
                ) : (
                  <>
                    Submit Partner Application
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </SectionShell>
  )
}
