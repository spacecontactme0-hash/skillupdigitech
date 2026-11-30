"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Copy, ExternalLink, FolderKanban } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MakerLanguageMotif, MotifLoadingState } from "@/components/brand/motifs"
import { useToast } from "@/hooks/use-toast"
import { useAuthStore } from "@/lib/store"

const BUILTIN_COPY_TEMPLATES = [
  {
    id: "builtin-wa-1",
    title: "WhatsApp Broadcast — Skill Acquisition (₦50,000)",
    category: "copy_script",
    description: "Ready-to-send WhatsApp message highlighting practical Skill Acquisition courses.",
    copyText:
      "Ready to learn practical AI, Software Development, Digital Marketing, Graphic Design, or Video Editing? Join SkillUp Digitech Academy for hands-on project training (₦50,000 per Skill Acquisition course). Register directly with my official link: {{REFERRAL_LINK}}",
  },
  {
    id: "builtin-wa-2",
    title: "WhatsApp / LinkedIn Post — Career Readiness (₦150,000)",
    category: "copy_script",
    description: "Promotes 12-week packaged Career Readiness pathways with 50%/50% instalment flexibility.",
    copyText:
      "Build real portfolio projects in AI Engineering, Software Engineering, or Social Media Management with SkillUp Digitech Academy's Career Readiness Programme (₦150,000 fixed fee, 2-instalment option available). Start your registration here: {{REFERRAL_LINK}}",
  },
]

export default function PartnerResourcesPage() {
  const { token } = useAuthStore()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [referralUrl, setReferralUrl] = useState("https://skillup-digitech.com.ng/register")
  const [resources, setResources] = useState<any[]>([])

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await fetch("/api/partner/resources", {
          credentials: "include",
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error || "Failed to load marketing resources")
        if (json.referralUrl) setReferralUrl(json.referralUrl)
        setResources(json.resources || [])
      } catch (err: any) {
        toast({ title: "Error", description: err.message, variant: "destructive" })
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [token, toast])

  if (loading) {
    return (
      <div className="p-6 md:p-8">
        <MotifLoadingState label="Loading marketing kit..." />
      </div>
    )
  }

  const allItems = [...resources, ...BUILTIN_COPY_TEMPLATES]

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
              Promotional Collateral
            </Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[#231651] tracking-tight sm:text-3xl">
            Approved Partner Marketing Kit
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Share official SkillUp Digitech brochures, curriculum flyers, and pre-written copy tagged with your tracking link.
            Brand assets must not be altered and unauthorized fee discounts may not be offered.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="rounded-xl">
            <Link href="/partner/links">Manage Campaign Slugs</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {allItems.map((item) => {
          const resolvedCopy = (item.copyText || "").replace(/\{\{REFERRAL_LINK\}\}/g, referralUrl)
          return (
            <Card
              key={item.id}
              className="relative overflow-hidden rounded-2xl border-border bg-card shadow-[var(--shadow-soft)] transition-shadow hover:shadow-[var(--shadow-lifted)]"
            >
              <MakerLanguageMotif className="pointer-events-none absolute -bottom-6 -right-6 h-32 w-32 text-[#613399] opacity-[0.06]" />
              <CardHeader className="border-b pb-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="lavender" className="capitalize font-medium">
                    {String(item.category || "resource").replace(/_/g, " ")}
                  </Badge>
                </div>
                <CardTitle className="pt-2 font-display text-base text-[#150C33]">{item.title}</CardTitle>
                {item.description ? <CardDescription className="text-xs leading-relaxed">{item.description}</CardDescription> : null}
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                {resolvedCopy ? (
                  <div className="rounded-xl border border-border/80 bg-slate-50/70 p-3.5 font-sans text-xs leading-relaxed text-[#150C33]">
                    {resolvedCopy}
                  </div>
                ) : null}
                <div className="flex flex-wrap gap-2 pt-1">
                  {resolvedCopy ? (
                    <Button
                      size="sm"
                      variant="cta"
                      className="rounded-xl"
                      onClick={async () => {
                        await navigator.clipboard.writeText(resolvedCopy)
                        toast({ title: "Copy + Referral Link Copied!", description: "Ready to paste on WhatsApp or social media." })
                      }}
                    >
                      <Copy className="h-3.5 w-3.5 mr-1.5" />
                      Copy With My Link
                    </Button>
                  ) : null}
                  {item.fileUrl ? (
                    <Button size="sm" variant="outline" className="rounded-xl" asChild>
                      <a href={item.fileUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                        Download Asset
                      </a>
                    </Button>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
