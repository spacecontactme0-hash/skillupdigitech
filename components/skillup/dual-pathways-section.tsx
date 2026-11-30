"use client"

import { useState } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import {
  Sparkles,
  Laptop,
  Zap,
  Wifi,
  GraduationCap,
  CheckCircle2,
  ArrowRight,
  Brain,
  Code2,
  Share2,
  BookOpen,
  Building2,
  ShieldCheck,
  Gift,
  CreditCard,
  Percent,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { SectionShell } from "@/components/skillup/section-shell"
import { fadeUp } from "@/components/skillup/motion-presets"
import { ConnectedThinkingMotif } from "@/components/brand/motifs"

interface DualPathwaysSectionProps {
  className?: string
}

export function DualPathwaysSection({ className }: DualPathwaysSectionProps) {
  const [selectedProgramme, setSelectedProgramme] = useState<"career" | "skill">("career")
  const [activePathway, setActivePathway] = useState<"software" | "ai" | "social">("software")

  const trackKeys: Array<"software" | "ai" | "social"> = ["software", "ai", "social"]

  const handleNextTrack = () => {
    const currentIndex = trackKeys.indexOf(activePathway)
    const nextIndex = (currentIndex + 1) % trackKeys.length
    setActivePathway(trackKeys[nextIndex])
  }

  const pathwaysData = {
    software: {
      key: "software",
      code: "SOFTWARE_ENGINEER",
      title: "Software Engineer",
      badge: "Flagship Engineering",
      icon: Code2,
      image: "/images/students/adults-software-collab.jpg",
      imageAlt: "African software engineering learners pair programming on laptops",
      tagline: "Full-Stack Web, Relational Databases & Cloud Services",
      description:
        "Develop production-grade software systems. Master TypeScript, modern React, Next.js, PostgreSQL relational modeling, Drizzle ORM, secure APIs, automated testing, and cloud deployment.",
      standardPrice: 220000,
      fullPrice: 150000,
      instalmentTotal: 160000,
      initialDeposit: 80000,
      deliveryModes: ["Online", "Hybrid (Enugu Centre)"],
      duration: "12–16 Weeks Intensive",
      courses: [
        { name: "Basic Digital Literacy", tag: "Free Foundation Bonus", free: true },
        { name: "Basic AI 101", tag: "Free Foundation Bonus", free: true },
        { name: "Frontend Engineering with AI", tag: "Core Specialization" },
        { name: "Backend Engineering with AI", tag: "Core Specialization" },
        { name: "Full-Stack Development with AI", tag: "Flagship 24-Week Programme" },
      ],
      careers: ["Full-Stack Developer", "Frontend Engineer", "Backend Developer", "TypeScript Specialist"],
    },
    ai: {
      key: "ai",
      code: "AI_ENGINEER",
      title: "AI Engineer",
      badge: "High-Demand Track",
      icon: Brain,
      image: "/images/courses/ai-101.png",
      imageAlt: "Young African learners collaborating on AI workflows at SkillUp Digitech Academy",
      tagline: "Build, Fine-Tune & Deploy Applied AI Systems",
      description:
        "Master applied artificial intelligence from first principles. Learn prompt engineering, Large Language Models (LLMs), Retrieval-Augmented Generation (RAG), workflow automation, and practical model deployment.",
      standardPrice: 220000,
      fullPrice: 150000,
      instalmentTotal: 160000,
      initialDeposit: 80000,
      deliveryModes: ["Online", "Hybrid (Enugu Centre)"],
      duration: "12–16 Weeks Intensive",
      courses: [
        { name: "Basic AI 101", tag: "Free Foundation Bonus", free: true },
        { name: "Basic Digital Literacy", tag: "Free Foundation Bonus", free: true },
        { name: "AI Engineering & LLM Architecture", tag: "Core Specialization" },
        { name: "AI Automation & Multi-Agent Workflows", tag: "Applied Lab" },
        { name: "AI Capstone Evaluation Project", tag: "Graduation Deliverable" },
      ],
      careers: ["AI Engineer", "Prompt Engineer", "Automation Specialist", "Applied ML Analyst"],
    },
    social: {
      key: "social",
      code: "SOCIAL_MEDIA_MANAGEMENT",
      title: "Social Media Management",
      badge: "High Growth",
      icon: Share2,
      image: "/images/courses/social-media.png",
      imageAlt: "African digital creator managing social media analytics on phone and laptop",
      tagline: "Brand Growth, Creative Production & Performance Advertising",
      description:
        "Lead digital brand presence and measurable conversion campaigns. Master content strategy, audience growth, paid advertising across Meta and Google, visual design, and short-form video production.",
      standardPrice: 220000,
      fullPrice: 150000,
      instalmentTotal: 160000,
      initialDeposit: 80000,
      deliveryModes: ["Online", "Hybrid (Enugu Centre)"],
      duration: "12–16 Weeks Intensive",
      courses: [
        { name: "Basic Digital Literacy", tag: "Free Foundation Bonus", free: true },
        { name: "Basic AI 101", tag: "Free Foundation Bonus", free: true },
        { name: "Social Media Management & Strategy", tag: "Core Specialization" },
        { name: "Digital Marketing & Performance Ads", tag: "Core Specialization" },
        { name: "Canva Design & Brand Studio", tag: "Creative Studio Lab" },
        { name: "Graphic Design & Video Editing", tag: "Media Production" },
        { name: "LinkedIn Optimisation & YouTube Growth", tag: "Authority & Channel Scaling" },
      ],
      careers: ["Social Media Manager", "Growth Marketer", "Content Strategist", "Campaign Specialist"],
    },
  }

  const skillCourses = [
    {
      title: "Full-Stack Development with AI",
      code: "FSD-301",
      slug: "fullstack-development-with-ai",
      level: "Beginner",
      standardPrice: 220000,
      fullPrice: 150000,
      instalmentTotal: 160000,
      deposit: 80000,
      duration: "6 Months (24 Weeks)",
      delivery: "Online / Hybrid",
      image: "/images/courses/fullstack-dev.png",
      desc: "Flagship 24-week engineering track: Web, APIs, mobile apps (React Native/Expo) & production AI features.",
      modulesPreview: "Web Foundations, JS Core, React + TS, Node/PostgreSQL, Mobile Apps, AI Endpoints & Capstone",
      link: "/admissions/programmes?programme=skill-acquisition&course=fullstack-development-with-ai",
    },
    {
      title: "Frontend Engineering with AI",
      code: "FED-201",
      slug: "frontend-development",
      level: "Beginner",
      standardPrice: 120000,
      fullPrice: 80000,
      instalmentTotal: 90000,
      deposit: 40000,
      duration: "2–3 Months (8–12 Weeks)",
      delivery: "Online / Hybrid",
      image: "/images/courses/frontend-dev.png",
      desc: "Job-ready frontend engineering: React 19, TypeScript, Next.js, Tailwind CSS & AI pair programming.",
      modulesPreview: "HTML5/CSS3 & AI, DOM & Debugging, React & Routing, TypeScript & Testing, Next.js & AI UI",
      link: "/admissions/programmes?programme=skill-acquisition&course=frontend-development",
    },
    {
      title: "Backend Engineering with AI",
      code: "BED-201",
      slug: "backend-development",
      level: "Intermediate",
      standardPrice: 120000,
      fullPrice: 80000,
      instalmentTotal: 90000,
      deposit: 40000,
      duration: "2–3 Months (8–12 Weeks)",
      delivery: "Online / Hybrid",
      image: "/images/courses/backend-dev.png",
      desc: "Server-side systems: Node.js, Express, PostgreSQL relational modeling, JWT auth, Docker & streaming RAG.",
      modulesPreview: "Node & HTTP, Express Architecture, PostgreSQL & NoSQL, Security & JWT, RAG Endpoints, Docker & CI/CD",
      link: "/admissions/programmes?programme=skill-acquisition&course=backend-development",
    },
    {
      title: "AI Engineering",
      code: "AIE-201",
      slug: "ai-engineering",
      level: "Intermediate",
      standardPrice: 150000,
      fullPrice: 100000,
      instalmentTotal: 110000,
      deposit: 50000,
      duration: "3 Months (12 Weeks)",
      delivery: "Online / Hybrid",
      image: "/images/courses/ai-engineering.png",
      desc: "Python, PyTorch, LLM APIs, Vector Databases, grounded RAG benchmarks, and autonomous multi-tool agents.",
      modulesPreview: "Python Data Foundations, Applied ML/PyTorch, Transformer APIs, Vector Search & RAG, AI Agents, FastAPI & MLOps",
      link: "/admissions/programmes?programme=skill-acquisition&course=ai-engineering",
    },
    {
      title: "AI Automation",
      code: "AIA-201",
      slug: "ai-automation",
      level: "Beginner",
      standardPrice: 120000,
      fullPrice: 80000,
      instalmentTotal: 90000,
      deposit: 40000,
      duration: "2–3 Months (8–12 Weeks)",
      delivery: "Online / Hybrid",
      image: "/images/courses/ai-automation.png",
      desc: "Make, Zapier, n8n, webhooks, WhatsApp receptionists, CRM automation pipelines, and agency productisation.",
      modulesPreview: "Process Auditing, No-Code Engines, LLM Classification, WhatsApp Agents, Self-Hosted n8n, Agency Retainers",
      link: "/admissions/programmes?programme=skill-acquisition&course=ai-automation",
    },
    {
      title: "Canva Design & Brand Studio",
      code: "CDB-201",
      slug: "canva-design-brand-studio",
      level: "Beginner",
      standardPrice: 80000,
      fullPrice: 50000,
      instalmentTotal: 60000,
      deposit: 30000,
      duration: "2 Months (8 Weeks)",
      delivery: "Online / Hybrid",
      image: "/images/courses/canva-design.png",
      desc: "Design principles, high-converting carousels, Canva Brand Kits, Magic Studio AI, print prep & digital product stores.",
      modulesPreview: "Design Fundamentals, Social Sets, Brand Kits, Magic AI Tools, Print Collateral, Freelance Offers, Portfolio Site",
      link: "/admissions/programmes?programme=skill-acquisition&course=canva-design-brand-studio",
    },
    {
      title: "Graphic Design",
      code: "GD-201",
      slug: "graphic-design",
      level: "Beginner",
      standardPrice: 90000,
      fullPrice: 50000,
      instalmentTotal: 60000,
      deposit: 30000,
      duration: "2 Months (8 Weeks)",
      delivery: "Online / Hybrid",
      image: "/images/courses/graphic-design.png",
      desc: "Commercial visual design: Adobe Photoshop, Illustrator, InDesign, Figma UI, and Behance brand identity case studies.",
      modulesPreview: "Design Principles, Photoshop Compositing, Illustrator Vectors, Logo Design, Corporate Identity, Behance Portfolio",
      link: "/admissions/programmes?programme=skill-acquisition&course=graphic-design",
    },
    {
      title: "Video Editing",
      code: "VE-201",
      slug: "video-editing",
      level: "Beginner",
      standardPrice: 90000,
      fullPrice: 50000,
      instalmentTotal: 60000,
      deposit: 30000,
      duration: "2–3 Months (8–12 Weeks)",
      delivery: "Online / Hybrid",
      image: "/images/courses/video-editing.png",
      desc: "CapCut short-form, DaVinci Resolve / Premiere Pro, dialogue cleanup, sound design, grading & 90s showreels.",
      modulesPreview: "Short-Form Hooks, Desktop NLE Timelines, Audio Engineering (-14 LUFS), Color Grading, AI Video Tools, Showreel",
      link: "/admissions/programmes?programme=skill-acquisition&course=video-editing",
    },
    {
      title: "Digital Marketing",
      code: "DM-201",
      slug: "digital-marketing",
      level: "Beginner",
      standardPrice: 90000,
      fullPrice: 50000,
      instalmentTotal: 60000,
      deposit: 30000,
      duration: "2 Months (8 Weeks)",
      delivery: "Online / Hybrid",
      image: "/images/courses/digital-marketing.png",
      desc: "Campaign-driven marketing: Direct copywriting, SEO, landing pages, Meta Ads Manager, Google PPC, GA4 & CRM.",
      modulesPreview: "Market Research, Copywriting Frameworks, SEO & GBP, Funnel Pages, Meta Ads, Google Ads, GA4 & Looker Studio",
      link: "/admissions/programmes?programme=skill-acquisition&course=digital-marketing",
    },
    {
      title: "Social Media Management",
      code: "SMM-201",
      slug: "social-media-management",
      level: "Beginner",
      standardPrice: 100000,
      fullPrice: 50000,
      instalmentTotal: 60000,
      deposit: 30000,
      duration: "2 Months (8 Weeks)",
      delivery: "Online / Hybrid",
      image: "/images/courses/social-media.png",
      desc: "Manage brand accounts across YouTube, Meta, TikTok, and LinkedIn: content pillars, virality algorithms & reporting.",
      modulesPreview: "Platform Strategy, Content Systems, Meta Signals, YouTube Funnels, TikTok Virality, LinkedIn Authority, Client Retainers",
      link: "/admissions/programmes?programme=skill-acquisition&course=social-media-management",
    },
    {
      title: "LinkedIn Optimisation",
      code: "LIO-201",
      slug: "linkedin-optimisation",
      level: "Beginner",
      standardPrice: 120000,
      fullPrice: 80000,
      instalmentTotal: 90000,
      deposit: 40000,
      duration: "3 Months (12 Weeks)",
      delivery: "Online / Hybrid",
      image: "/images/courses/linkedin-optimisation.png",
      desc: "B2B authority & opportunity engine: Profile SEO makeovers, PDF carousels, thoughtful commenting & non-spammy DMs.",
      modulesPreview: "Profile Transformation, Positioning, High-Readability Writing, PDF Carousels, Strategic Commenting, Opportunity CRM",
      link: "/admissions/programmes?programme=skill-acquisition&course=linkedin-optimisation",
    },
    {
      title: "YouTube Automation",
      code: "YTA-201",
      slug: "youtube-automation",
      level: "Beginner",
      standardPrice: 120000,
      fullPrice: 80000,
      instalmentTotal: 90000,
      deposit: 40000,
      duration: "3 Months (12 Weeks)",
      delivery: "Online / Hybrid",
      image: "/images/courses/youtube-automation.png",
      desc: "Channel growth & automation: Niche validation, packaging-first titles/thumbnails, retention editing, Make/n8n pipelines.",
      modulesPreview: "YouTube Economics, Packaging Strategy, Retention Scripting, Editing & SEO, Studio Analytics, Automated Production",
      link: "/admissions/programmes?programme=skill-acquisition&course=youtube-automation",
    },
    {
      title: "Basic Digital Literacy",
      code: "BDL-101",
      slug: "basic-digital-literacy",
      level: "Complete Beginner",
      standardPrice: 0,
      fullPrice: 0,
      instalmentTotal: 0,
      deposit: 0,
      duration: "2 Weeks",
      delivery: "Online / Hybrid",
      image: "/images/courses/digital-literacy.png",
      desc: "Essential digital fundamentals: operating systems, Docs/Word, Sheets/Excel, online security, cloud & responsible AI intro.",
      modulesPreview: "OS Fundamentals, Office Suite, Internet Safety & 2FA, Cloud Collaboration & Digital Skills Portfolio",
      link: "/admissions/programmes?programme=skill-acquisition&course=basic-digital-literacy",
    },
    {
      title: "Basic AI 101",
      code: "AI-101",
      slug: "basic-ai-101",
      level: "Beginner",
      standardPrice: 0,
      fullPrice: 0,
      instalmentTotal: 0,
      deposit: 0,
      duration: "2 Weeks",
      delivery: "Online / Hybrid",
      image: "/images/courses/ai-101.png",
      desc: "Generative AI foundations: prompt engineering playbooks, productivity workflows, fact-checking citations & AI safety.",
      modulesPreview: "GenAI Foundations, Prompt Engineering Anatomy, Research & Verification, AI Ethics & Deepfake Audit",
      link: "/admissions/programmes?programme=skill-acquisition&course=basic-ai-101",
    },
  ]

  return (
    <SectionShell className={className} variant="immersive" id="programmes">
      <ConnectedThinkingMotif className="pointer-events-none absolute -left-10 top-6 hidden h-64 w-96 text-[#613399] opacity-20 lg:block" />
      <div className="relative space-y-10">
        {/* Header */}
        <div className="mx-auto max-w-3xl space-y-4 text-center">
          <Badge variant="lavender" className="px-4 py-1.5 text-xs font-bold text-[#613399]">
            <Sparkles className="h-3.5 w-3.5" />
            SkillUp Programmes &bull; Admissions Gate
          </Badge>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#231651] sm:text-4xl md:text-5xl">
            Choose Your Learning Programme
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            SkillUp Digitech Academy offers two distinct learning categories. Select an option to explore pathways, courses, curricula, and verified pricing before submitting your application.
          </p>

          {/* Programme Switcher Tabs */}
          <div className="inline-flex flex-wrap justify-center gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-[var(--shadow-soft)]">
            <button
              type="button"
              onClick={() => setSelectedProgramme("career")}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200 cursor-pointer ${
                selectedProgramme === "career"
                  ? "bg-[#231651] text-white shadow-sm"
                  : "text-muted-foreground hover:bg-secondary hover:text-[#231651]"
              }`}
            >
              <GraduationCap className="h-4 w-4" />
              <span>Career Readiness</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  selectedProgramme === "career"
                    ? "bg-[#D6FFF6] text-[#0A5C4A]"
                    : "bg-[#F3EFFA] text-[#613399]"
                }`}
              >
                Hybrid &amp; Online
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedProgramme("skill")}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200 cursor-pointer ${
                selectedProgramme === "skill"
                  ? "bg-[#231651] text-white shadow-sm"
                  : "text-muted-foreground hover:bg-secondary hover:text-[#231651]"
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>Skill Acquisition</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  selectedProgramme === "skill"
                    ? "bg-[#D6FFF6] text-[#0A5C4A]"
                    : "bg-[#D6FFF6]/70 text-[#0A5C4A]"
                }`}
              >
                100% Online
              </span>
            </button>
          </div>
        </div>

        {/* Programme Content Display */}
        <AnimatePresence mode="wait">
          {selectedProgramme === "career" ? (
            <motion.div
              key="career-readiness"
              variants={fadeUp()}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="space-y-8"
            >
              {/* Highlight Banner with Enugu Campus Photography */}
              <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-[var(--shadow-soft)]">
                <div className="grid lg:grid-cols-12">
                  <div className="space-y-5 p-6 md:p-8 lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="default">Career Pathway Accelerator</Badge>
                      <Badge variant="mint">Physical &amp; Online Hybrid</Badge>
                    </div>
                    <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#231651] md:text-3xl">
                      Career Readiness: From Beginner to Job-Ready Tech Professional
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
                      Combines structured recorded modules, weekly live interactive virtual sessions, and hands-on
                      physical lab workshops at our Enugu Learning Centre—backed by rubric capstone evaluations and
                      verifiable graduation credentials.
                    </p>

                    <div className="grid grid-cols-1 gap-2.5 pt-1 text-xs font-medium text-[#231651] sm:grid-cols-2">
                      <span className="flex items-center gap-2 rounded-xl bg-[#F8FAFB] px-3 py-2 border border-border/70">
                        <Building2 className="h-4 w-4 text-[#613399]" />
                        14 Garden Avenue, GRA, Enugu
                      </span>
                      <span className="flex items-center gap-2 rounded-xl bg-[#F8FAFB] px-3 py-2 border border-border/70">
                        <Zap className="h-4 w-4 text-[#0A5C4A]" />
                        Generator + Solar Power Guarantee
                      </span>
                      <span className="flex items-center gap-2 rounded-xl bg-[#F8FAFB] px-3 py-2 border border-border/70">
                        <Wifi className="h-4 w-4 text-[#613399]" />
                        High-Speed Fibre Internet
                      </span>
                      <span className="flex items-center gap-2 rounded-xl bg-[#F8FAFB] px-3 py-2 border border-border/70">
                        <Laptop className="h-4 w-4 text-[#231651]" />
                        Bring Your Own Laptop (BYOL)
                      </span>
                    </div>

                    {/* Foundation Bundle Included */}
                    <div className="rounded-2xl border border-[#0A5C4A]/15 bg-[#D6FFF6]/45 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-[#0A5C4A]">
                          <Gift className="h-4 w-4" />
                          <span>Complimentary Foundation Bundle Included Free</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <Badge variant="mint" className="text-[10px]">Basic AI 101</Badge>
                          <Badge variant="mint" className="text-[10px]">Basic Digital Literacy</Badge>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Campus Photo */}
                  <div className="relative min-h-[260px] lg:col-span-5">
                    <img
                      src="/images/campus/enugu-coding-lab.jpg"
                      alt="SkillUp Digitech Academy Enugu Learning Centre coding lab with learners on laptops"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#150C33]/90 via-[#150C33]/40 to-transparent p-5 text-white">
                      <p className="text-xs font-bold text-[#D6FFF6]">Enugu Main Learning Centre</p>
                      <p className="text-xs text-white/85">Dedicated studio benches, uninterrupted power &amp; live mentor support.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Career Tracks Sub-Tabs with Front/Left Desktop Forward Arrow */}
              <div className="space-y-6">
                <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
                  <div className="flex items-center gap-3">
                    {/* Front/Left Desktop Forward Navigation Arrow */}
                    <button
                      type="button"
                      onClick={handleNextTrack}
                      aria-label="Advance to next career track"
                      className="hidden md:flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-[#231651] text-[#D6FFF6] hover:bg-[#613399] hover:text-white transition-all shadow-xs cursor-pointer"
                      title="Advance to next career track"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <div>
                      <h4 className="font-display text-xl font-bold tracking-tight text-[#231651]">
                        Select Career Track
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        Each specialization includes 2 free foundation courses, core technical labs, and a capstone.
                      </p>
                    </div>
                  </div>

                  {/* Track Selection Buttons */}
                  <div className="inline-flex flex-wrap gap-1 rounded-xl border border-border bg-card p-1">
                    {trackKeys.map((trackKey) => {
                      const track = pathwaysData[trackKey]
                      return (
                        <button
                          key={trackKey}
                          type="button"
                          onClick={() => setActivePathway(trackKey)}
                          className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                            activePathway === trackKey
                              ? "bg-[#613399] text-white shadow-sm"
                              : "text-muted-foreground hover:bg-secondary hover:text-[#231651]"
                          }`}
                        >
                          <track.icon className="h-3.5 w-3.5" />
                          <span>{track.title}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Active Track Card */}
                {(() => {
                  const track = pathwaysData[activePathway]
                  const savings = track.standardPrice - track.fullPrice
                  const discountPct = Math.round((savings / track.standardPrice) * 100)

                  return (
                    <Card className="overflow-hidden border-border bg-card py-0 shadow-[var(--shadow-soft)]">
                      <div className="h-1.5 w-full bg-gradient-to-r from-[#231651] via-[#613399] to-[#D6FFF6]" />
                      <CardContent className="p-6 md:p-8 space-y-6">
                        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
                          <div className="space-y-4 lg:col-span-7">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variant="lavender">{track.badge}</Badge>
                              <span className="font-mono text-xs font-medium text-muted-foreground">
                                {track.duration}
                              </span>
                              <Badge variant="mint" className="text-[10px]">
                                {track.deliveryModes.join(" or ")}
                              </Badge>
                            </div>
                            <h3 className="font-display text-2xl font-extrabold text-[#231651] sm:text-3xl">
                              {track.title} Pathway
                            </h3>
                            <p className="text-sm font-semibold text-[#613399]">{track.tagline}</p>
                            <p className="text-sm leading-relaxed text-muted-foreground">{track.description}</p>

                            {/* Transparent Pricing Preview Box */}
                            <div className="rounded-2xl border border-border bg-[#F8FAFB] p-4 space-y-3">
                              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border/70 pb-3">
                                <div>
                                  <span className="text-xs text-muted-foreground line-through block">
                                    Standard: ₦{track.standardPrice.toLocaleString()}
                                  </span>
                                  <span className="font-display text-2xl font-extrabold text-[#231651]">
                                    ₦{track.fullPrice.toLocaleString()}
                                  </span>
                                  <span className="text-xs font-bold text-[#0A5C4A] ml-2">
                                    Full Payment (Save {discountPct}%)
                                  </span>
                                </div>
                                <div className="text-right">
                                  <span className="text-xs text-muted-foreground block">Instalment Option</span>
                                  <span className="font-mono text-xs font-bold text-[#613399]">
                                    50% Deposit: ₦{track.initialDeposit.toLocaleString()} (₦{track.instalmentTotal.toLocaleString()} total)
                                  </span>
                                </div>
                              </div>
                              <p className="text-[11px] text-muted-foreground">
                                Scholarship support is available for eligible applicants (₦20,500 application fee upon approval).
                              </p>
                            </div>

                            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                              <Button size="lg" variant="cta" asChild className="h-11 px-6 font-bold">
                                <Link href={`/register?programme=career-readiness&track=${track.key}`}>
                                  Apply for {track.title}
                                  <ArrowRight className="h-4 w-4" />
                                </Link>
                              </Button>
                              <Button size="lg" variant="outline-dark" asChild className="h-11 px-5 text-xs font-semibold">
                                <Link href="/admissions/programmes">
                                  View Full Pathway Syllabus
                                </Link>
                              </Button>
                            </div>
                          </div>

                          <div className="overflow-hidden rounded-2xl border border-border lg:col-span-5">
                            <img
                              src={track.image}
                              alt={track.imageAlt}
                              className="aspect-[16/10] w-full object-cover"
                            />
                          </div>
                        </div>

                        {/* Responsive Curriculum & Outcomes Row */}
                        <div className="grid gap-6 border-t border-border/80 pt-6 md:grid-cols-2">
                          <div className="space-y-3">
                            <h5 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                              Curriculum Progression &amp; Included Courses
                            </h5>
                            <div className="space-y-2">
                              {track.courses.map((course, idx) => (
                                <div
                                  key={course.name}
                                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/80 bg-[#F8FAFB] p-3 text-xs"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0 max-w-full">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#231651] font-mono text-[10px] font-bold text-[#D6FFF6]">
                                      0{idx + 1}
                                    </span>
                                    <span className="font-semibold text-[#150C33] break-words whitespace-normal leading-snug">
                                      {course.name}
                                    </span>
                                  </div>
                                  <Badge
                                    variant={course.free ? "mint" : "outline"}
                                    className="shrink-0 text-[10px]"
                                  >
                                    {course.tag}
                                  </Badge>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-4">
                            <div className="rounded-2xl border border-border bg-[#F8FAFB] p-5 space-y-3">
                              <h5 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                Target Career Outcomes
                              </h5>
                              <div className="flex flex-wrap gap-2">
                                {track.careers.map((career) => (
                                  <Badge key={career} variant="lavender" className="rounded-lg px-3 py-1 text-xs">
                                    {career}
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            <div className="rounded-2xl border border-border bg-[#F8FAFB] p-5 space-y-2 text-xs text-muted-foreground">
                              <div className="flex items-center gap-2 font-bold text-[#231651]">
                                <ShieldCheck className="h-4 w-4 text-[#0A5C4A]" />
                                <span>Graduation Clearance Requirements</span>
                              </div>
                              <ul className="space-y-1.5 pl-5 list-disc">
                                <li>100% completion of course video modules and assessments</li>
                                <li>At least 75% attendance across scheduled synchronous sessions</li>
                                <li>Passing rubric grade (&ge; 70%) on final hands-on Capstone Project</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })()}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="skill-acquisition"
              variants={fadeUp()}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="space-y-8"
            >
              {/* Skill Acquisition Banner */}
              <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-[var(--shadow-soft)]">
                <div className="grid lg:grid-cols-12">
                  <div className="space-y-4 p-6 md:p-8 lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="mint">Self-Paced Modular Mastery</Badge>
                      <Badge variant="lavender">100% Online Delivery</Badge>
                    </div>
                    <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#231651] md:text-3xl">
                      Skill Acquisition: Individual Digital Skills for Teens &amp; Adults
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
                      Built for secondary school students (13–18), undergraduates, and working professionals who want
                      to learn a single practical digital skill online with direct instructor messaging, modular projects, and a verifiable certificate.
                    </p>

                    {/* Standard Pricing Callout */}
                    <div className="rounded-2xl border border-border bg-[#F8FAFB] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <span className="text-muted-foreground line-through block">Standard Price: ₦80,000</span>
                        <span className="font-display text-xl font-extrabold text-[#231651]">₦50,000</span>
                        <span className="text-xs font-bold text-[#0A5C4A] ml-2">Full Payment Promo</span>
                      </div>
                      <div className="text-right">
                        <span className="text-muted-foreground block">Instalment Option</span>
                        <span className="font-mono font-bold text-[#613399]">₦30,000 Deposit (₦60,000 Total)</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 pt-1 text-xs font-medium text-[#231651] sm:grid-cols-2">
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#0A5C4A]" />
                        24/7 Unlimited Lesson Access
                      </span>
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#0A5C4A]" />
                        Direct In-App Instructor Support
                      </span>
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#0A5C4A]" />
                        2 Free Foundation Courses Included
                      </span>
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#0A5C4A]" />
                        Single or 50% Instalment Tuition
                      </span>
                    </div>
                  </div>
                  <div className="relative min-h-[240px] lg:col-span-5">
                    <img
                      src="/images/campus/virtual-hybrid-learning.jpg"
                      alt="African student participating in an online coding class from home with headphones"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Modular Course Grid with Full Pricing & Details */}
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {skillCourses.map((item) => (
                  <Card
                    key={item.title}
                    className="group flex flex-col justify-between overflow-hidden border-border bg-card py-0 transition-all duration-200 hover:-translate-y-1 hover:border-[#613399]/50 hover:shadow-[var(--shadow-lifted)]"
                  >
                    <div>
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#150C33]">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute left-3 top-3 flex items-center gap-2">
                          <span className="rounded-lg bg-[#150C33]/85 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#D6FFF6] backdrop-blur-sm">
                            {item.code}
                          </span>
                          <Badge variant="lavender" className="text-[10px] shadow-xs">
                            {item.level}
                          </Badge>
                        </div>
                      </div>

                      <div className="space-y-3 p-5">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{item.duration}</span>
                          <span className="font-semibold text-[#0A5C4A]">{item.delivery}</span>
                        </div>
                        <h4 className="font-display text-base font-bold text-[#231651]">{item.title}</h4>
                        <p className="text-xs leading-relaxed text-muted-foreground">{item.desc}</p>
                        
                        <div className="rounded-xl border border-border/80 bg-[#F8FAFB] p-2.5 text-[11px] text-muted-foreground space-y-1">
                          <span className="font-bold text-[#231651] block">Modules Preview:</span>
                          <span className="block leading-relaxed">{item.modulesPreview}</span>
                        </div>

                        {/* Pricing Preview */}
                        <div className="flex items-baseline justify-between border-t border-border/60 pt-3 text-xs">
                          <div>
                            <span className="text-[10px] text-muted-foreground line-through block">
                              ₦{item.standardPrice.toLocaleString()}
                            </span>
                            <span className="font-bold text-[#231651] text-base">
                              ₦{item.fullPrice.toLocaleString()}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] text-muted-foreground block">Instalment (50%)</span>
                            <span className="font-mono text-xs font-semibold text-[#613399]">
                              ₦{item.deposit.toLocaleString()} dep.
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 border-t border-border/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <Button size="sm" variant="cta" asChild className="h-9 px-4 text-xs font-bold w-full sm:w-auto">
                        <Link href={`/register?programme=skill-acquisition&course=${item.slug}`}>
                          Apply Now
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </Button>
                      <Button size="sm" variant="ghost" asChild className="h-9 text-xs font-semibold text-[#231651] w-full sm:w-auto">
                        <Link href={item.link}>
                          View Syllabus
                        </Link>
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>

              <div className="pt-2 text-center">
                <Button size="lg" variant="cta" asChild>
                  <Link href="/admissions/programmes">
                    Open Full Programme &amp; Course Selection
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </SectionShell>
  )
}
