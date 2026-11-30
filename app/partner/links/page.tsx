"use client"

import type React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Copy, Link2, Loader2, Plus, Share2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { MotifLoadingState } from "@/components/brand/motifs"
import { useToast } from "@/hooks/use-toast"
import { useAuthStore } from "@/lib/store"

export default function PartnerLinksPage() {
  const { token } = useAuthStore()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [links, setLinks] = useState<any[]>([])
  const [name, setName] = useState("")
  const [utmCampaign, setUtmCampaign] = useState("")
  const [creating, setCreating] = useState(false)

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://skillup-digitech.com.ng"

  const loadLinks = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/partner/links", {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Failed to load referral links")
      setLinks(json.links || [])
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadLinks()
  }, [token])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreating(true)
    try {
      const res = await fetch("/api/partner/links", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ name, utmCampaign }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Failed to create campaign link")
      toast({ title: "Campaign link created", description: json.link?.referralCode })
      setName("")
      setUtmCampaign("")
      await loadLinks()
    } catch (err: any) {
      toast({ title: "Could not create link", description: err.message, variant: "destructive" })
    } finally {
      setCreating(false)
    }
  }

  const toggleLink = async (linkId: string, nextActive: boolean) => {
    try {
      const res = await fetch(`/api/partner/links/${linkId}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ isActive: nextActive }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Update failed")
      setLinks((prev) => prev.map((l) => (l.id === linkId ? { ...l, isActive: nextActive } : l)))
    } catch (err: any) {
      toast({ title: "Update failed", description: err.message, variant: "destructive" })
    }
  }

  const buildFullUrl = (link: any) => {
    const base = `${origin}${link.targetPath}?ref=${encodeURIComponent(link.referralCode)}`
    const utm = link.queryParams?.utm_campaign
    return utm ? `${base}&utm_campaign=${encodeURIComponent(utm)}` : base
  }

  if (loading) {
    return (
      <div className="p-6 md:p-8">
        <MotifLoadingState label="Loading referral links..." />
      </div>
    )
  }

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
              Campaign Attributions
            </Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[#231651] tracking-tight sm:text-3xl">
            Referral &amp; Campaign Links
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Generate custom tagged tracking links for WhatsApp broadcasts, campus flyers, and digital channels. 60-day
            first-touch attribution automatically applies.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="mint" className="text-xs font-semibold px-3 py-1">
            {links.filter((l) => l.isActive).length} Active Links
          </Badge>
        </div>
      </div>

      <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)]">
        <CardHeader className="border-b pb-4">
          <CardTitle className="flex items-center gap-2 font-display text-lg text-[#150C33]">
            <Plus className="h-5 w-5 text-[#613399]" />
            Create Campaign Tracking Link
          </CardTitle>
          <CardDescription>
            Generate dedicated links with custom slugs for specific social media, student campus drives, or events.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5">
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-3 sm:items-end">
            <div className="space-y-2">
              <Label htmlFor="cmpName">Campaign Name</Label>
              <Input
                id="cmpName"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Enugu Campus Q1 Promo"
                className="h-11 rounded-xl border-border"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="utmCampaign">Campaign Slug (UTM)</Label>
              <Input
                id="utmCampaign"
                required
                value={utmCampaign}
                onChange={(e) => setUtmCampaign(e.target.value)}
                placeholder="e.g. enugu-campus-q1"
                className="h-11 rounded-xl border-border"
              />
            </div>
            <Button type="submit" variant="cta" disabled={creating} className="min-h-11 rounded-xl">
              {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Generate Campaign Link"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border bg-card shadow-[var(--shadow-soft)] overflow-hidden">
        <CardHeader className="border-b pb-4">
          <CardTitle className="flex items-center gap-2 font-display text-lg text-[#150C33]">
            <Link2 className="h-5 w-5 text-[#613399]" />
            Your Referral Links ({links.length})
          </CardTitle>
          <CardDescription>60-day first-touch attribution applies to all active links.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {links.map((link) => {
            const fullUrl = buildFullUrl(link)
            return (
              <div
                key={link.id}
                className="flex flex-col gap-3 rounded-xl border border-[#E8E3F5] p-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-[#231651]">{link.referralCode}</span>
                    {link.isDefault ? <Badge variant="mint">Default Link</Badge> : null}
                    {link.campaign ? <Badge variant="lavender">{link.campaign.name}</Badge> : null}
                  </div>
                  <p className="truncate font-mono text-xs text-muted-foreground">{fullUrl}</p>
                  <p className="text-xs text-muted-foreground">
                    Clicks: <strong>{link.clicksCount}</strong> &bull; Registrations:{" "}
                    <strong>{link.registrationsCount}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await navigator.clipboard.writeText(fullUrl)
                      toast({ title: "Copied", description: fullUrl })
                    }}
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </Button>
                  <Button size="sm" variant="outline" asChild>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(`Join SkillUp Digitech Academy: ${fullUrl}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  </Button>
                  {!link.isDefault ? (
                    <div className="flex items-center gap-2 pl-2">
                      <Switch
                        checked={link.isActive}
                        onCheckedChange={(v) => void toggleLink(link.id, v)}
                        aria-label={`Toggle ${link.referralCode}`}
                      />
                    </div>
                  ) : null}
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>
    </div>
  )
}
