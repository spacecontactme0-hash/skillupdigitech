/**
 * SkillUp Digitech Academy — Complete Master Course Catalogue Seeder
 * (AI-Integrated Edition — All 14 Programmes)
 *
 * Implements:
 * 1. All 14 Course tracks with exact descriptions, duration, level, tools & capstone deliverables.
 * 2. Complete modules, weekly/monthly timelines, and topic lessons for every course.
 * 3. Weekly Practical Assignments (30%), Monthly Projects (30%), Quizzes (10%), and Capstones (30%).
 * 4. Full Pricing Configurations (standard, full payment discount, installments, delivery modes).
 * 5. Programme-to-Course mappings for Career Readiness and Skill Acquisition.
 */

import fs from "node:fs"
import path from "node:path"
import { randomUUID } from "node:crypto"

function loadEnv(filePath: string) {
  if (!fs.existsSync(filePath)) return
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const idx = trimmed.indexOf("=")
    if (idx === -1) continue
    const key = trimmed.slice(0, idx).trim()
    let val = trimmed.slice(idx + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    if (!process.env[key]) process.env[key] = val
  }
}

loadEnv(path.resolve(".env.local"))
loadEnv(path.resolve(".env"))

import { getPool, closePool } from "../db/client"

export interface MasterCourseDefinition {
  code: string
  title: string
  slug: string
  category: string
  level: "beginner" | "intermediate" | "advanced"
  timeline: string
  durationHours: number
  entryLevel: string
  coreTools: string
  finalCapstone: string
  isFoundationCourse: boolean
  description: string
  thumbnail: string
  pricing: {
    standardPriceNgn: number
    fullPaymentPriceNgn: number
    instalmentTotalNgn: number
    depositPercentage: number
    balanceDueDays: number
    allowedDeliveryModes: string[]
  }
  modules: Array<{
    title: string
    timeline: string
    topics: string
    deliverable: string
    lessons: Array<{
      title: string
      type: "video" | "article" | "assignment" | "quiz"
      durationMinutes: number
      isFree: boolean
      summary: string
      topicsCovered: string[]
      deliverableDesc?: string
    }>
  }>
}

export const MASTER_COURSE_CATALOGUE: MasterCourseDefinition[] = [
  // 1. Basic Digital Literacy
  {
    code: "BDL-101",
    title: "Basic Digital Literacy",
    slug: "basic-digital-literacy",
    category: "Software Engineering Fundamentals",
    level: "beginner",
    timeline: "2 Weeks",
    durationHours: 30,
    entryLevel: "Complete Beginner",
    coreTools: "Windows/macOS, Word/Docs, Excel/Sheets, Gmail, Drive, Canva",
    finalCapstone: "Shared Digital Skills Portfolio & Practical Assessment",
    isFoundationCourse: true,
    thumbnail: "/images/courses/digital-literacy.png",
    description:
      "Designed for complete beginners with zero prior formal computer experience. Builds confidence across hardware, operating systems, office productivity, internet safety, cloud collaboration, and responsible intro to AI assistants.",
    pricing: {
      standardPriceNgn: 0,
      fullPaymentPriceNgn: 0,
      instalmentTotalNgn: 0,
      depositPercentage: 100,
      balanceDueDays: 0,
      allowedDeliveryModes: ["online", "hybrid"],
    },
    modules: [
      {
        title: "Module 1: Computer & OS Fundamentals",
        timeline: "Week 1 (Days 1–2)",
        topics:
          "Hardware vs. software; parts of a computer; safe startup/shutdown; mouse, keyboard & touch typing basics. Desktop navigation, files, folders, file extensions (.docx, .pdf, .jpg, .mp4), USB drives, and basic troubleshooting.",
        deliverable: "Organised personal/work folder structure + baseline typing speed test.",
        lessons: [
          {
            title: "Computer Hardware, Safe Startup & Touch Typing Fundamentals",
            type: "video",
            durationMinutes: 45,
            isFree: true,
            summary: "Understand physical computer architecture, safe operation, ergonomics, and touch typing techniques.",
            topicsCovered: ["Hardware vs. software", "Parts of a computer", "Startup/shutdown", "Touch typing fundamentals"],
          },
          {
            title: "Operating Systems, File Hierarchy & Desktop Navigation",
            type: "article",
            durationMinutes: 30,
            isFree: false,
            summary: "Master files, folders, extensions (.docx, .pdf, .jpg, .mp4), USB storage, and essential troubleshooting.",
            topicsCovered: ["Desktop navigation", "File extensions", "Folder trees", "USB drives & backups", "Basic troubleshooting"],
          },
          {
            title: "Lab Assignment: Personal Workspace Organisation & Baseline Typing Test",
            type: "assignment",
            durationMinutes: 60,
            isFree: false,
            summary: "Create a structured personal/work folder tree and complete your baseline typing speed assessment.",
            topicsCovered: ["Folder architecture", "Typing test benchmark", "Submission verification"],
            deliverableDesc: "Organised personal/work folder structure + baseline typing speed test result.",
          },
        ],
      },
      {
        title: "Module 2: Office Productivity Suite",
        timeline: "Week 1 (Days 3–5)",
        topics:
          "Word/Google Docs: formatting, headings, tables, images, spell check, PDF export. Excel/Sheets: cells, rows, columns, SUM/AVERAGE, sorting, and basic bar/pie charts. PowerPoint/Slides: layouts, visuals, and clean slide design.",
        deliverable: "Formatted 1-page CV & formal letter (PDF), monthly budget spreadsheet, and 5-slide intro deck.",
        lessons: [
          {
            title: "Word Processing & Professional Document Formatting",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Master headings, tables, typography, spell check, and clean PDF exports in Google Docs and Microsoft Word.",
            topicsCovered: ["Document hierarchy", "Typography & styles", "Tables & alignment", "PDF export standards"],
          },
          {
            title: "Spreadsheets Essentials: Formulas, Formatting & Charts",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Learn cells, rows, columns, SUM, AVERAGE, sorting, filters, and generating clean bar/pie charts.",
            topicsCovered: ["Cell references", "Basic formulas (SUM, AVERAGE)", "Data sorting", "Chart generation"],
          },
          {
            title: "Presentation Design & Visual Storytelling",
            type: "video",
            durationMinutes: 40,
            isFree: false,
            summary: "Build clean, professional 5-slide presentations using PowerPoint and Google Slides.",
            topicsCovered: ["Slide layouts", "Visual hierarchy", "Consistent styling", "Slide show delivery"],
          },
          {
            title: "Lab Assignment: Professional CV, Budget Sheet & Intro Deck",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Submit a formatted 1-page CV & formal letter in PDF, a monthly budget sheet, and a 5-slide introductory deck.",
            topicsCovered: ["CV drafting", "Financial budgeting formula", "Slide deck export"],
            deliverableDesc: "Formatted 1-page CV & formal letter (PDF), monthly budget spreadsheet, and 5-slide intro deck.",
          },
        ],
      },
      {
        title: "Module 3: Internet, Communication & Online Safety",
        timeline: "Week 2 (Days 1–3)",
        topics:
          "Wi-Fi, mobile data, browsers, smart search, and evaluating sources. Professional Gmail setup, email etiquette (CC/BCC, attachments), WhatsApp/Telegram for work, Zoom/Google Meet, and Google Calendar. Strong passwords, 2FA, spotting phishing/bank scams, and privacy settings.",
        deliverable: "Professional email sent with attachment + 2FA enabled on 3 accounts + phishing red-flag checklist.",
        lessons: [
          {
            title: "Internet Navigation, Search Strategies & Information Verification",
            type: "video",
            durationMinutes: 40,
            isFree: false,
            summary: "Master Wi-Fi/mobile data management, browser hygiene, search operators, and spotting reliable sources.",
            topicsCovered: ["Browsers & search operators", "Source credibility", "Data management"],
          },
          {
            title: "Workplace Digital Communication & Virtual Meetings",
            type: "article",
            durationMinutes: 35,
            isFree: false,
            summary: "Professional Gmail, CC/BCC etiquette, Google Calendar scheduling, Zoom and Google Meet protocols.",
            topicsCovered: ["Email etiquette", "Calendar invitations", "Virtual meeting etiquette", "Messaging for work"],
          },
          {
            title: "Cyber Hygiene: Strong Passwords, 2FA & Anti-Phishing",
            type: "video",
            durationMinutes: 45,
            isFree: false,
            summary: "Protect your accounts with password managers, two-factor authentication, and identify bank & email scams.",
            topicsCovered: ["Password security", "2FA setup", "Phishing indicators", "Social engineering defense"],
          },
          {
            title: "Lab Assignment: Secure Communication & 2FA Implementation",
            type: "assignment",
            durationMinutes: 60,
            isFree: false,
            summary: "Send a professional business email with attachments, activate 2FA on 3 platforms, and complete the phishing checklist.",
            topicsCovered: ["Email dispatch verification", "2FA screenshots", "Scam identification audit"],
            deliverableDesc: "Professional email sent with attachment + 2FA enabled on 3 accounts + phishing red-flag checklist.",
          },
        ],
      },
      {
        title: "Module 4: Cloud, Online Services & Modern Digital Tools",
        timeline: "Week 2 (Days 4–5)",
        topics:
          "Google Drive/OneDrive sharing and real-time collaboration. Safe mobile banking, online forms, and public portals (NIN, JAMB, CAC, job sites). Smartphone scanning, quick Canva flyers, PDF tools, and responsible intro to AI assistants.",
        deliverable: "Capstone: Shared Google Drive Digital Skills Portfolio + 45-minute practical assessment.",
        lessons: [
          {
            title: "Cloud Storage Collaboration: Google Drive & OneDrive",
            type: "video",
            durationMinutes: 45,
            isFree: false,
            summary: "Organise cloud workspaces, manage viewer/editor permissions, and collaborate in real-time.",
            topicsCovered: ["Cloud permissions", "Sharing links", "Version history", "Document collaboration"],
          },
          {
            title: "Navigating Public Portals & Everyday Digital Tools",
            type: "article",
            durationMinutes: 35,
            isFree: false,
            summary: "Safely navigate Nigerian public portals (NIN, CAC, JAMB, job portals), mobile banking, and scanning apps.",
            topicsCovered: ["Portal navigation", "Form submission hygiene", "Document scanning", "Intro to AI helpers"],
          },
          {
            title: "Capstone Project: Shared Digital Skills Portfolio & Practical Assessment",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Assemble your complete digital portfolio on Google Drive and complete the 45-minute practical assessment.",
            topicsCovered: ["Portfolio assembly", "Permission audit", "Comprehensive practical test"],
            deliverableDesc: "Shared Google Drive Digital Skills Portfolio + 45-minute practical assessment.",
          },
        ],
      },
    ],
  },

  // 2. Basic AI 101
  {
    code: "AI-101",
    title: "Basic AI 101",
    slug: "basic-ai-101",
    category: "Artificial Intelligence & Machine Learning",
    level: "beginner",
    timeline: "2 Weeks",
    durationHours: 30,
    entryLevel: "Beginner",
    coreTools: "ChatGPT, Claude, Gemini, Copilot, AI Media Tools",
    finalCapstone: "Prompt Playbook, AI Ethics Policy & Personal AI Workflow",
    isFoundationCourse: true,
    thumbnail: "/images/courses/ai-101.png",
    description:
      "Equips students, professionals, and entrepreneurs to leverage modern AI assistants, master prompt engineering, apply AI to daily work/study, and practice strict AI safety, privacy, and ethics.",
    pricing: {
      standardPriceNgn: 0,
      fullPaymentPriceNgn: 0,
      instalmentTotalNgn: 0,
      depositPercentage: 100,
      balanceDueDays: 0,
      allowedDeliveryModes: ["online", "hybrid"],
    },
    modules: [
      {
        title: "Module 1: AI Foundations & Modern AI Assistants",
        timeline: "Week 1 (Days 1–2)",
        topics:
          "AI vs. Machine Learning vs. Generative AI; debunking AI myths. How LLMs work (tokens, context, next-word prediction), hallucinations, and why humans must stay in the loop. Side-by-side comparison of ChatGPT, Claude, Gemini, and Copilot; account setup and privacy/data controls.",
        deliverable: "AI Assistant Comparison Sheet (3 tools tested on the same task) + privacy settings audit.",
        lessons: [
          {
            title: "Understanding Generative AI & Large Language Models",
            type: "video",
            durationMinutes: 45,
            isFree: true,
            summary: "Learn what generative AI is, how token prediction works, why hallucinations happen, and human-in-the-loop validation.",
            topicsCovered: ["AI vs. ML vs. GenAI", "Tokens & context windows", "Hallucinations", "Verification necessity"],
          },
          {
            title: "Auditing Modern AI Assistants: ChatGPT, Claude, Gemini & Copilot",
            type: "article",
            durationMinutes: 35,
            isFree: false,
            summary: "Compare the leading frontier AI assistants, their strengths, data privacy toggles, and account settings.",
            topicsCovered: ["Assistant comparison", "Privacy & data retention", "System instructions", "Tool selection"],
          },
          {
            title: "Lab Assignment: AI Assistant Comparison & Privacy Audit",
            type: "assignment",
            durationMinutes: 60,
            isFree: false,
            summary: "Benchmark 3 AI assistants on a single complex task and document their outputs along with your privacy settings.",
            topicsCovered: ["Multi-model testing", "Hallucination detection", "Privacy controls"],
            deliverableDesc: "AI Assistant Comparison Sheet (3 tools tested on the same task) + privacy settings audit.",
          },
        ],
      },
      {
        title: "Module 2: Leveraging Prompt Engineering",
        timeline: "Week 1 (Days 3–5)",
        topics:
          "Anatomy of a good prompt: Role, Context, Task, Format, and Constraints. Few-shot prompting (giving examples), controlling tone/length, iterating on weak outputs, and building reusable prompt templates.",
        deliverable: "Personal Prompt Playbook (15 tested, documented prompts for work/study with before/after refinements).",
        lessons: [
          {
            title: "The Anatomy of High-Performance Prompts",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Master the Role-Context-Task-Format-Constraints (RCTFC) prompting framework to get exact, high-quality responses.",
            topicsCovered: ["Role assignment", "Context framing", "Output format specifications", "Negative constraints"],
          },
          {
            title: "Advanced Prompting: Few-Shot, Delimiters & Iterative Refinement",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Use few-shot examples, markdown delimiters, chaining prompts, and iterative feedback loops.",
            topicsCovered: ["Few-shot prompting", "Chain of thought", "Delimiters", "Iterative tuning"],
          },
          {
            title: "Lab Assignment: Personal Prompt Playbook Formulation",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Create and document 15 tested, reusable prompt templates for your work or studies with before/after outputs.",
            topicsCovered: ["Prompt library creation", "Refinement logging", "Output verification"],
            deliverableDesc: "Personal Prompt Playbook (15 tested, documented prompts for work/study with before/after refinements).",
          },
        ],
      },
      {
        title: "Module 3: AI for Productivity, Research & Creative Work",
        timeline: "Week 2 (Days 1–3)",
        topics:
          "Drafting emails/reports while keeping your own voice; summarising long PDFs; search-enabled research and fact-checking citations. AI as a study partner, spreadsheet formula assistant, and meeting note summariser. Overview of AI image, audio, and video tools + CV/business workflows.",
        deliverable: "Verified 400-word AI-assisted report + Personal AI Workflow documenting time saved across 5 daily tasks.",
        lessons: [
          {
            title: "Productivity AI: Reports, Summaries, Formulas & Voice Preservation",
            type: "video",
            durationMinutes: 45,
            isFree: false,
            summary: "Draft reports, analyze PDFs, generate spreadsheet formulas, and transcribe meetings without losing your voice.",
            topicsCovered: ["Voice matching", "PDF synthesis", "Formula assistance", "Meeting summaries"],
          },
          {
            title: "Creative AI & Fact-Checked Research Workflows",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Search-augmented research, verifying primary citations, and an intro to AI visual, audio, and video generators.",
            topicsCovered: ["Citation checking", "Search grounding", "AI media overview", "Business workflows"],
          },
          {
            title: "Lab Assignment: Fact-Checked Report & Productivity Audit",
            type: "assignment",
            durationMinutes: 75,
            isFree: false,
            summary: "Produce a verified 400-word report with verified sources and a personal log of time saved on 5 tasks.",
            topicsCovered: ["Fact-checking citations", "Time-savings calculation", "Workflow mapping"],
            deliverableDesc: "Verified 400-word AI-assisted report + Personal AI Workflow documenting time saved across 5 daily tasks.",
          },
        ],
      },
      {
        title: "Module 4: AI Safety, Ethical Practices & Next Steps",
        timeline: "Week 2 (Days 4–5)",
        topics:
          "Bias and fairness in AI; data privacy (what never to paste into public AI tools). Copyright, consent, and honest disclosure. Spotting deepfakes, voice scams, and AI misinformation using verification tools. First taste of AI agents and no-code automation.",
        deliverable: "Capstone: 10-Rule Personal/Workplace AI Use Policy + Deepfake/Misinformation Audit + 5-min demo.",
        lessons: [
          {
            title: "AI Ethics, Bias, Confidentiality & Compliance",
            type: "video",
            durationMinutes: 45,
            isFree: false,
            summary: "Understand algorithmic bias, corporate confidentiality, intellectual property, and transparent AI disclosure.",
            topicsCovered: ["Data privacy boundaries", "Bias mitigation", "Copyright laws", "Disclosure guidelines"],
          },
          {
            title: "Identifying Deepfakes, Voice Clones & Synthetic Media",
            type: "article",
            durationMinutes: 35,
            isFree: false,
            summary: "Detect AI-generated synthetic media, voice phishing scams, and explore autonomous agents and automations.",
            topicsCovered: ["Deepfake forensics", "Audio cloning indicators", "Intro to agents"],
          },
          {
            title: "Capstone Project: AI Workplace Policy & Synthetic Media Audit",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Submit your 10-rule personal or corporate AI ethics policy and deepfake audit presentation.",
            topicsCovered: ["Ethics policy drafting", "Forensic analysis", "Live demonstration"],
            deliverableDesc: "Capstone: 10-Rule Personal/Workplace AI Use Policy + Deepfake/Misinformation Audit + 5-min demo.",
          },
        ],
      },
    ],
  },

  // 3. Full-Stack Development with AI (Flagship 6-Month Programme)
  {
    code: "FSD-301",
    title: "Full-Stack Development with AI",
    slug: "fullstack-development-with-ai",
    category: "Full-Stack Web Development",
    level: "beginner",
    timeline: "6 Months (24 Weeks)",
    durationHours: 180,
    entryLevel: "Beginner",
    coreTools: "VS Code, AI Coding Assistants, HTML/CSS, JS, React/TS, Node/Express, SQL/MongoDB, React Native/Expo, LLM APIs",
    finalCapstone: "Deployed Web + Mobile Full-Stack Product with AI Features",
    isFoundationCourse: false,
    thumbnail: "/images/courses/fullstack-dev.png",
    description:
      "A flagship end-to-end engineering programme that trains beginners to build web apps, secure backend APIs, cross-platform mobile apps, and integrated AI features—using AI coding assistants as a tutor and pair programmer while maintaining full code comprehension.",
    pricing: {
      standardPriceNgn: 220000,
      fullPaymentPriceNgn: 150000,
      instalmentTotalNgn: 160000,
      depositPercentage: 50,
      balanceDueDays: 30,
      allowedDeliveryModes: ["online", "hybrid"],
    },
    modules: [
      {
        title: "Month 1 (Weeks 1–4) — Module 1: Web Foundations with AI",
        timeline: "Month 1 (Weeks 1–4)",
        topics:
          "How the web works (HTTP, DNS, browsers, mobile apps), VS Code, CLI. Using AI as a coding tutor & pair programmer; reviewing and fixing AI-generated HTML/accessibility gaps. Semantic HTML, tables/forms, CSS selectors, box model, variables, Flexbox, CSS Grid, and mobile-first responsive design.",
        deliverable: "Deployed Responsive Portfolio Website (GitHub Pages / Netlify) with line-by-line code explanation.",
        lessons: [
          {
            title: "Web Architecture, CLI & AI-Assisted Development Environment",
            type: "video",
            durationMinutes: 50,
            isFree: true,
            summary: "Learn HTTP, DNS, terminal commands, VS Code setup, and prompting AI coding assistants for syntax explanations.",
            topicsCovered: ["Client-server model", "Terminal essentials", "AI coding tutor setup"],
          },
          {
            title: "Semantic HTML5, Web Accessibility (a11y) & Form Architecture",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Build accessible HTML structures, validate forms, and audit AI-generated markup for missing ARIA labels.",
            topicsCovered: ["Semantic tags", "Accessibility standards", "Form validation", "AI markup auditing"],
          },
          {
            title: "Modern CSS3: Flexbox, CSS Grid & Mobile-First Responsive Design",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Master CSS layout engines, CSS custom properties, media queries, and responsive design systems.",
            topicsCovered: ["Box model", "Flexbox alignment", "CSS Grid template areas", "Responsive breakpoints"],
          },
          {
            title: "Month 1 Milestone: Deployed Responsive Developer Portfolio",
            type: "assignment",
            durationMinutes: 120,
            isFree: false,
            summary: "Deploy a clean, responsive developer portfolio to Netlify or GitHub Pages with full source code documentation.",
            topicsCovered: ["Deployment pipelines", "Responsive verification", "Code walkthrough"],
            deliverableDesc: "Deployed Responsive Portfolio Website (GitHub Pages / Netlify) with line-by-line code explanation.",
          },
        ],
      },
      {
        title: "Month 2 (Weeks 5–8) — Module 2: JavaScript Essentials & AI Debugging",
        timeline: "Month 2 (Weeks 5–8)",
        topics:
          "Variables, data types, conditionals, loops; learning JS with AI as a tutor. Functions, scope, arrays (map/filter/reduce), objects, JSON, and debugging with browser DevTools + AI. DOM manipulation, events, form validation, async/await, fetch API, and localStorage.",
        deliverable: "Deployed Interactive Web App (e.g., Weather/Quiz App) with API integration, error handling & README.",
        lessons: [
          {
            title: "JavaScript Core: Syntax, Scope, Data Structures & Logic",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Variables, primitive vs reference types, closures, array methods (map, filter, reduce), and objects.",
            topicsCovered: ["let/const & hoisting", "Functions & closures", "Array iterations", "Object manipulation"],
          },
          {
            title: "DOM Manipulation, Event Bubbling & Dynamic UIs",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Select, manipulate, and generate DOM nodes, handle events, and create dynamic user interfaces.",
            topicsCovered: ["querySelector", "Event listeners", "DOM updates", "Event delegation"],
          },
          {
            title: "Asynchronous JavaScript: Promises, Fetch API & DevTools Debugging",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Fetch remote JSON data using async/await, handle HTTP errors, and debug logic with browser DevTools and AI.",
            topicsCovered: ["Promises & async/await", "Fetch API", "DevTools breakpoints", "AI-assisted debugging"],
          },
          {
            title: "Month 2 Milestone: Interactive Live-API Web Application",
            type: "assignment",
            durationMinutes: 120,
            isFree: false,
            summary: "Build and deploy an interactive weather or quiz web app that consumes public APIs with state persistence.",
            topicsCovered: ["API consumption", "Error handling states", "Local storage caching"],
            deliverableDesc: "Deployed Interactive Web App (e.g., Weather/Quiz App) with API integration, error handling & README.",
          },
        ],
      },
      {
        title: "Month 3 (Weeks 9–12) — Module 3: Git, React & Modern Frontend",
        timeline: "Month 3 (Weeks 9–12)",
        topics:
          "Git basics, GitHub branches, PRs, merge conflicts, npm, and AI-assisted commits/READMEs. React with Vite, components, JSX, props, styling, useState, useEffect, controlled forms, custom hooks, Context. React Router, TypeScript fundamentals for React, and Vercel/Netlify deployment.",
        deliverable: "Deployed Multi-Page React + TypeScript App consuming live API data.",
        lessons: [
          {
            title: "Collaborative Git & GitHub Workflows",
            type: "video",
            durationMinutes: 45,
            isFree: false,
            summary: "Master branching strategies, pull requests, resolving merge conflicts, and writing clean commits.",
            topicsCovered: ["Git init & branches", "PR reviews", "Merge conflict resolution", "Conventional commits"],
          },
          {
            title: "React Fundamentals: JSX, Props, State & Hooks",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Set up React with Vite, understand component lifecycles, props drilling, useState, and useEffect.",
            topicsCovered: ["Vite scaffolding", "Component architecture", "useState & useEffect", "Custom hooks"],
          },
          {
            title: "React Router, TypeScript for React & Global Context",
            type: "article",
            durationMinutes: 50,
            isFree: false,
            summary: "Implement multi-page client-side routing with React Router, type props and state with TypeScript, and share Context.",
            topicsCovered: ["React Router v6", "TypeScript React interfaces", "Context API", "Vercel deployment"],
          },
          {
            title: "Month 3 Milestone: Multi-Page React + TypeScript Production App",
            type: "assignment",
            durationMinutes: 150,
            isFree: false,
            summary: "Deploy a typed multi-page React application consuming live backend data with search, filtering, and responsive styling.",
            topicsCovered: ["TypeScript compilation", "Multi-route navigation", "Production deployment"],
            deliverableDesc: "Deployed Multi-Page React + TypeScript App consuming live API data.",
          },
        ],
      },
      {
        title: "Month 4 (Weeks 13–16) — Module 4: Backend & Databases",
        timeline: "Month 4 (Weeks 13–16)",
        topics:
          "Node.js runtime, ES modules, fs, HTTP requests, dotenv secrets. Express servers, REST/CRUD, middleware, validation, error handling, Postman testing. SQL (PostgreSQL/SQLite) & NoSQL (MongoDB/Mongoose) integration. Password hashing (bcrypt), JWT auth, OWASP vulnerabilities (XSS, CSRF, injection, CORS), Vitest/Jest API testing, and API deployment.",
        deliverable: "Deployed, Tested REST API with JWT Authentication, Input Validation & Rate Limiting.",
        lessons: [
          {
            title: "Node.js Runtime & Express.js REST API Architecture",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Build high-throughput RESTful servers using Node.js, Express middleware, centralized error handling, and Postman.",
            topicsCovered: ["Express routing", "Custom middleware", "CRUD lifecycle", "Postman collections"],
          },
          {
            title: "Database Modeling: PostgreSQL, Relational Schemas & Migrations",
            type: "article",
            durationMinutes: 50,
            isFree: false,
            summary: "Design normalized database tables, primary/foreign keys, joins, and execute migrations with Drizzle ORM.",
            topicsCovered: ["Relational schemas", "Foreign keys & joins", "ORM queries", "Database indexing"],
          },
          {
            title: "API Security: Password Hashing, JWT Authentication & OWASP Defenses",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Implement secure registration, bcrypt password hashing, JWT authorization headers, CORS, and rate limiting.",
            topicsCovered: ["Bcrypt hashing", "JWT generation & verification", "OWASP top 10 defense", "Rate limiting"],
          },
          {
            title: "Month 4 Milestone: Production Authenticated REST API",
            type: "assignment",
            durationMinutes: 150,
            isFree: false,
            summary: "Deploy a containerized or cloud-hosted REST API with JWT authentication, validation schemas, and automated test suites.",
            topicsCovered: ["API authentication tests", "Database persistence", "Cloud deployment"],
            deliverableDesc: "Deployed, Tested REST API with JWT Authentication, Input Validation & Rate Limiting.",
          },
        ],
      },
      {
        title: "Month 5 (Weeks 17–20) — Module 5: Mobile Development (React Native & Expo)",
        timeline: "Month 5 (Weeks 17–20)",
        topics:
          "Mobile landscape, Expo setup on real phones, core components (View, Text, ScrollView, Flexbox), and building mobile screens with AI help. Expo Router/React Navigation, FlatList, mobile forms, AsyncStorage/SecureStore. Connecting to your own backend API, mobile auth, camera/location/notifications, EAS test builds, and App/Play Store overview.",
        deliverable: "Full-Stack Mobile App (Expo EAS test build) connected to your backend API with auth & device features.",
        lessons: [
          {
            title: "Cross-Platform Mobile Foundations with React Native & Expo",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Scaffold mobile apps with Expo, configure hot reloading on physical phones, and master native UI primitives.",
            topicsCovered: ["Expo setup", "Native components (View, Text)", "Mobile Flexbox styling", "Mobile ergonomics"],
          },
          {
            title: "Mobile Navigation, High-Performance Lists & Secure Storage",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Implement Expo Router, stack/tab navigators, FlatList virtualization, and store auth tokens in SecureStore.",
            topicsCovered: ["Stack & Tab routing", "FlatList performance", "SecureStore auth tokens", "Touch interactions"],
          },
          {
            title: "Device APIs & Full-Stack Integration (Camera, Location, Push)",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Connect mobile apps to your deployed backend API, handle offline states, and access device camera and location.",
            topicsCovered: ["Backend API integration", "Camera permissions", "Offline state management", "EAS test builds"],
          },
          {
            title: "Month 5 Milestone: Full-Stack Mobile Application Build",
            type: "assignment",
            durationMinutes: 150,
            isFree: false,
            summary: "Deliver an installable EAS test build connected to your live backend API with authenticated mobile workflows.",
            topicsCovered: ["EAS build compilation", "End-to-end mobile flow", "Device testing"],
            deliverableDesc: "Full-Stack Mobile App (Expo EAS test build) connected to your backend API with auth & device features.",
          },
        ],
      },
      {
        title: "Month 6 (Weeks 21–24) — Module 6: AI Features, Pro Workflows & Capstone",
        timeline: "Month 6 (Weeks 21–24)",
        topics:
          "Calling OpenAI/Anthropic/Gemini APIs from your backend; structured JSON outputs, streaming responses, embeddings/retrieval, rate limits, moderation & key security. Agile sprints, PR reviews, CI/CD (GitHub Actions), spec-first AI development workflows, portfolio/interview prep.",
        deliverable: "Capstone: Deployed Full-Stack Product (Web + Mobile + AI-Powered API) + Case Study & 10-Min Live Demo.",
        lessons: [
          {
            title: "Engineering AI Features: LLM APIs, Streaming & Prompt Defenses",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Call LLM APIs safely from server endpoints, stream responses, enforce JSON schemas, and protect API keys.",
            topicsCovered: ["Server-side LLM calls", "Streaming responses", "Structured outputs", "Token budget defense"],
          },
          {
            title: "DevOps & Production Readiness: CI/CD, Monitoring & Code Audits",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Set up GitHub Actions CI/CD pipelines, automated testing, production environment variables, and error logging.",
            topicsCovered: ["GitHub Actions", "Automated test runs", "Environment isolation", "Uptime monitoring"],
          },
          {
            title: "Final Capstone Project: Production Web + Mobile + AI Product",
            type: "assignment",
            durationMinutes: 240,
            isFree: false,
            summary: "Ship a complete commercial-grade web app and mobile app powered by your AI-enabled backend API with live demo.",
            topicsCovered: ["End-to-end architecture", "Live product demonstration", "Technical case study documentation"],
            deliverableDesc: "Capstone: Deployed Full-Stack Product (Web + Mobile + AI-Powered API) + Case Study & 10-Min Live Demo.",
          },
        ],
      },
    ],
  },

  // 4. Frontend Engineering with AI (Remodeled)
  {
    code: "FED-201",
    title: "Frontend Engineering with AI",
    slug: "frontend-development",
    category: "Frontend Engineering",
    level: "beginner",
    timeline: "2–3 Months (8–12 Weeks)",
    durationHours: 90,
    entryLevel: "Beginner",
    coreTools: "VS Code, AI Pair Programmers, HTML5, CSS3, JS, Git, React, TypeScript, Vite, Vercel",
    finalCapstone: "Deployed Multi-Page React/TS Web App Built & Reviewed with AI",
    isFoundationCourse: false,
    thumbnail: "/images/courses/frontend-dev.png",
    description:
      "Remodeled to train job-ready frontend engineers who pair core HTML, CSS, JavaScript, and React mastery with modern AI-assisted development—learning how to prompt for UI scaffolding, audit AI-generated code for accessibility/bugs, and ship production web apps faster.",
    pricing: {
      standardPriceNgn: 120000,
      fullPaymentPriceNgn: 80000,
      instalmentTotalNgn: 90000,
      depositPercentage: 50,
      balanceDueDays: 30,
      allowedDeliveryModes: ["online", "hybrid"],
    },
    modules: [
      {
        title: "Weeks 1–2 — Module 1: Web Foundations, HTML5, CSS3 & AI Pair Programming",
        timeline: "Weeks 1–2",
        topics:
          "How the web works, VS Code, CLI, browser DevTools. Using AI as a coding tutor and pair programmer; auditing and fixing AI-generated semantic HTML and accessibility gaps. CSS selectors, box model, typography, variables, Flexbox, CSS Grid, and mobile-first responsive design.",
        deliverable: "Deployed Responsive Portfolio Website (GitHub Pages / Netlify) with audited accessible code.",
        lessons: [
          {
            title: "Web Mechanics & AI-Assisted Semantic HTML5",
            type: "video",
            durationMinutes: 50,
            isFree: true,
            summary: "Scaffold clean semantic web pages and audit AI-generated markup for missing ARIA tags and landmark elements.",
            topicsCovered: ["Browser rendering", "Semantic tags", "Accessibility audits", "AI prompt scaffolding"],
          },
          {
            title: "Modern CSS3: Flexbox, Grid & Mobile-First Layouts",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Write responsive CSS using Flexbox, Grid, custom properties, and verify layout behavior across viewports.",
            topicsCovered: ["CSS Box model", "Flexbox layouts", "CSS Grid systems", "Responsive media queries"],
          },
          {
            title: "Milestone 1: Accessible Responsive Developer Portfolio",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Deploy an audited, accessible portfolio website with zero horizontal overflow and passing Lighthouse audits.",
            topicsCovered: ["Lighthouse audit", "Cross-browser testing", "Static deployment"],
            deliverableDesc: "Deployed Responsive Portfolio Website (GitHub Pages / Netlify) with audited accessible code.",
          },
        ],
      },
      {
        title: "Weeks 3–4 — Module 2: JavaScript Essentials, DOM & AI Debugging",
        timeline: "Weeks 3–4",
        topics:
          "Variables (let/const), data types, conditionals, loops, functions, arrays (map/filter/reduce), objects, JSON. Using AI to explain errors, write practice tests, and debug alongside browser DevTools breakpoints. DOM selection, event listeners, dynamic elements, and form validation.",
        deliverable: "Interactive Task Manager / Calculator App with full client-side validation.",
        lessons: [
          {
            title: "JavaScript Core Logic & Modern ES6+ Patterns",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Master variables, scope, arrow functions, destructuring, array pipelines, and debugging with AI.",
            topicsCovered: ["ES6+ syntax", "Scope & closures", "Array transformations", "AI error explanation"],
          },
          {
            title: "Dynamic DOM Engineering & Client-Side Validation",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Handle user inputs, validate form constraints in real time, and dynamically render reactive components.",
            topicsCovered: ["DOM event loops", "Form validation rules", "Dynamic lists", "Error feedback UI"],
          },
          {
            title: "Milestone 2: Interactive Task & Calculator Application",
            type: "assignment",
            durationMinutes: 100,
            isFree: false,
            summary: "Build an interactive task manager or calculator featuring persistent state and validated inputs.",
            topicsCovered: ["Event handling", "Data persistence", "Validation UX"],
            deliverableDesc: "Interactive Task Manager / Calculator App with full client-side validation.",
          },
        ],
      },
      {
        title: "Weeks 5–6 — Module 3: Async JavaScript, APIs & AI-Assisted Git Workflow",
        timeline: "Weeks 5–6",
        topics:
          "Promises, async/await, fetch API (GET/POST), loading/error states, and localStorage. Git branching, pull requests, merge conflicts, npm/package management, and AI-assisted commit messages & README documentation (with manual review).",
        deliverable: "API-Driven Interactive Web App (Weather/Quiz/Directory) managed via Git PR workflow.",
        lessons: [
          {
            title: "Async Data Fetching & State Lifecycle Management",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Manage async operations with Promises and async/await while gracefully handling loading and network error states.",
            topicsCovered: ["HTTP methods", "Async/await", "Loading spinners", "Error recovery"],
          },
          {
            title: "Professional Git PR Workflow & Package Management",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Use npm packages, maintain feature branches, review PRs, and leverage AI for concise commit documentation.",
            topicsCovered: ["npm dependencies", "Branching strategy", "PR reviews", "Commit conventions"],
          },
          {
            title: "Milestone 3: Live API-Powered Directory Application",
            type: "assignment",
            durationMinutes: 120,
            isFree: false,
            summary: "Develop and deploy an API-backed searchable web application managed completely through GitHub pull requests.",
            topicsCovered: ["API integration", "Git collaboration", "Caching with localStorage"],
            deliverableDesc: "API-Driven Interactive Web App (Weather/Quiz/Directory) managed via Git PR workflow.",
          },
        ],
      },
      {
        title: "Weeks 7–8 — Module 4: React Fundamentals, Hooks & Routing",
        timeline: "Weeks 7–8",
        topics:
          "Vite setup, components, JSX, props, lists/keys, CSS Modules / Tailwind. useState, useEffect, controlled forms, custom hooks, and Context API. React Router (nested routes, params), prompting AI for reusable UI components, and deploying to Vercel/Netlify.",
        deliverable: "8-Week Core Milestone: Deployed Multi-Page React App consuming live API data.",
        lessons: [
          {
            title: "Modern React with Vite & Component Composition",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Scaffold modern React projects with Vite, write reusable components, pass props, and apply Tailwind CSS styling.",
            topicsCovered: ["Vite ecosystem", "JSX expressions", "Component hierarchy", "Tailwind styling"],
          },
          {
            title: "State Management: useState, useEffect, Custom Hooks & Routing",
            type: "article",
            durationMinutes: 50,
            isFree: false,
            summary: "Coordinate component state, synchronize side-effects, build custom hooks, and configure multi-page client routing.",
            topicsCovered: ["useState hooks", "useEffect lifecycles", "React Router routes", "Context sharing"],
          },
          {
            title: "8-Week Core Milestone: Multi-Page React Application",
            type: "assignment",
            durationMinutes: 150,
            isFree: false,
            summary: "Deliver a production-deployed multi-page React application consuming live data with responsive design.",
            topicsCovered: ["Production build", "Multi-route handling", "Vercel deployment"],
            deliverableDesc: "8-Week Core Milestone: Deployed Multi-Page React App consuming live API data.",
          },
        ],
      },
      {
        title: "Weeks 9–10 (3-Mo Track) — Module 5: TypeScript, State Management & Quality Audits",
        timeline: "Weeks 9–10",
        topics:
          "Global state (Context vs. Redux Toolkit). TypeScript fundamentals and typing React props, state, and API responses. AI-assisted unit/component test generation (Vitest & React Testing Library), Lighthouse performance, and accessibility audits.",
        deliverable: "Typed React feature module with passing unit tests and >90 Lighthouse performance/a11y score.",
        lessons: [
          {
            title: "TypeScript for React: Strict Typings & Interfaces",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Enforce type safety across React components, custom hooks, event handlers, and remote API responses.",
            topicsCovered: ["TypeScript interfaces", "Generic types", "Typed props & state", "API payload types"],
          },
          {
            title: "Automated Testing & Performance Optimization",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Generate unit tests with Vitest & React Testing Library, optimize bundle sizes, and achieve >90 Lighthouse scores.",
            topicsCovered: ["Vitest component tests", "Mocking fetch calls", "Lighthouse optimization", "Bundle analysis"],
          },
          {
            title: "Milestone 5: Production-Grade Typed React Module with Tests",
            type: "assignment",
            durationMinutes: 120,
            isFree: false,
            summary: "Deliver a strictly-typed React feature module with passing test coverage and audited performance metrics.",
            topicsCovered: ["Unit test pass rate", "Zero type errors", "Performance benchmarks"],
            deliverableDesc: "Typed React feature module with passing unit tests and >90 Lighthouse performance/a11y score.",
          },
        ],
      },
      {
        title: "Weeks 11–12 (3-Mo Track) — Module 6: Next.js, AI Frontend Integration & Capstone",
        timeline: "Weeks 11–12",
        topics:
          "Next.js basics (file routing, server/client components). Building AI user interfaces (streaming text responses, loading/error/citation states, safe API calls without exposing keys). Spec-first AI workflows, code reviews, and technical interview prep.",
        deliverable: "Capstone: Production-Deployed React/Next.js Application (with AI UI feature) + Case Study & Live Demo.",
        lessons: [
          {
            title: "Next.js App Router Architecture & Server Components",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Master server vs client components, layouts, metadata optimization, and server-side rendering.",
            topicsCovered: ["App Router layouts", "Server vs. client components", "SEO metadata", "Route handlers"],
          },
          {
            title: "Engineering AI Interfaces: Streaming Text & Citation UX",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Build streaming AI chat UIs, render markdown outputs, display interactive citation cards, and secure keys.",
            topicsCovered: ["Streaming text UI", "Markdown rendering", "Citation tooltips", "Safe API boundaries"],
          },
          {
            title: "Capstone Project: Production Next.js Application with AI UI Features",
            type: "assignment",
            durationMinutes: 180,
            isFree: false,
            summary: "Ship and present a full production Next.js application integrating live AI capabilities with a technical case study.",
            topicsCovered: ["Production deployment", "Live demo presentation", "Portfolio case study"],
            deliverableDesc: "Capstone: Production-Deployed React/Next.js Application (with AI UI feature) + Case Study & Live Demo.",
          },
        ],
      },
    ],
  },

  // 5. Backend Engineering with AI (Remodeled)
  {
    code: "BED-201",
    title: "Backend Engineering with AI",
    slug: "backend-development",
    category: "Backend Engineering",
    level: "intermediate",
    timeline: "2–3 Months (8–12 Weeks)",
    durationHours: 90,
    entryLevel: "Beginner–Intermediate",
    coreTools: "Node.js, Express, PostgreSQL/MongoDB, Postman, JWT, LLM APIs, Vitest/Jest, Docker, GitHub Actions",
    finalCapstone: "Deployed, Authenticated AI-Enabled Production REST API",
    isFoundationCourse: false,
    thumbnail: "/images/courses/backend-dev.png",
    description:
      "Remodeled to train server-side engineers who build secure, scalable Node.js/Express and database-backed APIs—while leveraging AI for rapid debugging/testing and engineering production backend endpoints that power LLM, streaming, and RAG features safely.",
    pricing: {
      standardPriceNgn: 120000,
      fullPaymentPriceNgn: 80000,
      instalmentTotalNgn: 90000,
      depositPercentage: 50,
      balanceDueDays: 30,
      allowedDeliveryModes: ["online", "hybrid"],
    },
    modules: [
      {
        title: "Weeks 1–2 — Module 1: Node.js, HTTP & AI-Assisted Server Scripting",
        timeline: "Weeks 1–2",
        topics:
          "Node.js runtime, event loop, ES modules, fs, path, npm scripts, Git workflow. HTTP methods, status codes, fetch in Node, and dotenv secret management. Using AI coding assistants for scaffolding, code explanations, and writing clean documentation.",
        deliverable: "Node.js CLI utility & HTTP data-processing service hosted on GitHub.",
        lessons: [
          {
            title: "Node.js Architecture & Asynchronous Event Loop",
            type: "video",
            durationMinutes: 50,
            isFree: true,
            summary: "Understand non-blocking I/O, event loops, buffer management, filesystem manipulation, and environment variables.",
            topicsCovered: ["Event loop mechanics", "fs & path modules", "ES Modules", "dotenv security"],
          },
          {
            title: "HTTP Protocol, Status Codes & Server-Side Networking",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Master HTTP request-response headers, content types, status codes, and server-side data processing pipelines.",
            topicsCovered: ["HTTP headers", "Status codes", "Data streaming", "CLI utilities"],
          },
          {
            title: "Milestone 1: Node.js Data Processing Service & CLI Tool",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Build and document a CLI automation tool and data-processing server hosted in a public GitHub repository.",
            topicsCovered: ["CLI argument parsing", "Error handling", "Documentation"],
            deliverableDesc: "Node.js CLI utility & HTTP data-processing service hosted on GitHub.",
          },
        ],
      },
      {
        title: "Weeks 3–4 — Module 2: Express.js & RESTful API Architecture",
        timeline: "Weeks 3–4",
        topics:
          "Express servers, routing, request/response lifecycle, REST/CRUD principles. Custom middleware, input validation, centralized error handling, and testing/documenting APIs with Postman collections. Using AI to generate OpenAPI specs and edge-case test payloads.",
        deliverable: "Documented CRUD REST API with validation, error handling, and Postman collection.",
        lessons: [
          {
            title: "RESTful API Design & Express Middleware Architecture",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Design REST resources, implement custom request loggers, body parsers, and centralized error handlers.",
            topicsCovered: ["REST resource modeling", "Express router", "Middleware execution chain", "Error middleware"],
          },
          {
            title: "Schema Validation & Postman API Documentation",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Enforce strict request payload schemas with Zod, generate OpenAPI specifications, and organize Postman suites.",
            topicsCovered: ["Zod validation", "OpenAPI specs", "Postman tests", "Edge case testing"],
          },
          {
            title: "Milestone 2: Documented Multi-Resource REST API",
            type: "assignment",
            durationMinutes: 110,
            isFree: false,
            summary: "Build an Express API with full CRUD endpoints, payload validation, custom error responses, and exported Postman docs.",
            topicsCovered: ["CRUD endpoints", "Validation error formatting", "Postman documentation"],
            deliverableDesc: "Documented CRUD REST API with validation, error handling, and Postman collection.",
          },
        ],
      },
      {
        title: "Weeks 5–6 — Module 3: Databases & Data Modelling (SQL & NoSQL)",
        timeline: "Weeks 5–6",
        topics:
          "SQL vs. NoSQL trade-offs. Relational modelling with PostgreSQL/SQLite (tables, keys, joins, migrations). Document modelling with MongoDB and Mongoose. Connecting Express via ORM/drivers and using AI to assist with schema design and SQL query optimisation.",
        deliverable: "Database-backed multi-resource API (e.g., Users, Products & Orders).",
        lessons: [
          {
            title: "Relational Modeling with PostgreSQL & Drizzle ORM",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Model complex relational schemas, primary/foreign keys, one-to-many and many-to-many relations, and indexing.",
            topicsCovered: ["PostgreSQL schemas", "Relations & joins", "ORM query builders", "Database migrations"],
          },
          {
            title: "Document Modeling with MongoDB & Query Optimization",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Understand document databases, embedded documents vs references, and optimize SQL queries using EXPLAIN.",
            topicsCovered: ["MongoDB schemas", "Aggregation pipelines", "SQL index tuning", "Query plans"],
          },
          {
            title: "Milestone 3: Database-Backed Multi-Resource API",
            type: "assignment",
            durationMinutes: 130,
            isFree: false,
            summary: "Deliver an e-commerce or school management API with relational models, transaction handling, and migration scripts.",
            topicsCovered: ["Relational integrity", "Database transactions", "Seed scripts"],
            deliverableDesc: "Database-backed multi-resource API (e.g., Users, Products & Orders).",
          },
        ],
      },
      {
        title: "Weeks 7–8 — Module 4: Authentication, Security & File Handling",
        timeline: "Weeks 7–8",
        topics:
          "Password hashing (bcrypt), salting, sessions vs. JWTs, RBAC, auth middleware. Securing against XSS, CSRF, SQL/NoSQL injection, CORS, and rate limiting. Auditing AI-generated backend code for security flaws; file uploads (Multer & cloud storage).",
        deliverable: "8-Week Core Milestone: Deployed, Secure REST API with JWT Auth, Validation & Rate Limiting.",
        lessons: [
          {
            title: "Enterprise Authentication: Passwords, JWT & Role-Based Access Control",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Implement secure password salting/hashing, JWT authorization middleware, refresh tokens, and RBAC permissions.",
            topicsCovered: ["Bcrypt algorithms", "JWT signature validation", "RBAC authorization", "HttpOnly cookies"],
          },
          {
            title: "Web Security Defenses & Cloud File Storage",
            type: "article",
            durationMinutes: 50,
            isFree: false,
            summary: "Mitigate SQL injection, prevent brute-force attacks with rate limiters, configure CORS headers, and handle file uploads.",
            topicsCovered: ["Injection prevention", "Rate limiting", "CORS security", "Multer & cloud storage"],
          },
          {
            title: "8-Week Core Milestone: Deployed Secure Authenticated API",
            type: "assignment",
            durationMinutes: 150,
            isFree: false,
            summary: "Deploy an authenticated backend API to Render or Railway with complete security guards and documentation.",
            topicsCovered: ["Security audit pass", "JWT access verification", "Cloud deployment"],
            deliverableDesc: "8-Week Core Milestone: Deployed, Secure REST API with JWT Auth, Validation & Rate Limiting.",
          },
        ],
      },
      {
        title: "Weeks 9–10 (3-Mo Track) — Module 5: Engineering AI Endpoints, Streaming & RAG Backends",
        timeline: "Weeks 9–10",
        topics:
          "Calling OpenAI, Anthropic, and Gemini APIs securely from the server. System prompts, structured JSON output validation, streaming responses, and embeddings/retrieval pipelines. Token cost control, caching, prompt-injection defense, moderation, and per-user rate limits.",
        deliverable: "AI-Powered Backend Service (e.g., streaming chat/summariser or RAG endpoint) with server-side key protection & rate limiting.",
        lessons: [
          {
            title: "Backend AI Integration: LLM SDKs, Streaming & Key Protection",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Invoke OpenAI and Gemini SDKs server-side, stream SSE chunks to clients, and implement server-side rate limits.",
            topicsCovered: ["LLM SDK initialization", "Server-Sent Events (SSE)", "API key vaulting", "Token budgeting"],
          },
          {
            title: "RAG Backends: Embeddings, Vector Search & Content Moderation",
            type: "article",
            durationMinutes: 50,
            isFree: false,
            summary: "Generate vector embeddings, perform similarity search, defend against prompt injections, and filter outputs.",
            topicsCovered: ["Vector embeddings", "Cosine similarity search", "Prompt injection defense", "Content moderation"],
          },
          {
            title: "Milestone 5: Production AI Streaming & Retrieval Endpoint",
            type: "assignment",
            durationMinutes: 140,
            isFree: false,
            summary: "Deliver a backend service that ingests documents, retrieves matching context, and streams grounded AI responses.",
            topicsCovered: ["Vector retrieval pipeline", "Streaming chunk test", "Security guardrails"],
            deliverableDesc: "AI-Powered Backend Service (e.g., streaming chat/summariser or RAG endpoint) with server-side key protection & rate limiting.",
          },
        ],
      },
      {
        title: "Weeks 11–12 (3-Mo Track) — Module 6: TypeScript, Automated Testing, Docker & CI/CD",
        timeline: "Weeks 11–12",
        topics:
          "Typing Express routes and services with TypeScript. Unit and API integration testing with Vitest/Jest (including mocking LLM responses). Docker containerisation, GitHub Actions CI/CD, cloud deployment, logging, and uptime monitoring.",
        deliverable: "Capstone: Production-Deployed, Containerised AI-Enabled REST API with CI/CD, Docs & Live Demo.",
        lessons: [
          {
            title: "Type-Safe Backend Engineering & Automated Integration Testing",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Refactor Express to TypeScript, write end-to-end API integration tests using Vitest, and mock LLM calls.",
            topicsCovered: ["Express in TypeScript", "Vitest integration tests", "Mocking third-party APIs", "Code coverage"],
          },
          {
            title: "Docker Containerization & GitHub Actions CI/CD Pipelines",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Write multi-stage Dockerfiles, run containers locally, and automate builds and tests via GitHub Actions.",
            topicsCovered: ["Dockerfile optimization", "Docker Compose", "GitHub Actions workflows", "Cloud deployment"],
          },
          {
            title: "Capstone Project: Containerized AI Production API with CI/CD",
            type: "assignment",
            durationMinutes: 180,
            isFree: false,
            summary: "Ship a containerized, thoroughly tested, and documented AI-enabled production API with live demonstrations.",
            topicsCovered: ["Containerized deployment", "Automated pipeline run", "Live API demo"],
            deliverableDesc: "Capstone: Production-Deployed, Containerised AI-Enabled REST API with CI/CD, Docs & Live Demo.",
          },
        ],
      },
    ],
  },

  // 6. AI Engineering
  {
    code: "AIE-201",
    title: "AI Engineering",
    slug: "ai-engineering",
    category: "Artificial Intelligence & Machine Learning",
    level: "intermediate",
    timeline: "3 Months (12 Weeks)",
    durationHours: 120,
    entryLevel: "Beginner–Intermediate",
    coreTools: "Python, Git, PyTorch/Scikit-learn, LLM APIs, Vector DBs, FastAPI, Docker",
    finalCapstone: "Deployed, Evaluated AI Agent / RAG Application",
    isFoundationCourse: false,
    thumbnail: "/images/courses/ai-engineering.png",
    description:
      "Intensive technical track taking learners from Python and classical ML/deep learning fundamentals to building, evaluating, securing, and deploying production RAG systems and autonomous AI agents.",
    pricing: {
      standardPriceNgn: 150000,
      fullPaymentPriceNgn: 100000,
      instalmentTotalNgn: 110000,
      depositPercentage: 50,
      balanceDueDays: 30,
      allowedDeliveryModes: ["online", "hybrid"],
    },
    modules: [
      {
        title: "Weeks 1–2 — Module 1: Python, Git & Data Foundations",
        timeline: "Weeks 1–2",
        topics:
          "AI system lifecycle. Python foundations (data structures, OOP, virtual environments, type hints, logging). Git/GitHub branching, PRs, unit testing. Pandas, NumPy, SQL basics, data cleaning, and exploratory data analysis.",
        deliverable: "GitHub-hosted Python data utility + cleaned dataset EDA notebook.",
        lessons: [
          {
            title: "Modern Python Engineering: OOP, Type Hints & Clean Architecture",
            type: "video",
            durationMinutes: 55,
            isFree: true,
            summary: "Master Python OOP, virtual environments, type hints, error handling, logging, and professional Git workflows.",
            topicsCovered: ["Python type annotations", "OOP design", "Virtualenv & Poetry", "Logging best practices"],
          },
          {
            title: "Numerical Computing & Data Manipulation with NumPy & Pandas",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Manipulate tensors and tabular datasets, handle missing values, and perform exploratory data analysis (EDA).",
            topicsCovered: ["NumPy vectorized operations", "Pandas DataFrame indexing", "Data cleaning", "Feature scaling"],
          },
          {
            title: "Milestone 1: Cleaned Dataset EDA Notebook & Python Utility",
            type: "assignment",
            durationMinutes: 100,
            isFree: false,
            summary: "Publish a GitHub repository containing an exploratory data analysis notebook and reusable Python data utility.",
            topicsCovered: ["Exploratory data analysis", "Clean code standards", "Git documentation"],
            deliverableDesc: "GitHub-hosted Python data utility + cleaned dataset EDA notebook.",
          },
        ],
      },
      {
        title: "Weeks 3–4 — Module 2: Applied ML & Deep Learning Essentials",
        timeline: "Weeks 3–4",
        topics:
          "Supervised learning (regression, classification, scikit-learn pipelines), evaluation metrics (precision, recall, F1, ROC-AUC), overfitting, and tuning. Neural network fundamentals, PyTorch/Keras training loops, pretrained models, and embeddings/tokenisation.",
        deliverable: "Packaged ML/neural model with saved weights and evaluation report.",
        lessons: [
          {
            title: "Machine Learning Pipelines with Scikit-Learn",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Train regression and classification models, tune hyperparameters with cross-validation, and evaluate F1/ROC-AUC.",
            topicsCovered: ["Scikit-learn pipelines", "Cross-validation", "Classification metrics", "Hyperparameter tuning"],
          },
          {
            title: "Deep Learning Fundamentals & PyTorch Training Loops",
            type: "article",
            durationMinutes: 50,
            isFree: false,
            summary: "Build feedforward neural networks, implement backpropagation loops in PyTorch, and fine-tune pretrained weights.",
            topicsCovered: ["Tensors & autograd", "PyTorch Module & DataLoader", "Loss functions & optimizers", "Model checkpointing"],
          },
          {
            title: "Milestone 2: Packaged ML Model & Performance Evaluation Report",
            type: "assignment",
            durationMinutes: 120,
            isFree: false,
            summary: "Deliver a trained model artifact with saved weights, inference script, and comprehensive performance evaluation.",
            topicsCovered: ["Model serialization", "Inference pipeline", "Metric scorecard"],
            deliverableDesc: "Packaged ML/neural model with saved weights and evaluation report.",
          },
        ],
      },
      {
        title: "Weeks 5–6 — Module 3: Generative AI, LLM APIs & Structured Outputs",
        timeline: "Weeks 5–6",
        topics:
          "Transformer/LLM engineering fundamentals (context windows, temperature, latency vs. cost, hosted APIs vs. open-weight/local models). System prompting, JSON schema enforcement, structured outputs, and function/tool calling.",
        deliverable: "Structured-output LLM application using OpenAI/Gemini/Anthropic or local model API.",
        lessons: [
          {
            title: "Transformer Architecture & Large Language Model Mechanics",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Understand self-attention mechanisms, context token limits, temperature sampling, and open-weight vs proprietary models.",
            topicsCovered: ["Self-attention & transformers", "Context windows", "Temperature & top-p", "Model selection tradeoffs"],
          },
          {
            title: "Structured Outputs, JSON Schemas & Function Calling",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Enforce strict JSON schemas using Pydantic, define function/tool calling declarations, and parse LLM decisions.",
            topicsCovered: ["Pydantic validation", "Function calling declarations", "Deterministic JSON output", "Error recovery"],
          },
          {
            title: "Milestone 3: Structured-Output LLM Application",
            type: "assignment",
            durationMinutes: 120,
            isFree: false,
            summary: "Build an application that extracts, validates, and acts upon complex structured JSON outputs from LLM calls.",
            topicsCovered: ["Pydantic schemas", "Tool execution", "Cost optimization"],
            deliverableDesc: "Structured-output LLM application using OpenAI/Gemini/Anthropic or local model API.",
          },
        ],
      },
      {
        title: "Weeks 7–8 — Module 4: Embeddings, Vector Search & Production RAG",
        timeline: "Weeks 7–8",
        topics:
          "Document parsing, chunking strategies, metadata, and embedding models. Vector databases, hybrid search, and reranking. Grounded generation with citations and refusal/abstention logic. Systematic RAG evaluation (precision/recall@k, faithfulness, regression test sets).",
        deliverable: "Grounded Document Q&A RAG system evaluated against a 25-question benchmark.",
        lessons: [
          {
            title: "Vector Search Foundations: Chunking Strategies & Embedding Models",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Parse complex PDFs, design semantic chunking strategies, generate dense embeddings, and store them in vector databases.",
            topicsCovered: ["Document parsing", "Semantic chunking", "Embedding distance metrics", "Vector DB indexing (Pinecone/Qdrant)"],
          },
          {
            title: "Advanced RAG Architecture, Hybrid Search & Systematic Evaluation",
            type: "article",
            durationMinutes: 50,
            isFree: false,
            summary: "Combine dense and BM25 sparse search with rerankers, enforce grounded citations, and evaluate RAG triad metrics.",
            topicsCovered: ["Hybrid search & reranking", "Grounding citations", "RAG Triad (faithfulness, answer relevance)", "Benchmark testing"],
          },
          {
            title: "Milestone 4: Grounded Document Q&A RAG Benchmark System",
            type: "assignment",
            durationMinutes: 140,
            isFree: false,
            summary: "Deploy a RAG system evaluated against a 25-question benchmark showing 0% hallucinations and verified source citations.",
            topicsCovered: ["RAG benchmark execution", "Hallucination mitigation", "Citation accuracy"],
            deliverableDesc: "Grounded Document Q&A RAG system evaluated against a 25-question benchmark.",
          },
        ],
      },
      {
        title: "Weeks 9–10 — Module 5: AI Agents, Tool Use & Multimodal Systems",
        timeline: "Weeks 9–10",
        topics:
          "Agent loops, planning, tool selection, short- and long-term memory, and state management. Multi-agent orchestration patterns. Multimodal inputs (vision, audio, document understanding). Prompt injection defense, tool permissions, budgets, and human-in-the-loop approvals.",
        deliverable: "Constrained multi-tool AI agent with action logging and human approval gates.",
        lessons: [
          {
            title: "Autonomous Agent Architectures: Planning, Memory & Tool Execution",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Implement ReAct agent loops, planning heuristics, short/long-term memory persistence, and dynamic tool invocation.",
            topicsCovered: ["ReAct loop architecture", "Memory systems", "Dynamic tool execution", "State graphs"],
          },
          {
            title: "Multimodal Systems & Guardrails: Prompt Injections & Approval Gates",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Integrate vision and audio models, implement prompt injection filters, permission budgets, and human approvals.",
            topicsCovered: ["Multimodal vision APIs", "Indirect prompt injections", "Human-in-the-loop gates", "Action logging"],
          },
          {
            title: "Milestone 5: Guardrailed Multi-Tool AI Agent System",
            type: "assignment",
            durationMinutes: 130,
            isFree: false,
            summary: "Build an autonomous agent with external web/database tools, hard budget constraints, and human confirmation triggers.",
            topicsCovered: ["Tool execution security", "Action audit log", "Human approval workflow"],
            deliverableDesc: "Constrained multi-tool AI agent with action logging and human approval gates.",
          },
        ],
      },
      {
        title: "Weeks 11–12 — Module 6: AI Backend APIs, MLOps, Security & Capstone",
        timeline: "Weeks 11–12",
        topics:
          "Exposing AI pipelines via FastAPI (async, streaming responses, auth, rate limits) and connecting a clean web UI. Docker containerisation, CI/CD, observability (latency, token cost, error monitoring), and security/governance audits.",
        deliverable: "Capstone: Deployed, containerised AI Application/Agent with API, UI, evaluation scorecard, risk register & live demo.",
        lessons: [
          {
            title: "High-Performance AI APIs with FastAPI & Docker Containers",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Wrap AI models in asynchronous FastAPI endpoints with streaming SSE, Dockerize the runtime, and monitor latency.",
            topicsCovered: ["FastAPI async routes", "SSE streaming endpoints", "Docker containerization", "Latency profiling"],
          },
          {
            title: "LLMOps Observability, Cost Monitoring & Governance Audits",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Track token expenditures, log latency percentiles, maintain model evaluation regression suites, and manage risk registers.",
            topicsCovered: ["Token cost tracking", "Telemetry & tracing", "Security risk registers", "Continuous evaluation"],
          },
          {
            title: "Final Capstone Project: Deployed Production AI Agent Application",
            type: "assignment",
            durationMinutes: 200,
            isFree: false,
            summary: "Deploy an end-to-end containerized AI application with live API, frontend UI, evaluation scorecard, and live demo.",
            topicsCovered: ["Full containerized deployment", "Live demo presentation", "Evaluation scorecard"],
            deliverableDesc: "Capstone: Deployed, containerised AI Application/Agent with API, UI, evaluation scorecard, risk register & live demo.",
          },
        ],
      },
    ],
  },

  // 7. AI Automation
  {
    code: "AIA-201",
    title: "AI Automation",
    slug: "ai-automation",
    category: "Artificial Intelligence & Machine Learning",
    level: "beginner",
    timeline: "2–3 Months (8–12 Weeks)",
    durationHours: 90,
    entryLevel: "Beginner",
    coreTools: "Make, Zapier, n8n, Postman, LLM APIs, WhatsApp/CRM, Docker",
    finalCapstone: "Supervised End-to-End Business Automation System",
    isFoundationCourse: false,
    thumbnail: "/images/courses/ai-automation.png",
    description:
      "Trains non-coders, operations specialists, and agency builders to map business processes, integrate apps via APIs/webhooks, build AI-powered workflows in Make, Zapier, and n8n, deploy WhatsApp/CRM agents, and productise automation services.",
    pricing: {
      standardPriceNgn: 120000,
      fullPaymentPriceNgn: 80000,
      instalmentTotalNgn: 90000,
      depositPercentage: 50,
      balanceDueDays: 30,
      allowedDeliveryModes: ["online", "hybrid"],
    },
    modules: [
      {
        title: "Weeks 1–2 — Module 1: Process Mapping, APIs & Webhooks",
        timeline: "Weeks 1–2",
        topics:
          "Rules-based vs. AI automation; scoring tasks by time/cost/error risk; flowcharting triggers, decisions, and exceptions. HTTP methods (GET/POST), JSON payloads, Postman testing, webhooks, API keys, and OAuth security.",
        deliverable: "Business process map + 5 live Postman API/webhook tests.",
        lessons: [
          {
            title: "Business Process Auditing & Automation Flowcharting",
            type: "video",
            durationMinutes: 50,
            isFree: true,
            summary: "Audit business workflows, quantify human time and error bottlenecks, and design robust process flowcharts.",
            topicsCovered: ["Process audit frameworks", "Trigger-action-decision flowcharts", "Error risk scoring"],
          },
          {
            title: "API Fundamentals, Webhooks & Postman Payload Testing",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Understand HTTP methods, request headers, JSON formatting, webhook receivers, and API authentication.",
            topicsCovered: ["GET & POST methods", "Webhook listeners", "API key authentication", "Postman testing"],
          },
          {
            title: "Milestone 1: Business Automation Map & Live Webhook Tests",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Submit a comprehensive business process flowchart along with 5 verified Postman API and webhook tests.",
            topicsCovered: ["Flowchart validation", "Webhook payload capture", "API documentation"],
            deliverableDesc: "Business process map + 5 live Postman API/webhook tests.",
          },
        ],
      },
      {
        title: "Weeks 3–4 — Module 2: No-Code Automation Platforms (Make, Zapier, n8n)",
        timeline: "Weeks 3–4",
        topics:
          "Scenarios, Zaps, nodes, credentials, filters, routers, branching, and data transformations. Building lead-capture-to-CRM flows, scheduled reports, and robust error handling (retries, fallbacks, alerts, deduplication).",
        deliverable: "3 working business automations with error alerts built across Make and n8n.",
        lessons: [
          {
            title: "Mastering Make & Zapier: Scenarios, Routers & Data Transformers",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Build multi-step automated scenarios, configure routers, filters, array aggregators, and text parsers in Make.",
            topicsCovered: ["Make scenario architecture", "Routers & condition filters", "Data aggregators", "Custom variables"],
          },
          {
            title: "Fault-Tolerant Automation: Error Handlers, Retries & Deduplication",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Implement rollback mechanisms, automatic retry queues, fallback routes, deduplication hashes, and Slack alerts.",
            topicsCovered: ["Error directives (Resume, Ignore, Commit)", "Deduplication algorithms", "Incident alerting"],
          },
          {
            title: "Milestone 2: Multi-Branch Business Automation Suite",
            type: "assignment",
            durationMinutes: 110,
            isFree: false,
            summary: "Deploy 3 active automation scenarios across Make and n8n featuring comprehensive exception handling.",
            topicsCovered: ["Multi-branch workflows", "Automated error alerts", "Live data flow"],
            deliverableDesc: "3 working business automations with error alerts built across Make and n8n.",
          },
        ],
      },
      {
        title: "Weeks 5–6 — Module 3: LLM Workflows, Classification & RAG",
        timeline: "Weeks 5–6",
        topics:
          "Production system prompts, JSON schemas, and connecting OpenAI/Anthropic/Gemini nodes. Token cost control and fallbacks. Grounding workflows with business FAQs/documents (vector stores). Classifying leads, extracting invoice/email data, and human review queues.",
        deliverable: "AI-Powered Lead & Document Processor with accuracy and time-saved report.",
        lessons: [
          {
            title: "Integrating LLM Nodes: Extraction, Classification & Schema Enforcement",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Connect AI nodes into automation pipelines to extract invoice fields, categorize customer intents, and validate JSON.",
            topicsCovered: ["LLM integration nodes", "Structured JSON extraction", "Intent classification", "Token cost controls"],
          },
          {
            title: "Grounding Automations: Knowledge Bases & Human Approval Queues",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Ground automations on business knowledge bases and route ambiguous edge cases to human review queues.",
            topicsCovered: ["Vector knowledge grounding", "Human review triggers", "Confidence thresholds"],
          },
          {
            title: "Milestone 3: AI Document Extraction & Lead Routing System",
            type: "assignment",
            durationMinutes: 120,
            isFree: false,
            summary: "Deliver an automated workflow that extracts invoice and email data with accuracy metrics and time-saved analysis.",
            topicsCovered: ["Data extraction accuracy", "Time-saved calculation", "Human-in-the-loop test"],
            deliverableDesc: "AI-Powered Lead & Document Processor with accuracy and time-saved report.",
          },
        ],
      },
      {
        title: "Weeks 7–8 — Module 4: Conversational, Messaging & Marketing Agents",
        timeline: "Weeks 7–8",
        topics:
          "Conversation design, memory, and human handoff. WhatsApp Business API, Telegram, SMS, and website chatbots; speed-to-lead (<60 sec) qualification and calendar booking. CRM pipelines, social content approval flows (Telegram/Slack), email nurture, and review automation.",
        deliverable: "8-Week Core Milestone: Live Multi-Channel AI Receptionist & CRM Lead Automation Suite.",
        lessons: [
          {
            title: "WhatsApp & Omnichannel AI Receptionist Architecture",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Connect WhatsApp Business API and web widgets to autonomous assistants with calendar booking and CRM updates.",
            topicsCovered: ["WhatsApp Business API", "Speed-to-lead qualification", "Google Calendar booking", "CRM sync"],
          },
          {
            title: "Marketing Automation: Social Approval & Review Workflows",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Automate social media post drafting, approval triggers in Telegram/Slack, and automated review collection.",
            topicsCovered: ["Social approval flows", "Review generation funnels", "Email nurture triggers"],
          },
          {
            title: "8-Week Core Milestone: Omnichannel AI Lead Concierge",
            type: "assignment",
            durationMinutes: 140,
            isFree: false,
            summary: "Launch a live multi-channel AI assistant providing instant lead qualification, booking, and CRM updates.",
            topicsCovered: ["Speed-to-lead under 60s", "Live booking confirmation", "CRM pipeline movement"],
            deliverableDesc: "8-Week Core Milestone: Live Multi-Channel AI Receptionist & CRM Lead Automation Suite.",
          },
        ],
      },
      {
        title: "Weeks 9–10 (3-Mo Track) — Module 5: Tool-Using Agents, Self-Hosting & Reliability",
        timeline: "Weeks 9–10",
        topics:
          "Building bounded tool-using agents with guardrails and logging. Docker basics and self-hosting n8n on a VPS with HTTPS, domains, and backups. Monitoring, uptime checks, token budgets, privacy/data protection compliance.",
        deliverable: "Self-hosted n8n instance + monitored multi-tool agent with runbook & privacy checklist.",
        lessons: [
          {
            title: "Self-Hosting n8n on a Cloud VPS with Docker & SSL",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Deploy an enterprise self-hosted n8n instance on a cloud VPS with Docker Compose, Traefik SSL, and automated backups.",
            topicsCovered: ["VPS server provisioning", "Docker Compose n8n", "SSL certificate automation", "Backup strategies"],
          },
          {
            title: "Tool-Using Agents with Budget Limits & Data Privacy Compliance",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Equip n8n AI agents with database lookup tools while enforcing strict token budget limits and NDPR privacy policies.",
            topicsCovered: ["Agent tool bindings", "Token budget caps", "NDPR / GDPR data compliance", "Operational runbooks"],
          },
          {
            title: "Milestone 5: Self-Hosted Production n8n Instance & Operational Runbook",
            type: "assignment",
            durationMinutes: 130,
            isFree: false,
            summary: "Deliver a live, self-hosted n8n environment running monitored multi-tool agents with privacy documentation.",
            topicsCovered: ["VPS deployment validation", "Token monitoring", "Privacy compliance checklist"],
            deliverableDesc: "Self-hosted n8n instance + monitored multi-tool agent with runbook & privacy checklist.",
          },
        ],
      },
      {
        title: "Weeks 11–12 (3-Mo Track) — Module 6: Productisation, Client Delivery & Capstone",
        timeline: "Weeks 11–12",
        topics:
          "Niche selection, service packages (setup + retainer), process audits, proposals, ROI business cases, client onboarding, and handover packs.",
        deliverable: "Capstone: Supervised End-to-End Business Automation + Client Case Study & 10-Min Live Demo.",
        lessons: [
          {
            title: "Productizing AI Automation Services: Retainers, Audits & Proposals",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Package automation services into setup fees + monthly maintenance retainers, write proposals, and calculate ROI.",
            topicsCovered: ["Retainer pricing models", "Client discovery audits", "ROI business calculations", "Proposals & contracts"],
          },
          {
            title: "Client Onboarding, Handover Packs & Ongoing Maintenance",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Manage client credentials securely, build custom Loom training videos, and deliver documented client handover packs.",
            topicsCovered: ["Credential management", "SOP handover packs", "Maintenance SLAs"],
          },
          {
            title: "Final Capstone Project: End-to-End Commercial Automation System",
            type: "assignment",
            durationMinutes: 180,
            isFree: false,
            summary: "Deploy and present a complete real or mock client automation system with client case study and live demo.",
            topicsCovered: ["End-to-end automation verification", "Client ROI metrics", "Live presentation"],
            deliverableDesc: "Capstone: Supervised End-to-End Business Automation + Client Case Study & 10-Min Live Demo.",
          },
        ],
      },
    ],
  },

  // 8. Canva Design & Brand Studio (New Course)
  {
    code: "CDB-201",
    title: "Canva Design & Brand Studio",
    slug: "canva-design-brand-studio",
    category: "UI/UX & Product Design",
    level: "beginner",
    timeline: "2 Months (8 Weeks)*",
    durationHours: 60,
    entryLevel: "Beginner",
    coreTools: "Canva, Canva AI (Magic Tools), Brand Kits, Gumroad/Selar",
    finalCapstone: "Digital Design Portfolio, Brand Pack & Mini-Business Kit",
    isFoundationCourse: false,
    thumbnail: "/images/courses/canva-design.png",
    description:
      "Practical visual communication course for creators, small business owners, and aspiring freelance designers. Teaches design fundamentals, high-converting social media graphics, brand kits, Canva AI tools, print materials, and monetising templates/design services.",
    pricing: {
      standardPriceNgn: 80000,
      fullPaymentPriceNgn: 50000,
      instalmentTotalNgn: 60000,
      depositPercentage: 50,
      balanceDueDays: 30,
      allowedDeliveryModes: ["online", "hybrid"],
    },
    modules: [
      {
        title: "Week 1 — Module 1: Design Principles & Canva Interface",
        timeline: "Week 1",
        topics:
          "Why design matters for local businesses; hierarchy, contrast, alignment, and white space. Colour psychology, palettes, and font pairing. Canva workspace tour: templates, elements, text, uploads, and project folders.",
        deliverable: "Redesign of 3 poor designs + brand mood board + first custom Canva post.",
        lessons: [
          {
            title: "Core Design Fundamentals: Hierarchy, Contrast & Typography",
            type: "video",
            durationMinutes: 45,
            isFree: true,
            summary: "Master visual hierarchy, the rule of thirds, font pairing, and color psychology for business graphics.",
            topicsCovered: ["Visual hierarchy", "Font pairing rules", "Color palettes", "Canva workspace"],
          },
          {
            title: "Canva Studio Mastery: Elements, Grids, Frames & Project Organisation",
            type: "article",
            durationMinutes: 35,
            isFree: false,
            summary: "Navigate Canva tools, custom dimensions, grid alignments, folders, and efficient asset management.",
            topicsCovered: ["Canva tools", "Grid systems", "Asset management", "Keyboard shortcuts"],
          },
          {
            title: "Assignment: Design Makeover & Brand Moodboard",
            type: "assignment",
            durationMinutes: 75,
            isFree: false,
            summary: "Redesign 3 poorly structured designs, assemble a brand moodboard, and design your first original Canva post.",
            topicsCovered: ["Design critique", "Moodboard curation", "Original layout design"],
            deliverableDesc: "Redesign of 3 poor designs + brand mood board + first custom Canva post.",
          },
        ],
      },
      {
        title: "Week 2 — Module 2: Social Media Graphics & Carousels",
        timeline: "Week 2",
        topics:
          "Post and story dimensions for Instagram, Facebook, WhatsApp, and LinkedIn. Designing cohesive multi-slide carousels; photo cropping, background removal, frames, and customising templates without looking generic.",
        deliverable: "Social Media Set: 5 single posts, 1 multi-slide carousel, and 5 story frames exported in correct sizes.",
        lessons: [
          {
            title: "Platform Dimensions & High-Converting Carousel Anatomy",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Design multi-slide educational carousels with seamless transitions, hook slides, and strong calls-to-action.",
            topicsCovered: ["Platform aspect ratios", "Seamless carousel continuity", "Hook design", "Visual storytelling"],
          },
          {
            title: "Image Manipulation in Canva: Cutouts, Shadows & Depth",
            type: "article",
            durationMinutes: 35,
            isFree: false,
            summary: "Use one-click background removers, realistic drop shadows, custom frames, and image filters.",
            topicsCovered: ["Background removal", "Drop shadow positioning", "Duotone effects", "Custom frames"],
          },
          {
            title: "Assignment: Cohesive Multi-Platform Social Media Suite",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Produce 5 single post graphics, 1 seamless multi-slide carousel, and 5 story assets in exact platform dimensions.",
            topicsCovered: ["Aspect ratio compliance", "Carousel cohesion", "Export optimization"],
            deliverableDesc: "Social Media Set: 5 single posts, 1 multi-slide carousel, and 5 story frames exported in correct sizes.",
          },
        ],
      },
      {
        title: "Week 3 — Module 3: Brand Kits, Documents & Presentations",
        timeline: "Week 3",
        topics:
          "Logo basics and setting up a Canva Brand Kit (colours, fonts, logos). Designing high-impact flyers, posters, professional CVs, formal letters, and clean slide decks with charts.",
        deliverable: "Brand Kit + branded CV, 1-page flyer, and 6-slide presentation.",
        lessons: [
          {
            title: "Brand Kit Architecture: Color Codes, Typography & Logos",
            type: "video",
            durationMinutes: 45,
            isFree: false,
            summary: "Set up and manage Canva Brand Kits with primary/secondary palettes, branded fonts, and logo variations.",
            topicsCovered: ["Brand kit setup", "HEX color codes", "Typography styles", "Brand consistency"],
          },
          {
            title: "Designing Corporate Documents, Flyers & Slide Decks",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Create professional business flyers, executive CVs, formal letters, and clean presentation slides with integrated charts.",
            topicsCovered: ["Corporate letterhead", "Executive CV formatting", "Event flyers", "Presentation charts"],
          },
          {
            title: "Assignment: Corporate Brand Kit & Document Pack",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Deliver a standardized Brand Kit, a branded modern CV, a marketing flyer, and a 6-slide corporate pitch deck.",
            topicsCovered: ["Brand kit enforcement", "Document typography", "Chart formatting"],
            deliverableDesc: "Brand Kit + branded CV, 1-page flyer, and 6-slide presentation.",
          },
        ],
      },
      {
        title: "Week 4 — Module 4: Video, Animation & Canva AI Tools",
        timeline: "Week 4",
        topics:
          "Short videos and Reels in Canva (clips, text, music, exports). Animating text and elements with smooth transitions. Mastering Canva AI (Magic Studio tools, AI image, text, and layout helpers) while keeping brand control.",
        deliverable: "Complete Brand & Design Pack including a short animated promotional video.",
        lessons: [
          {
            title: "Canva Video Studio: Motion Graphics & Social Reels",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Edit short-form promotional clips, sync audio, apply text animations, and export 9:16 high-definition Reels.",
            topicsCovered: ["Video timeline", "Text animation transitions", "Audio syncing", "Video exports"],
          },
          {
            title: "Mastering Canva Magic Studio: Generative AI for Designers",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Use Magic Expand, Magic Eraser, Magic Morph, and Magic Write while maintaining strict human design standards.",
            topicsCovered: ["Magic Expand", "Magic Eraser", "AI copy generation", "Human design review"],
          },
          {
            title: "Assignment: Complete Brand Pack & Animated Video Promo",
            type: "assignment",
            durationMinutes: 100,
            isFree: false,
            summary: "Assemble a complete branded promotional package featuring static assets and a smooth 15-second animated video promo.",
            topicsCovered: ["Motion design quality", "Audio balance", "Brand identity cohesion"],
            deliverableDesc: "Complete Brand & Design Pack including a short animated promotional video.",
          },
        ],
      },
      {
        title: "Week 5 — Module 5: Print & Business Materials",
        timeline: "Week 5",
        topics:
          "Designing business cards, letterheads, posters, banners, menus, invoices, receipts, and price lists. Print preparation: bleed, crop marks, resolution, colour modes, and print-ready PDF exports.",
        deliverable: "Print-ready business card, poster, and invoice template + real local printer quotes.",
        lessons: [
          {
            title: "Print Production Standards: CMYK, Bleed, Resolution & Trim Lines",
            type: "video",
            durationMinutes: 45,
            isFree: false,
            summary: "Master print preparation rules: 300 DPI resolution, 3mm bleed margins, crop marks, and color space fidelity.",
            topicsCovered: ["RGB vs. CMYK", "Bleed & margins", "Print-ready PDF exports", "DPI resolution"],
          },
          {
            title: "Designing Collateral: Business Cards, Menus, Invoices & Price Lists",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Design commercial business cards, roll-up banners, restaurant menus, invoices, and price lists ready for print.",
            topicsCovered: ["Card dimensions", "Roll-up banners", "Table layout for pricing", "Invoice templates"],
          },
          {
            title: "Assignment: Print Collateral Suite & Real Printer Costing",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Deliver print-ready PDFs for a business card, poster, and invoice with real commercial printer cost quotes.",
            topicsCovered: ["Print PDF verification", "Bleed inspection", "Print cost quotation"],
            deliverableDesc: "Print-ready business card, poster, and invoice template + real local printer quotes.",
          },
        ],
      },
      {
        title: "Week 6 — Module 6: Client Briefs & Personal Branding",
        timeline: "Week 6",
        topics:
          "Interpreting client briefs (goals, audience, deadlines). Creating promotional content packs for local businesses. Personal branding assets (LinkedIn banners, profile photos, bio graphics) and handling client revisions professionally.",
        deliverable: "Live local business mini-project (5 social posts + flyer) with before/after feedback case study.",
        lessons: [
          {
            title: "Interpreting Client Creative Briefs & Discovery Questions",
            type: "video",
            durationMinutes: 45,
            isFree: false,
            summary: "Extract client goals, target demographics, and brand guidelines from raw briefs, and establish revision rules.",
            topicsCovered: ["Client questionnaires", "Scope definition", "Managing revision rounds", "Creative feedback"],
          },
          {
            title: "Personal Branding for Freelance Designers",
            type: "article",
            durationMinutes: 35,
            isFree: false,
            summary: "Design your personal freelance assets: LinkedIn banner, profile picture badge, rate card, and case study slides.",
            topicsCovered: ["Personal brand identity", "Social banners", "Rate cards", "Portfolio presentation"],
          },
          {
            title: "Assignment: Local Business Design Sprint & Revision Case Study",
            type: "assignment",
            durationMinutes: 100,
            isFree: false,
            summary: "Execute a design sprint for a local business (5 social assets + flyer) and document before/after client revisions.",
            topicsCovered: ["Client brief delivery", "Revision handling", "Case study documentation"],
            deliverableDesc: "Live local business mini-project (5 social posts + flyer) with before/after feedback case study.",
          },
        ],
      },
      {
        title: "Week 7 — Module 7: Earning with Canva & Digital Products",
        timeline: "Week 7",
        topics:
          "Monetisation paths: freelancing, social media retainers, and selling Canva templates/digital products on Gumroad and Selar. Packaging services, pricing, quotes, deposits, and client outreach.",
        deliverable: "3 priced service packages + live freelance/social profile + 1 sellable Canva template pack.",
        lessons: [
          {
            title: "Monetizing Design: Service Retainers & Template Stores",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Package graphic design services into monthly retainers and create sellable Canva template packs on Selar and Gumroad.",
            topicsCovered: ["Monthly retainers", "Template link sharing", "Selar / Gumroad setup", "Deposit policies"],
          },
          {
            title: "Client Acquisition, Proposals & Contracts",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Write persuasive freelance proposals, quote fair pricing, handle contracts, and conduct respectful cold outreach.",
            topicsCovered: ["Proposal templates", "Pricing formulas", "Payment milestones", "Outreach scripts"],
          },
          {
            title: "Assignment: Service Offer Launch & Sellable Digital Product",
            type: "assignment",
            durationMinutes: 110,
            isFree: false,
            summary: "Publish 3 clear service tiers, launch your professional profile, and publish a live, sellable Canva template pack.",
            topicsCovered: ["Package formulation", "Live template link", "Profile launch"],
            deliverableDesc: "3 priced service packages + live freelance/social profile + 1 sellable Canva template pack.",
          },
        ],
      },
      {
        title: "Week 8 — Module 8: Portfolio Website & Final Assessment",
        timeline: "Week 8",
        topics:
          "Curating best work and case studies; building and publishing a public Canva portfolio website or PDF. Practical assessment prep and presentation coaching.",
        deliverable: "Capstone: Public Digital Portfolio & Mini-Business Kit + Practical Assessment & 5-Min Presentation.",
        lessons: [
          {
            title: "Curating a High-Converting Design Portfolio",
            type: "video",
            durationMinutes: 45,
            isFree: false,
            summary: "Select your strongest commercial projects, write compelling problem-solution case studies, and format your website.",
            topicsCovered: ["Project curation", "Case study storytelling", "Canva portfolio website", "Mobile optimization"],
          },
          {
            title: "Pitching Creative Work & Live Client Presentations",
            type: "article",
            durationMinutes: 35,
            isFree: false,
            summary: "Learn presentation techniques, answering design critique constructively, and closing client design agreements.",
            topicsCovered: ["Presentation confidence", "Design defense", "Closing contracts"],
          },
          {
            title: "Final Capstone: Public Digital Portfolio & Mini-Business Kit",
            type: "assignment",
            durationMinutes: 150,
            isFree: false,
            summary: "Present your published portfolio website, brand pack, service menu, and complete your practical exam.",
            topicsCovered: ["Live portfolio link", "Mini-business kit", "Live 5-minute presentation"],
            deliverableDesc: "Capstone: Public Digital Portfolio & Mini-Business Kit + Practical Assessment & 5-Min Presentation.",
          },
        ],
      },
    ],
  },

  // 9. Graphic Design
  {
    code: "GD-201",
    title: "Graphic Design",
    slug: "graphic-design",
    category: "UI/UX & Product Design",
    level: "beginner",
    timeline: "2 Months (8 Weeks)",
    durationHours: 60,
    entryLevel: "Beginner",
    coreTools: "Adobe Photoshop, Illustrator, InDesign, Canva, Figma",
    finalCapstone: "Complete Brand Identity System & Behance Portfolio",
    isFoundationCourse: false,
    thumbnail: "/images/courses/graphic-design.png",
    description:
      "Commercial visual design programme using industry-standard software (Photoshop, Illustrator, InDesign, Figma, Canva) to build complete brand identity systems, marketing campaigns, print/packaging collateral, and a client-ready Behance portfolio.",
    pricing: {
      standardPriceNgn: 90000,
      fullPaymentPriceNgn: 50000,
      instalmentTotalNgn: 60000,
      depositPercentage: 50,
      balanceDueDays: 30,
      allowedDeliveryModes: ["online", "hybrid"],
    },
    modules: [
      {
        title: "Week 1 — Module 1: Design Fundamentals, Colour & Typography",
        timeline: "Week 1",
        topics:
          "Design terminology (raster vs. vector, DPI/PPI, RGB/CMYK, bleed). Elements & principles (hierarchy, balance, contrast, alignment, white space). Colour psychology/schemes (HEX/CMYK), font pairing, kerning/leading, and grid composition.",
        deliverable: "Moodboard + 3-poster set (luxury, corporate, event) demonstrating grids, colour & type.",
        lessons: [
          {
            title: "The Rules of Visual Communication: Grid Systems & Typography",
            type: "video",
            durationMinutes: 50,
            isFree: true,
            summary: "Master typography anatomy, kerning, leading, color harmony, and multi-column modular grid systems.",
            topicsCovered: ["Raster vs vector", "Typography anatomy", "Color theory & psychology", "Grid composition"],
          },
          {
            title: "Elements & Principles of Commercial Design",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Study visual balance, contrast ratios, negative space, and focal points in corporate and luxury advertising.",
            topicsCovered: ["Visual hierarchy", "Negative space", "Focal point dominance", "Design terminology"],
          },
          {
            title: "Assignment: 3-Poster Typographic Design Series",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Design a 3-poster set (luxury brand, corporate conference, cultural festival) showing grid and typographic mastery.",
            topicsCovered: ["Typographic poster design", "Moodboard creation", "Grid application"],
            deliverableDesc: "Moodboard + 3-poster set (luxury, corporate, event) demonstrating grids, colour & type.",
          },
        ],
      },
      {
        title: "Week 2 — Module 2: Adobe Photoshop & Visual Manipulation",
        timeline: "Week 2",
        topics:
          "Workspace, artboards, layers, selections, background removal, non-destructive layer/clipping masks, blending modes, adjustment layers, retouching, lighting/shadows, and smart objects.",
        deliverable: "Social media promotional flyer + realistic multi-image photo manipulation.",
        lessons: [
          {
            title: "Adobe Photoshop: Non-Destructive Editing & Layer Masks",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Master the pen tool, select and mask workspaces, smart objects, clipping masks, and adjustment layers.",
            topicsCovered: ["Selections & masking", "Smart objects", "Adjustment layers", "Blending modes"],
          },
          {
            title: "Photo Retouching, Lighting Compositing & Color Grading",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Perform natural frequency separation retouching, match light angles, and blend composite images seamlessly.",
            topicsCovered: ["Frequency separation", "Cast shadow creation", "Light source matching", "Color lookup tables"],
          },
          {
            title: "Assignment: Surreal Photo Manipulation & Commercial Flyer",
            type: "assignment",
            durationMinutes: 110,
            isFree: false,
            summary: "Produce a polished promotional advertising flyer and a realistic composite image merging at least 4 source assets.",
            topicsCovered: ["Multi-image compositing", "Lighting blending", "Flyer typography"],
            deliverableDesc: "Social media promotional flyer + realistic multi-image photo manipulation.",
          },
        ],
      },
      {
        title: "Week 3 — Module 3: Adobe Illustrator & Vector Graphics",
        timeline: "Week 3",
        topics:
          "Vector artboards, Pen tool, Shape Builder, Pathfinder, anchor points, strokes/fills, gradients, custom icon design, vector tracing, and scalable SVG/PDF exports.",
        deliverable: "Themed 5-piece vector illustration & 10-icon set.",
        lessons: [
          {
            title: "Vector Geometry: Pen Tool Precision & Pathfinder Mechanics",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Master Bezier curves, anchor point handles, Shape Builder tool, and boolean operations in Adobe Illustrator.",
            topicsCovered: ["Pen tool mastery", "Shape builder operations", "Vector strokes & fills", "Gradient meshes"],
          },
          {
            title: "Scalable Icon Design Systems & Vector Tracing",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Design a 24px grid-aligned icon set, trace raster assets to clean vectors, and export clean SVGs.",
            topicsCovered: ["Icon grid systems", "Vector tracing techniques", "SVG optimization", "Color swatches"],
          },
          {
            title: "Assignment: Custom Vector Icon Pack & Themed Illustration",
            type: "assignment",
            durationMinutes: 110,
            isFree: false,
            summary: "Deliver a themed 5-piece vector illustration and a cohesive 10-icon set with consistent stroke weights.",
            topicsCovered: ["Vector precision", "Icon set consistency", "SVG export standards"],
            deliverableDesc: "Themed 5-piece vector illustration & 10-icon set.",
          },
        ],
      },
      {
        title: "Week 4 — Module 4: Brand Strategy & Logo Design",
        timeline: "Week 4",
        topics:
          "Branding vs. logo design, interpreting client briefs, audience/competitor research. Logo types (wordmark, pictorial, abstract, emblem), sketching/ideation, geometry, black-and-white scalability, and horizontal/vertical variations.",
        deliverable: "Brand strategy sheet + finalized logo suite (primary, secondary, monochrome & rationale).",
        lessons: [
          {
            title: "Brand Strategy: Positioning, Archetypes & Competitive Audits",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Conduct brand discovery, define brand personality, analyze competitor landscapes, and craft brand rationales.",
            topicsCovered: ["Brand positioning", "Audience profiling", "Competitive analysis", "Design rationale formulation"],
          },
          {
            title: "Logo Engineering: Sketching, Golden Ratio & Lockup Variations",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Sketch logo concepts, digitize with geometric grids, and construct primary, secondary, and sub-mark lockups.",
            topicsCovered: ["Concept sketching", "Geometric grid systems", "Primary & secondary lockups", "Monochrome testing"],
          },
          {
            title: "Assignment: Comprehensive Brand Logo Suite & Strategic Rationale",
            type: "assignment",
            durationMinutes: 120,
            isFree: false,
            summary: "Deliver a brand strategy sheet and a complete logo suite (primary, secondary, submark, monochrome versions).",
            topicsCovered: ["Logo geometry", "Scalability test", "Rationale document"],
            deliverableDesc: "Brand strategy sheet + finalized logo suite (primary, secondary, monochrome & rationale).",
          },
        ],
      },
      {
        title: "Week 5 — Module 5: Corporate Identity & Brand Guidelines",
        timeline: "Week 5",
        topics:
          "Extending logos into stationery (business cards, letterheads, invoices, ID cards), brand patterns, clear-space rules, incorrect usage, realistic mockups, and brand-guidelines PDFs.",
        deliverable: "Complete Corporate Stationery Package + Brand Guidelines PDF with 3 mockups.",
        lessons: [
          {
            title: "Stationery Design Systems & Brand Asset Extension",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Design cohesive corporate stationery: business cards, letterheads, invoices, email signatures, and ID cards.",
            topicsCovered: ["Stationery design", "Clear-space rules", "Brand patterns", "Corporate guidelines"],
          },
          {
            title: "Building Brand Guideline Books & Photorealistic Mockups",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Compile multi-page Brand Guidelines manual and present stationery using realistic smart object mockups.",
            topicsCovered: ["Brand style guide structure", "Smart object mockups", "Typography specification", "Exporting guideline PDFs"],
          },
          {
            title: "Assignment: Corporate Stationery Suite & Brand Guidelines Book",
            type: "assignment",
            durationMinutes: 130,
            isFree: false,
            summary: "Submit a complete corporate stationery package and a 12-page Brand Guidelines manual showcased in 3 realistic mockups.",
            topicsCovered: ["Stationery system", "Brand guide completion", "Mockup presentation"],
            deliverableDesc: "Complete Corporate Stationery Package + Brand Guidelines PDF with 3 mockups.",
          },
        ],
      },
      {
        title: "Week 6 — Module 6: Social Media & Advertising Design",
        timeline: "Week 6",
        topics:
          "Platform dimensions (Instagram, LinkedIn, YouTube thumbnails, TikTok, X), Canva reusable template systems, flyers, banners, billboards, and persuasive campaign visual hierarchy.",
        deliverable: "Integrated Campaign Kit (10 social posts, 2 YouTube thumbnails, flyer, web banner).",
        lessons: [
          {
            title: "Multi-Platform Digital Advertising Campaigns",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Design high-converting advertising creatives across Instagram, LinkedIn, and YouTube with consistent brand voice.",
            topicsCovered: ["Ad creative psychology", "YouTube thumbnail clickability", "Web banner standards", "Visual hierarchy"],
          },
          {
            title: "Large Format Design: Billboards, Roll-Ups & Event Banners",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Set up artboards for large format print (billboards, roll-up banners, stage backdrops) with correct resolution.",
            topicsCovered: ["Large format scale", "Viewing distance DPI", "Print bleed setup", "Vector asset prep"],
          },
          {
            title: "Assignment: Integrated Multi-Channel Marketing Campaign Kit",
            type: "assignment",
            durationMinutes: 120,
            isFree: false,
            summary: "Deliver an integrated campaign kit with 10 social creatives, 2 YouTube thumbnails, an event flyer, and web banner.",
            topicsCovered: ["Multi-format consistency", "Thumbnail CTR optimization", "Campaign cohesiveness"],
            deliverableDesc: "Integrated Campaign Kit (10 social posts, 2 YouTube thumbnails, flyer, web banner).",
          },
        ],
      },
      {
        title: "Week 7 — Module 7: Print, Packaging & Digital UI Intro",
        timeline: "Week 7",
        topics:
          "Print production (CMYK, bleed, crop marks, tri-fold brochures/booklets in InDesign). Packaging labels, dielines, and mockups. Introduction to Figma (Auto Layout, components, basic landing page/mobile UI).",
        deliverable: "Print-ready tri-fold brochure + product packaging mockup + 3-screen Figma UI mockup.",
        lessons: [
          {
            title: "Editorial Layout & Packaging Dielines with InDesign & Illustrator",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Build tri-fold brochures with Adobe InDesign, design packaging dielines, and wrap 3D mockups in Photoshop.",
            topicsCovered: ["InDesign master pages", "Packaging dielines", "Fold lines & bleeds", "3D packaging mockups"],
          },
          {
            title: "Digital UI Foundations in Figma: Auto Layout & Component Libraries",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Transition graphic design skills to Figma: learn Auto Layout, typography scales, components, and landing page UI.",
            topicsCovered: ["Figma frames", "Auto layout v5", "Component variants", "Mobile UI basics"],
          },
          {
            title: "Assignment: Tri-Fold Brochure, Packaging & Figma UI Screens",
            type: "assignment",
            durationMinutes: 130,
            isFree: false,
            summary: "Deliver a print-ready tri-fold brochure PDF, a 3D product package mockup, and a 3-screen Figma mobile mockup.",
            topicsCovered: ["Editorial layout quality", "Dieline accuracy", "Figma Auto Layout"],
            deliverableDesc: "Print-ready tri-fold brochure + product packaging mockup + 3-screen Figma UI mockup.",
          },
        ],
      },
      {
        title: "Week 8 — Module 8: Design Business, Portfolio & Capstone",
        timeline: "Week 8",
        topics:
          "Freelancing, discovery questionnaires, pricing/quotations, contracts, copyright/licensing, personal branding, and Behance/Dribbble case study storytelling.",
        deliverable: "Capstone: Complete Real/Mock Client Brand Identity & Campaign + Behance Portfolio (6–8 projects).",
        lessons: [
          {
            title: "Design Business: Proposals, Value Pricing & Contracts",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Price your design services with value-based pricing, write bulletproof client agreements, and handle copyrights.",
            topicsCovered: ["Value-based pricing", "Client contract clauses", "Copyright ownership", "Invoicing workflows"],
          },
          {
            title: "Crafting Commercial Behance & Dribbble Case Studies",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Document design challenges, sketches, color choices, and final deliverables into story-driven Behance presentations.",
            topicsCovered: ["Behance layout design", "Case study storytelling", "Process documentation", "Mockup curation"],
          },
          {
            title: "Final Capstone: Complete Brand Identity System & Behance Portfolio",
            type: "assignment",
            durationMinutes: 180,
            isFree: false,
            summary: "Present a comprehensive brand identity system for a client and publish your professional 6-8 project Behance portfolio.",
            topicsCovered: ["Full brand system", "Published Behance link", "Live client presentation"],
            deliverableDesc: "Capstone: Complete Real/Mock Client Brand Identity & Campaign + Behance Portfolio (6–8 projects).",
          },
        ],
      },
    ],
  },

  // 10. Video Editing
  {
    code: "VE-201",
    title: "Video Editing",
    slug: "video-editing",
    category: "Creative Media & Production",
    level: "beginner",
    timeline: "2–3 Months (8–12 Weeks)",
    durationHours: 90,
    entryLevel: "Beginner",
    coreTools: "CapCut, DaVinci Resolve / Adobe Premiere Pro, AI Audio/Video Tools",
    finalCapstone: "90-Second Pro Showreel & Multi-Format Client Project",
    isFoundationCourse: false,
    thumbnail: "/images/courses/video-editing.png",
    description:
      "Hands-on editing track covering mobile/desktop NLE workflows (CapCut, DaVinci Resolve / Premiere Pro), visual storytelling, sound design, color grading, motion graphics, AI-assisted post-production, and commercial client delivery.",
    pricing: {
      standardPriceNgn: 90000,
      fullPaymentPriceNgn: 50000,
      instalmentTotalNgn: 60000,
      depositPercentage: 50,
      balanceDueDays: 30,
      allowedDeliveryModes: ["online", "hybrid"],
    },
    modules: [
      {
        title: "Weeks 1–2 — Module 1: Storytelling, Footage & Short-Form Foundations",
        timeline: "Weeks 1–2",
        topics:
          "Video specs (frame rates, resolution, 16:9 / 9:16 / 1:1), codecs, media organisation. Visual storytelling, pacing, 3-second hooks, J-cuts, L-cuts, B-roll layering, and mastering CapCut for rapid short-form turnarounds.",
        deliverable: "3 polished short-form vertical videos (Reels/TikTok/Shorts) with dynamic captions.",
        lessons: [
          {
            title: "Video Mechanics & Storytelling Grammar",
            type: "video",
            durationMinutes: 50,
            isFree: true,
            summary: "Master resolution standards (1080p, 4K), frame rates (24, 30, 60fps), J-cuts, L-cuts, and the psychology of 3-second hooks.",
            topicsCovered: ["Aspect ratios (16:9 vs 9:16)", "Frame rates & shutter speeds", "Hook structure", "J-cuts & L-cuts"],
          },
          {
            title: "Rapid Short-Form Editing in CapCut Desktop & Mobile",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Trim footage, apply speed curves, layer B-roll, animate kinetic captions, and export crisp 1080x1920 videos.",
            topicsCovered: ["CapCut interface", "Auto captions & styling", "B-roll layering", "Speed ramps"],
          },
          {
            title: "Milestone 1: 3 Polished Vertical Short-Form Videos",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Produce 3 short-form videos with custom kinetic typography, sound effects, and seamless B-roll pacing.",
            topicsCovered: ["Short-form retention pacing", "Caption styling", "Audio balancing"],
            deliverableDesc: "3 polished short-form vertical videos (Reels/TikTok/Shorts) with dynamic captions.",
          },
        ],
      },
      {
        title: "Weeks 3–4 — Module 2: Desktop NLE (Premiere Pro / DaVinci Resolve)",
        timeline: "Weeks 3–4",
        topics:
          "Workspace setup, timeline management, multi-cam syncing, keyframing, speed ramping, masking, and compound clips. Structuring long-form narratives (YouTube videos, interviews, mini-documentaries).",
        deliverable: "5-minute edited YouTube / interview video with clean A-roll/B-roll pacing.",
        lessons: [
          {
            title: "Professional NLE Workflow in Premiere Pro & DaVinci Resolve",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Configure bins, customize hotkeys, sync dual-system audio and multi-cam footage, and master the editing timeline.",
            topicsCovered: ["NLE workspace setup", "Bin organization", "Multi-cam syncing", "Keyboard shortcuts"],
          },
          {
            title: "Long-Form Narrative Structure & B-Roll Editing",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Cut interviews, eliminate filler words with smooth jump cuts, layer ambient B-roll, and maintain viewer engagement.",
            topicsCovered: ["Interview pacing", "Seamless cutaways", "Keyframe animations", "Compound clips"],
          },
          {
            title: "Milestone 2: 5-Minute YouTube Interview / Narrative Video",
            type: "assignment",
            durationMinutes: 120,
            isFree: false,
            summary: "Deliver a polished 5-minute video featuring synced high-definition audio, dynamic B-roll, and clean narrative flow.",
            topicsCovered: ["Audio-video sync", "Narrative coherence", "Pacing & cut timing"],
            deliverableDesc: "5-minute edited YouTube / interview video with clean A-roll/B-roll pacing.",
          },
        ],
      },
      {
        title: "Weeks 5–6 — Module 3: Audio Engineering & Sound Design",
        timeline: "Weeks 5–6",
        topics:
          "Dialogue cleanup (noise reduction, EQ, compression, loudness normalisation to -14 LUFS). Music selection, copyright/licensing rules, ducking, risers, whooshes, and foley layering for retention.",
        deliverable: "Sound-designed commercial or cinematic sequence (before/after audio mix comparison).",
        lessons: [
          {
            title: "Dialogue Restoration: De-Noise, EQ & Vocal Compression",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Clean background hiss, equalize vocal resonance, apply transparent compression, and normalize to -14 LUFS.",
            topicsCovered: ["Noise reduction plugins", "Parametric EQ", "Vocal compression", "LUFS loudness standards"],
          },
          {
            title: "Cinematic Sound Design: Foley, Risers, Whooshes & Auto-Ducking",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Layer background soundscapes, build tension with risers and impacts, and configure sidechain music ducking.",
            topicsCovered: ["Foley layering", "Sound effect timing", "Audio ducking under dialogue", "Copyright licensing"],
          },
          {
            title: "Milestone 3: Complete Sound-Designed Cinematic Sequence",
            type: "assignment",
            durationMinutes: 110,
            isFree: false,
            summary: "Submit a 60-second video with a multi-track audio mix, comparing raw dialogue against your sound-designed master.",
            topicsCovered: ["Dialogue clarity", "SFX layering", "Loudness compliance"],
            deliverableDesc: "Sound-designed commercial or cinematic sequence (before/after audio mix comparison).",
          },
        ],
      },
      {
        title: "Weeks 7–8 — Module 4: Color Correction, Grading & Motion Graphics",
        timeline: "Weeks 7–8",
        topics:
          "Reading scopes (waveform, vectorscope), exposure/white balance correction, shot matching, LUTs, and cinematic grading. Lower thirds, kinetic typography, animated callouts, transitions, and basic After Effects / Fusion integration.",
        deliverable: "8-Week Core Milestone: Color-graded, motion-enhanced 60-second brand promo video.",
        lessons: [
          {
            title: "Color Correction & Cinematic Grading with DaVinci / Lumetri",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Read waveform and vectorscope monitors, correct exposure and white balance, match cameras, and craft LUTs.",
            topicsCovered: ["Waveform & Vectorscope", "White balance correction", "Shot matching", "Creative color grading"],
          },
          {
            title: "Motion Graphics: Lower Thirds, Kinetic Callouts & Fusion/After Effects",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Animate corporate lower thirds, highlight UI features with kinetic callouts, and apply smooth easing curves.",
            topicsCovered: ["Lower third design", "Kinetic callouts", "Easing curves", "Alpha channel exports"],
          },
          {
            title: "8-Week Core Milestone: Color-Graded Brand Promotional Video",
            type: "assignment",
            durationMinutes: 140,
            isFree: false,
            summary: "Deliver a 60-second brand promo video with matched camera colors, cinematic grading, and branded motion graphics.",
            topicsCovered: ["Color consistency", "Motion graphic integration", "High-bitrate export"],
            deliverableDesc: "8-Week Core Milestone: Color-graded, motion-enhanced 60-second brand promo video.",
          },
        ],
      },
      {
        title: "Weeks 9–10 (3-Mo Track) — Module 5: AI Video Tools, VFX & Platform Optimisation",
        timeline: "Weeks 9–10",
        topics:
          "AI-assisted editing (auto-captions, transcript-based editing, voice enhancement, stem separation, smart reframing, AI B-roll ethics). Green screen/chroma key, object tracking, and multi-platform export presets.",
        deliverable: "Multi-format campaign pack (1 long-form YouTube cut + 3 repurposed vertical clips + thumbnail).",
        lessons: [
          {
            title: "AI Post-Production: Transcript Editing, Voice Enhance & Smart Reframing",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Leverage AI tools for transcript-based cut generation, vocal clarity enhancement, and intelligent 16:9 to 9:16 reframing.",
            topicsCovered: ["Text-based editing", "AI audio enhancement", "Auto reframing algorithms", "AI B-roll ethics"],
          },
          {
            title: "VFX Fundamentals: Chroma Keying, Tracking & Multi-Platform Presets",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Pull clean green screen keys, track on-screen text to moving objects, and export optimized bitrates for web and social.",
            topicsCovered: ["Chroma keying", "Planar tracking", "Bitrate targets", "Export presets"],
          },
          {
            title: "Milestone 5: Multi-Format Repurposed Campaign Package",
            type: "assignment",
            durationMinutes: 130,
            isFree: false,
            summary: "Deliver an integrated campaign containing 1 long-form YouTube video, 3 vertical social cutdowns, and custom thumbnails.",
            topicsCovered: ["Long to short repurposing", "Format optimization", "Thumbnail design"],
            deliverableDesc: "Multi-format campaign pack (1 long-form YouTube cut + 3 repurposed vertical clips + thumbnail).",
          },
        ],
      },
      {
        title: "Weeks 11–12 (3-Mo Track) — Module 6: Freelancing, Client Workflow & Capstone Showreel",
        timeline: "Weeks 11–12",
        topics:
          "Handling client briefs, revision rounds (cloud review links), asset delivery, pricing models (per-video vs. retainers), and portfolio curation.",
        deliverable: "Capstone: 90-Second Professional Video Editing Showreel + Full Client Project Case Study.",
        lessons: [
          {
            title: "Video Editing Freelance Business: Pricing, Retainers & Frame.io Reviews",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Price video editing services (per minute vs monthly retainer), share timecoded review links, and handle client revisions.",
            topicsCovered: ["Pricing video edits", "Timecoded review platforms", "Client revision rules", "Contract delivery"],
          },
          {
            title: "Building an Irresistible 90-Second Video Showreel",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Structure a high-energy demo showreel: fast pacing, beat matching, showcasing diverse edits, and typography.",
            topicsCovered: ["Showreel pacing", "Beat matching", "Client project selection", "Contact callout"],
          },
          {
            title: "Final Capstone: Professional 90-Second Showreel & Client Project",
            type: "assignment",
            durationMinutes: 180,
            isFree: false,
            summary: "Publish your 90-second commercial video showreel alongside a complete client case study breakdown.",
            topicsCovered: ["Showreel delivery", "Case study documentation", "Live demonstration"],
            deliverableDesc: "Capstone: 90-Second Professional Video Editing Showreel + Full Client Project Case Study.",
          },
        ],
      },
    ],
  },

  // 11. Digital Marketing
  {
    code: "DM-201",
    title: "Digital Marketing",
    slug: "digital-marketing",
    category: "Digital Marketing & Analytics",
    level: "beginner",
    timeline: "2 Months (8 Weeks)",
    durationHours: 60,
    entryLevel: "Beginner",
    coreTools: "Canva, CapCut, Meta Ads, Google Ads, GA4, Brevo/Mailchimp, Make/n8n",
    finalCapstone: "Live Multi-Channel Campaign & Performance Case Study",
    isFoundationCourse: false,
    thumbnail: "/images/courses/digital-marketing.png",
    description:
      "Practical, campaign-driven programme where students build a brand, launch organic and paid campaigns across Meta and Google, set up GA4/Pixel tracking, automate lead funnels with AI, and present real performance data.",
    pricing: {
      standardPriceNgn: 90000,
      fullPaymentPriceNgn: 50000,
      instalmentTotalNgn: 60000,
      depositPercentage: 50,
      balanceDueDays: 30,
      allowedDeliveryModes: ["online", "hybrid"],
    },
    modules: [
      {
        title: "Week 1 — Module 1: Marketing Foundations, Research & Positioning",
        timeline: "Week 1",
        topics:
          "Digital channels, key metrics (CTR, CPC, CPA, ROAS, KPIs), 4Ps/7Ps, customer journey, personas, competitor/SWOT research (Meta Ad Library). Brand positioning, irresistible offers, and quick Canva brand kit.",
        deliverable: "Brand Starter Pack (2 personas, competitor SWOT, value proposition & Canva brand kit).",
        lessons: [
          {
            title: "Digital Marketing Metrics & Core Frameworks",
            type: "video",
            durationMinutes: 45,
            isFree: true,
            summary: "Understand CTR, CPC, CPA, ROAS, customer acquisition funnels, and the 7Ps of digital marketing.",
            topicsCovered: ["Key advertising metrics", "Customer journey stages", "Digital channel landscape"],
          },
          {
            title: "Audience Persona Research & Competitor Spying via Meta Ad Library",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Map buyer personas, analyze competitor offers using Meta Ad Library, and craft an irresistible value proposition.",
            topicsCovered: ["Buyer personas", "Meta Ad Library spy techniques", "Value proposition design"],
          },
          {
            title: "Assignment: Brand Positioning Starter Pack",
            type: "assignment",
            durationMinutes: 75,
            isFree: false,
            summary: "Deliver a brand starter pack with 2 documented buyer personas, competitor SWOT analysis, and value proposition.",
            topicsCovered: ["Persona definition", "SWOT matrix", "Canva visual branding"],
            deliverableDesc: "Brand Starter Pack (2 personas, competitor SWOT, value proposition & Canva brand kit).",
          },
        ],
      },
      {
        title: "Week 2 — Module 2: Copywriting & Content Production",
        timeline: "Week 2",
        topics:
          "Hooks, headlines, CTAs, and copywriting frameworks (AIDA, PAS, BAB, FAB). Content pillars, 30-day content calendars, Canva creatives, CapCut short-form video, and ethical AI drafting.",
        deliverable: "30-day content calendar + 5 captions + 3 Canva creatives & 2 short-form videos.",
        lessons: [
          {
            title: "Direct-Response Copywriting: AIDA, PAS & Irresistible CTAs",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Write high-converting ad headlines and body copy using classic direct response formulas with ethical AI support.",
            topicsCovered: ["AIDA & PAS frameworks", "Hook formulation", "Call-to-action psychology", "AI drafting"],
          },
          {
            title: "Content Calendar Architecture & Creative Production",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Establish content pillars, schedule 30-day publishing calendars, and design matching graphics in Canva and CapCut.",
            topicsCovered: ["Content pillars", "Calendar scheduling", "Visual creative design", "Short-form video drafting"],
          },
          {
            title: "Assignment: 30-Day Content System & Creative Assets",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Submit a complete 30-day multi-platform content calendar with 5 full captions, 3 Canva graphics, and 2 videos.",
            topicsCovered: ["Content calendar completion", "Copywriting quality", "Creative design consistency"],
            deliverableDesc: "30-day content calendar + 5 captions + 3 Canva creatives & 2 short-form videos.",
          },
        ],
      },
      {
        title: "Week 3 — Module 3: Search Engine Optimization (SEO) & Local Search",
        timeline: "Week 3",
        topics:
          "How Google ranks pages, search intent, keyword research (Keyword Planner, Trends), and Search Console. On-page SEO (titles, metas, headings) and Google Business Profile optimization + review systems.",
        deliverable: "30-keyword research map + optimized Google Business Profile + 800-word SEO article.",
        lessons: [
          {
            title: "SEO Architecture: Crawling, Search Intent & Keyword Discovery",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Learn how search engine crawlers rank content, discover high-intent keywords, and map search queries.",
            topicsCovered: ["Search engine algorithms", "Keyword intent classification", "Google Trends & Keyword Planner"],
          },
          {
            title: "On-Page SEO Optimization & Local Business Maps Ranking",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Optimize title tags, meta descriptions, headings, internal links, and set up an optimized Google Business Profile.",
            topicsCovered: ["Title & meta optimization", "Heading hierarchy", "Google Business Profile", "Review acquisition"],
          },
          {
            title: "Assignment: Keyword Research Map & Local SEO Article",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Deliver a 30-keyword mapping spreadsheet, an optimized Google Business Profile audit, and an 800-word SEO article.",
            topicsCovered: ["Keyword research map", "GBP profile audit", "SEO content writing"],
            deliverableDesc: "30-keyword research map + optimized Google Business Profile + 800-word SEO article.",
          },
        ],
      },
      {
        title: "Week 4 — Module 4: Landing Pages, Email & WhatsApp Funnels",
        timeline: "Week 4",
        topics:
          "High-converting landing page anatomy, lead magnets, and no-code builders (Carrd, WordPress, Google Sites). Email/WhatsApp marketing (Brevo/Mailchimp, WhatsApp Business catalogues), segmentation, consent, and 5-step nurture sequences.",
        deliverable: "Live Lead-Generation Landing Page connected to a 5-message email/WhatsApp nurture flow.",
        lessons: [
          {
            title: "Landing Page Architecture: Lead Magnets & Conversion Forms",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Build high-converting landing pages on Carrd or WordPress, structure lead magnets, and embed opt-in forms.",
            topicsCovered: ["Landing page anatomy", "Lead magnet incentives", "Form conversion optimization", "Mobile responsiveness"],
          },
          {
            title: "Email & WhatsApp Automated Nurture Sequences",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Connect forms to Brevo/Mailchimp and WhatsApp Business, segment audiences, and deploy automated 5-step nurture emails.",
            topicsCovered: ["Email list segmentation", "Automated email sequences", "WhatsApp Business catalogues", "Consent compliance"],
          },
          {
            title: "Assignment: Live Lead Gen Page & 5-Step Automated Funnel",
            type: "assignment",
            durationMinutes: 100,
            isFree: false,
            summary: "Launch a live landing page that automatically triggers a 5-step email/WhatsApp nurture sequence upon lead opt-in.",
            topicsCovered: ["Landing page live link", "Email automation testing", "Lead capture verification"],
            deliverableDesc: "Live Lead-Generation Landing Page connected to a 5-message email/WhatsApp nurture flow.",
          },
        ],
      },
      {
        title: "Week 5 — Module 5: Paid Advertising — Meta Ads",
        timeline: "Week 5",
        topics:
          "Campaign/Ad Set/Ad structure, objectives, budgeting, Meta Pixel, and ad policies. Core/custom/lookalike audiences, retargeting, Click-to-WhatsApp ads, and A/B creative testing.",
        deliverable: "Live small-budget Meta Ads campaign with A/B creative test log.",
        lessons: [
          {
            title: "Meta Ads Manager: Campaigns, Ad Sets & Meta Pixel Setup",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Set up Meta Business Suite, configure the Meta Pixel, choose campaign objectives, and define daily budgets.",
            topicsCovered: ["Meta Business Manager", "Pixel installation & events", "Campaign objectives", "Budget allocation"],
          },
          {
            title: "Audience Targeting, Lookalikes & Click-to-WhatsApp Campaigns",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Target custom audiences, generate lookalikes, launch Click-to-WhatsApp conversation ads, and run A/B creative tests.",
            topicsCovered: ["Custom & lookalike audiences", "Click-to-WhatsApp ads", "A/B creative testing", "Ad policy compliance"],
          },
          {
            title: "Assignment: Live Meta Ads Campaign & Creative A/B Test",
            type: "assignment",
            durationMinutes: 110,
            isFree: false,
            summary: "Deploy a live Meta Ads campaign with A/B creative variants, tracking cost-per-lead and conversion events.",
            topicsCovered: ["Campaign launch validation", "A/B creative test log", "Cost-per-click metrics"],
            deliverableDesc: "Live small-budget Meta Ads campaign with A/B creative test log.",
          },
        ],
      },
      {
        title: "Week 6 — Module 6: Paid Advertising — Google, TikTok & YouTube",
        timeline: "Week 6",
        topics:
          "Intent-based Google Search campaigns, keyword match types, negative keywords, Quality Score. TikTok Spark Ads & YouTube Ads. Calculating break-even ROAS and scaling/pausing decision rules.",
        deliverable: "Google Search campaign plan + cross-channel budget & ROAS optimization sheet.",
        lessons: [
          {
            title: "Google Search Ads: High-Intent Keywords & Quality Score Mastery",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Build intent-based Google Ads campaigns, select match types (exact, phrase, broad), and eliminate negative keyword waste.",
            topicsCovered: ["Google Search campaign structure", "Keyword match types", "Negative keywords", "Quality Score factors"],
          },
          {
            title: "TikTok Spark Ads, YouTube Ads & Break-Even ROAS Calculation",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Launch TikTok Spark ads, YouTube video action campaigns, calculate break-even ROAS, and establish scaling rules.",
            topicsCovered: ["TikTok Spark ads", "YouTube video campaigns", "Break-even ROAS formula", "Scaling vs. pausing rules"],
          },
          {
            title: "Assignment: Cross-Channel Paid Advertising & ROAS Plan",
            type: "assignment",
            durationMinutes: 100,
            isFree: false,
            summary: "Deliver a structured Google Search campaign blueprint along with a cross-channel budget and ROAS forecasting sheet.",
            topicsCovered: ["Google campaign plan", "Negative keyword list", "ROAS financial forecasting"],
            deliverableDesc: "Google Search campaign plan + cross-channel budget & ROAS optimization sheet.",
          },
        ],
      },
      {
        title: "Week 7 — Module 7: Analytics, CRM & AI Marketing Automation",
        timeline: "Week 7",
        topics:
          "GA4 events/conversions, UTM naming, Looker Studio dashboards. Starter CRMs, speed-to-lead automation (Make/Zapier/n8n: form → CRM → alert), AI FAQ chatbots, and Paystack/Flutterwave payment links.",
        deliverable: "Looker Studio dashboard + automated lead-capture workflow & simple chatbot.",
        lessons: [
          {
            title: "Google Analytics 4 & Custom Looker Studio Dashboards",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Configure custom GA4 event tracking, standardize UTM tagging parameters, and build real-time Looker Studio reports.",
            topicsCovered: ["GA4 custom events", "UTM tagging taxonomy", "Looker Studio dashboard construction"],
          },
          {
            title: "Marketing Automation: Instant Lead Routing & Payment Links",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Connect web forms to CRM pipelines, trigger instant WhatsApp alerts via Make, and embed Paystack payment buttons.",
            topicsCovered: ["CRM integration", "Instant WhatsApp lead notification", "Payment link integration"],
          },
          {
            title: "Assignment: Automated Marketing Pipeline & Analytics Dashboard",
            type: "assignment",
            durationMinutes: 110,
            isFree: false,
            summary: "Deliver an active Looker Studio performance dashboard connected to an automated lead routing workflow.",
            topicsCovered: ["Dashboard data freshness", "Automated alert trigger", "Analytics accuracy"],
            deliverableDesc: "Looker Studio dashboard + automated lead-capture workflow & simple chatbot.",
          },
        ],
      },
      {
        title: "Week 8 — Module 8: Client Acquisition, Reporting & Capstone",
        timeline: "Week 8",
        topics:
          "Freelancing packages, pricing models, proposals, SOPs, monthly client reports, and portfolio curation.",
        deliverable: "Capstone: End-to-End Campaign Case Study (strategy, live data, dashboard) + 10-Min Demo.",
        lessons: [
          {
            title: "Digital Agency Business: Retainers, SOPs & Monthly Client Reports",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Structure marketing retainer contracts, write standard operating procedures, and deliver executive monthly reports.",
            topicsCovered: ["Agency retainer models", "Client reporting templates", "SOP creation", "Client retention"],
          },
          {
            title: "Structuring High-Impact Marketing Case Studies",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Present campaign results clearly: baseline challenges, strategy, creative assets, live budget spend, and verified ROAS.",
            topicsCovered: ["Case study structure", "ROAS data visualization", "Pitch presentation skills"],
          },
          {
            title: "Final Capstone: Live Multi-Channel Campaign & Performance Review",
            type: "assignment",
            durationMinutes: 180,
            isFree: false,
            summary: "Present your complete marketing campaign case study showing live data, conversion funnels, and verified analytics.",
            topicsCovered: ["Live campaign metrics", "Dashboard walkthrough", "Executive presentation"],
            deliverableDesc: "Capstone: End-to-End Campaign Case Study (strategy, live data, dashboard) + 10-Min Demo.",
          },
        ],
      },
    ],
  },

  // 12. Social Media Management
  {
    code: "SMM-201",
    title: "Social Media Management",
    slug: "social-media-management",
    category: "Digital Marketing & Analytics",
    level: "beginner",
    timeline: "2 Months (8 Weeks)",
    durationHours: 60,
    entryLevel: "Beginner",
    coreTools: "Meta Business Suite, YouTube Studio, TikTok Studio, LinkedIn, CapCut, Buffer",
    finalCapstone: "30-Day Cross-Platform Growth Audit, Content System & Report",
    isFoundationCourse: false,
    thumbnail: "/images/courses/social-media.png",
    description:
      "Focused on managing and scaling brand accounts across YouTube, Meta (Instagram & Facebook), TikTok, and LinkedIn—combining platform algorithm mastery, content calendars, community management, AI repurposing, and client reporting.",
    pricing: {
      standardPriceNgn: 100000,
      fullPaymentPriceNgn: 50000,
      instalmentTotalNgn: 60000,
      depositPercentage: 50,
      balanceDueDays: 30,
      allowedDeliveryModes: ["online", "hybrid"],
    },
    modules: [
      {
        title: "Week 1 — Module 1: Social Strategy, Positioning & Audits",
        timeline: "Week 1",
        topics:
          "Role of a Social Media Manager; audience personas, brand voice, and competitor audits. Setting SMART KPIs (reach, retention, CTR, conversions) and workspace setup (Notion, Meta Business Suite, Buffer, Canva).",
        deliverable: "Comprehensive 4-Platform Social Media Audit & Strategy Blueprint.",
        lessons: [
          {
            title: "The Strategic SMM: Roles, KPIs & Brand Voice Formulation",
            type: "video",
            durationMinutes: 45,
            isFree: true,
            summary: "Understand the commercial role of an SMM, establish SMART KPIs (reach vs engagement vs conversions), and define brand voice.",
            topicsCovered: ["SMM responsibilities", "SMART social KPIs", "Brand voice guidelines", "Audience research"],
          },
          {
            title: "Auditing Social Channels & Competitor Benchmarking",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Audit existing social profiles across Instagram, YouTube, TikTok, and LinkedIn, and identify competitive opportunities.",
            topicsCovered: ["Profile audit checklist", "Competitor content gap analysis", "Tool stack setup"],
          },
          {
            title: "Assignment: 4-Platform Social Media Audit & Strategy Blueprint",
            type: "assignment",
            durationMinutes: 80,
            isFree: false,
            summary: "Deliver an audit of 4 brand accounts alongside a strategic growth blueprint detailing positioning and KPIs.",
            topicsCovered: ["Cross-platform audit", "Benchmarking report", "Strategy roadmap"],
            deliverableDesc: "Comprehensive 4-Platform Social Media Audit & Strategy Blueprint.",
          },
        ],
      },
      {
        title: "Week 2 — Module 2: Content Systems, Calendars & Production",
        timeline: "Week 2",
        topics:
          "Defining 4 content pillars (education, entertainment, proof, conversion). Batching workflows, hook writing, carousel design in Canva, vertical video scripting/editing in CapCut, and repurposing one core asset across 4 platforms.",
        deliverable: "30-Day Multi-Platform Content Calendar + 1 week of batched creatives & videos.",
        lessons: [
          {
            title: "Content Pillar Architecture & Content Repurposing Engine",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Define the 4 pillars (teach, entertain, prove, convert) and master repurposing 1 long asset into 6 platform-native posts.",
            topicsCovered: ["4 Content pillars", "Batch production workflow", "Repurposing framework", "Hook drafting"],
          },
          {
            title: "Content Batching Workflows in Canva & CapCut",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Batch design multi-slide carousels, script vertical video hooks, edit clips in CapCut, and organize in Notion.",
            topicsCovered: ["Batch design systems", "CapCut template workflows", "Notion calendar boards"],
          },
          {
            title: "Assignment: 30-Day Multi-Platform Calendar & Batched Assets",
            type: "assignment",
            durationMinutes: 100,
            isFree: false,
            summary: "Deliver a 30-day cross-platform calendar with 1 full week of pre-produced graphics, videos, and captions.",
            topicsCovered: ["30-Day calendar completion", "Batched creative production", "Repurposing execution"],
            deliverableDesc: "30-Day Multi-Platform Content Calendar + 1 week of batched creatives & videos.",
          },
        ],
      },
      {
        title: "Week 3 — Module 3: Meta Optimization (Instagram & Facebook)",
        timeline: "Week 3",
        topics:
          "Profile/bio SEO, Highlights, and Meta Business Suite mastery. Instagram Reels vs. Carousels vs. Stories signals (saves, shares, watch time). Facebook Pages, Groups, Collaborations, and WhatsApp Business integration.",
        deliverable: "Optimized IG/FB profiles + 7-day Meta Reels/Carousel sprint with engagement tracking.",
        lessons: [
          {
            title: "Instagram Algorithm Signals: Shares, Saves & Retention",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Master the 2026 Instagram algorithm signals: driving DM shares, bookmark saves, and high retention on Reels.",
            topicsCovered: ["Algorithm ranking factors", "Reels retention curves", "Carousel save velocity", "Bio SEO keywords"],
          },
          {
            title: "Facebook Business Management & WhatsApp Direct Integration",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Manage Facebook Pages, monetize Facebook Groups, launch joint collaborations, and connect WhatsApp buttons.",
            topicsCovered: ["Meta Business Suite", "Facebook group management", "Collaboration tags", "WhatsApp integration"],
          },
          {
            title: "Assignment: Meta Optimization & 7-Day Content Sprint",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Optimize brand IG/FB profiles and execute a 7-day publishing sprint tracking share and save velocity.",
            topicsCovered: ["Profile overhaul", "7-Day sprint execution", "Analytics tracking"],
            deliverableDesc: "Optimized IG/FB profiles + 7-day Meta Reels/Carousel sprint with engagement tracking.",
          },
        ],
      },
      {
        title: "Week 4 — Module 4: YouTube Optimization (Long-Form & Shorts)",
        timeline: "Week 4",
        topics:
          "Channel architecture (banner, playlists, trailers). YouTube SEO (titles, descriptions, chapters, tags). High-CTR thumbnail psychology, retention graphs, Shorts funneling, and YouTube Studio analytics.",
        deliverable: "Optimized YouTube channel + 2 published videos/Shorts with A/B thumbnail concepts & SEO metadata.",
        lessons: [
          {
            title: "YouTube Channel Architecture & Metadata SEO",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Configure channel banners, playlists, trailer videos, automated timestamps/chapters, and keyword SEO.",
            topicsCovered: ["Channel branding", "Keyword optimization in descriptions", "Chapters & tags", "Playlists funneling"],
          },
          {
            title: "Thumbnail Click-Through-Rate (CTR) & Audience Retention Graphs",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Design high-CTR thumbnails, read YouTube Studio retention graphs, and funnel Shorts viewers to long-form videos.",
            topicsCovered: ["Thumbnail visual psychology", "A/B title concepts", "Retention drop-off analysis", "Shorts funneling"],
          },
          {
            title: "Assignment: YouTube Channel Overhaul & 2 Optimized Uploads",
            type: "assignment",
            durationMinutes: 100,
            isFree: false,
            summary: "Deliver an optimized YouTube channel with 2 published videos/Shorts featuring complete SEO metadata and thumbnail concepts.",
            topicsCovered: ["Channel setup verification", "SEO metadata completeness", "Thumbnail A/B designs"],
            deliverableDesc: "Optimized YouTube channel + 2 published videos/Shorts with A/B thumbnail concepts & SEO metadata.",
          },
        ],
      },
      {
        title: "Week 5 — Module 5: TikTok Optimization & Short-Form Virality",
        timeline: "Week 5",
        topics:
          "TikTok algorithm mechanics (completion rate, re-watches, search intent). TikTok SEO (on-screen text, captions, spoken keywords). Trending audio vs. evergreen formats, UGC storytelling, Stitch/Duet, and TikTok Studio analytics.",
        deliverable: "5 TikTok-native videos published and analyzed for 3-second hold rate & watch time.",
        lessons: [
          {
            title: "The TikTok Viral Engine: Watch Time, Re-Watches & TikTok SEO",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Understand the TikTok recommendation engine, maximize the first 3 seconds, and optimize spoken/text keywords.",
            topicsCovered: ["Completion rate importance", "3-Second hold hooks", "TikTok SEO keywords", "Trending audio strategy"],
          },
          {
            title: "User-Generated Content (UGC) & Interactive Formats (Stitch/Duet)",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Script authentic UGC product stories, engage trending conversations via Stitch/Duet, and read TikTok Studio analytics.",
            topicsCovered: ["UGC storytelling frameworks", "Stitch & Duet workflows", "TikTok analytics metrics"],
          },
          {
            title: "Assignment: 5 TikTok Native Videos & Retention Performance Audit",
            type: "assignment",
            durationMinutes: 100,
            isFree: false,
            summary: "Produce and publish 5 native TikTok videos, tracking 3-second hold rates, completion percentages, and search traffic.",
            topicsCovered: ["Video publication", "Hold rate analysis", "TikTok SEO verification"],
            deliverableDesc: "5 TikTok-native videos published and analyzed for 3-second hold rate & watch time.",
          },
        ],
      },
      {
        title: "Week 6 — Module 6: LinkedIn Optimization (B2B & Personal Branding)",
        timeline: "Week 6",
        topics:
          "Profile optimization (headline, banner, About, Featured) and Company Pages. Thought-leadership frameworks, PDF carousels, commenting strategy, LinkedIn Newsletters, and organic B2B lead generation.",
        deliverable: "Overhauled LinkedIn Profile/Page + 5 authority posts (including 2 PDF carousels).",
        lessons: [
          {
            title: "LinkedIn Executive Positioning & Company Page Architecture",
            type: "video",
            durationMinutes: 45,
            isFree: false,
            summary: "Transform personal profiles and Company Pages into B2B lead generators with optimized headlines and featured media.",
            topicsCovered: ["Headline SEO", "Featured section conversion", "Company page setup", "B2B thought leadership"],
          },
          {
            title: "High-Authority Content: Multi-Page PDF Carousels & Text Posts",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Design and publish high-engagement PDF carousels, write text posts formatted for readability, and leverage comments.",
            topicsCovered: ["PDF carousel export", "Readability spacing", "Strategic commenting", "B2B outreach"],
          },
          {
            title: "Assignment: LinkedIn Brand Overhaul & 5 Authority Posts",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Submit an overhauled LinkedIn profile or company page alongside 5 published authority posts (with 2 PDF carousels).",
            topicsCovered: ["Profile audit score", "PDF document formatting", "Post engagement analysis"],
            deliverableDesc: "Overhauled LinkedIn Profile/Page + 5 authority posts (including 2 PDF carousels).",
          },
        ],
      },
      {
        title: "Week 7 — Module 7: Community Management, Paid Boosting & AI Tools",
        timeline: "Week 7",
        topics:
          "DM/comment conversion workflows, crisis management, social listening, and brand safety. Boosting top organic posts & Spark Ads basics. Using AI for ideation, repurposing, and human-approved scheduling workflows.",
        deliverable: "Community Playbook (DM scripts + crisis response SOP) + AI-assisted repurposing workflow.",
        lessons: [
          {
            title: "Community Management: Turning Comments & DMs into Customers",
            type: "video",
            durationMinutes: 45,
            isFree: false,
            summary: "Build response playbooks for customer questions, convert direct message inquiries into leads, and handle brand crisis.",
            topicsCovered: ["DM conversion scripts", "Crisis communication SOP", "Social listening", "Brand safety protocols"],
          },
          {
            title: "Organic Post Boosting & AI-Powered Workflow Automation",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Boost winning organic posts with small budgets, and use AI tools for content ideation and bulk scheduling.",
            topicsCovered: ["Organic boost selection", "Spark ads promotion", "AI scheduling workflows", "Human review gates"],
          },
          {
            title: "Assignment: Community Response Playbook & AI Workflow",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Deliver a community playbook with DM conversion scripts, crisis SOPs, and an automated AI repurposing pipeline.",
            topicsCovered: ["Playbook completeness", "Crisis SOP realism", "Repurposing efficiency"],
            deliverableDesc: "Community Playbook (DM scripts + crisis response SOP) + AI-assisted repurposing workflow.",
          },
        ],
      },
      {
        title: "Week 8 — Module 8: Analytics, Client Reporting & Capstone",
        timeline: "Week 8",
        topics:
          "Cross-platform performance reporting (reach, engagement rate, watch time, leads). Packaging SMM retainers, pricing, onboarding questionnaires, and monthly review decks.",
        deliverable: "Capstone: Live 30-Day Cross-Platform Management Case Study + Executive Client Report & Pitch.",
        lessons: [
          {
            title: "Cross-Platform Analytics Synthesis & Monthly Client Reporting",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Aggregate analytics across Meta, YouTube, TikTok, and LinkedIn into an executive monthly client reporting deck.",
            topicsCovered: ["Metric aggregation", "Engagement rate formulas", "Client review deck", "ROI demonstration"],
          },
          {
            title: "Packaging SMM Retainers & Client Pitch Presentations",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Price monthly SMM retainers, write client onboarding questionnaires, and present proposals with confidence.",
            topicsCovered: ["SMM retainer pricing", "Onboarding questionnaire", "Client presentation pitching"],
          },
          {
            title: "Final Capstone: 30-Day Cross-Platform Management Case Study",
            type: "assignment",
            durationMinutes: 160,
            isFree: false,
            summary: "Present a live 30-day case study of managed brand accounts with real growth metrics and an executive pitch deck.",
            topicsCovered: ["Live performance data", "Client presentation", "Retainer proposal"],
            deliverableDesc: "Capstone: Live 30-Day Cross-Platform Management Case Study + Executive Client Report & Pitch.",
          },
        ],
      },
    ],
  },

  // 13. LinkedIn Optimisation & Personal Branding (New Course)
  {
    code: "LIO-201",
    title: "LinkedIn Optimisation & Personal Branding",
    slug: "linkedin-optimisation",
    category: "Digital Marketing & Analytics",
    level: "beginner",
    timeline: "3 Months (12 Weeks)",
    durationHours: 90,
    entryLevel: "Beginner",
    coreTools: "LinkedIn, Canva, Notion/Sheets, AI Drafting Tools",
    finalCapstone: "Complete LinkedIn Opportunity Engine & 30-Day Growth Case Study",
    isFoundationCourse: false,
    thumbnail: "/images/courses/linkedin-optimisation.png",
    description:
      "Dedicated career, consulting, and B2B authority track that transforms a learner's LinkedIn presence into a repeatable opportunity engine—covering profile SEO, positioning, AI-assisted content systems, daily engagement, and respectful outreach.",
    pricing: {
      standardPriceNgn: 120000,
      fullPaymentPriceNgn: 80000,
      instalmentTotalNgn: 90000,
      depositPercentage: 50,
      balanceDueDays: 30,
      allowedDeliveryModes: ["online", "hybrid"],
    },
    modules: [
      {
        title: "Weeks 1–2 — Module 1: Algorithm, Goals & Full Profile Makeover",
        timeline: "Weeks 1–2",
        topics:
          "How LinkedIn's feed and search work; choosing a primary goal (job, clients, authority, partnerships) and ideal audience. Profile audit and competitor research. High-click headlines, Canva banners, hook-driven About sections, result-focused Experience bullets, Featured items, and custom URLs.",
        deliverable: "Scored Profile Audit + Full Profile Makeover (before/after screenshots + custom Canva banner).",
        lessons: [
          {
            title: "LinkedIn Search & Feed Mechanics: The Opportunity Engine",
            type: "video",
            durationMinutes: 50,
            isFree: true,
            summary: "Understand the LinkedIn algorithm, search ranking factors, social selling index (SSI), and profile positioning.",
            topicsCovered: ["Algorithm mechanics", "Search ranking criteria", "Social selling index", "Audience definition"],
          },
          {
            title: "Step-by-Step Profile Transformation: Headline, Banner, About & Experience",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Craft high-click headlines with formulas, design a branded Canva banner, write a hook-driven About section, and format experience.",
            topicsCovered: ["Headline copywriting", "Banner design", "Storytelling About section", "Featured section setup"],
          },
          {
            title: "Milestone 1: Complete LinkedIn Profile Makeover & Audit",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Submit your before/after profile screenshots, custom Canva banner, and your completed LinkedIn audit scorecard.",
            topicsCovered: ["Profile audit score", "Custom banner graphic", "Headline & About copy"],
            deliverableDesc: "Scored Profile Audit + Full Profile Makeover (before/after screenshots + custom Canva banner).",
          },
        ],
      },
      {
        title: "Weeks 3–4 — Module 2: Positioning, Social Proof & Targeted Networking",
        timeline: "Weeks 3–4",
        topics:
          "Niche & value proposition; defining brand voice and storytelling frameworks. Collecting recommendations and social proof. Strategic connection building, personalised connection notes, advanced search filters/lists, and LinkedIn Premium/Sales Navigator overview.",
        deliverable: "1-sentence positioning statement + 3 recommendations + 50 personalised target connections.",
        lessons: [
          {
            title: "Niche Positioning & Value Proposition Architecture",
            type: "video",
            durationMinutes: 45,
            isFree: false,
            summary: "Craft a laser-focused positioning statement that articulates exactly who you help, what outcome you deliver, and how.",
            topicsCovered: ["Niche positioning", "Value proposition formula", "Social proof acquisition", "Recommendation requests"],
          },
          {
            title: "Targeted Networking & Personalized Connection Scripts",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Use LinkedIn boolean search filters, build target prospect lists, and write personalized connection notes that get accepted.",
            topicsCovered: ["Boolean search filters", "Connection request copywriting", "Network mapping", "Sales Navigator overview"],
          },
          {
            title: "Milestone 2: Strategic Network Growth & Social Proof Suite",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Publish your 1-sentence positioning, acquire 3 verified recommendations, and connect with 50 targeted decision-makers.",
            topicsCovered: ["Positioning clarity", "Verified recommendations", "50 Connection notes log"],
            deliverableDesc: "1-sentence positioning statement + 3 recommendations + 50 personalised target connections.",
          },
        ],
      },
      {
        title: "Weeks 5–6 — Module 3: Content Strategy & High-Readability Writing",
        timeline: "Weeks 5–6",
        topics:
          "Content pillars (teach, stories, proof, opinions), mining work experience for topics, posting frequency, and Notion/Sheets content calendars. Scroll-stopping hooks (first 2 lines), post structures, formatting for readability, and natural CTAs.",
        deliverable: "30-Day Content Calendar + 5 published posts across 5 formats with A/B hook tests.",
        lessons: [
          {
            title: "High-Readability Copywriting & Scroll-Stopping Hooks",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Master the first two lines (the 'see more' click), white-space line breaks, storytelling arcs, and natural calls-to-action.",
            topicsCovered: ["The 'See more' hook", "Readability formatting", "Storytelling frameworks", "Call to action strategies"],
          },
          {
            title: "Content Calendar Systems & Mining Past Experience",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Turn past career lessons and daily client conversations into content pillars and organize in a Notion publishing pipeline.",
            topicsCovered: ["Experience mining", "4 LinkedIn pillars", "Notion publishing calendar"],
          },
          {
            title: "Milestone 3: 30-Day Content Calendar & 5 Published Authority Posts",
            type: "assignment",
            durationMinutes: 110,
            isFree: false,
            summary: "Deliver a 30-day content calendar along with 5 published authority posts demonstrating tested hook variations.",
            topicsCovered: ["Calendar completeness", "Hook variety", "Live post links"],
            deliverableDesc: "30-Day Content Calendar + 5 published posts across 5 formats with A/B hook tests.",
          },
        ],
      },
      {
        title: "Weeks 7–8 — Module 4: Rich Formats, AI Drafting & Analytics",
        timeline: "Weeks 7–8",
        topics:
          "Designing 8-slide PDF carousels in Canva, short-form LinkedIn video, Newsletters, Articles, and Polls. Batching/scheduling, using AI to draft and repurpose in your own voice, and reading LinkedIn analytics (impressions, engagement, profile views).",
        deliverable: "Month 2 Milestone: 30-Day Content Sprint (incl. carousel & 60s video) + Analytics Review.",
        lessons: [
          {
            title: "Rich LinkedIn Formats: PDF Carousels & Video Production",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Design multi-page PDF document slides in Canva that maximize dwell time, and produce concise 60-second talking-head videos.",
            topicsCovered: ["PDF carousel architecture", "Dwell time optimization", "Short-form video", "LinkedIn newsletters"],
          },
          {
            title: "AI-Assisted Drafting & Analytics Interpretation",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Use AI to outline and repurpose content without losing authentic voice, and analyze profile impressions and engagement rate.",
            topicsCovered: ["Voice-preserving AI prompts", "Repurposing frameworks", "Analytics metrics interpretation"],
          },
          {
            title: "Month 2 Milestone: 30-Day Content Sprint & Analytics Audit",
            type: "assignment",
            durationMinutes: 120,
            isFree: false,
            summary: "Execute a 30-day content sprint including an 8-slide PDF carousel and 60-second video with documented engagement analytics.",
            topicsCovered: ["Sprint execution", "Rich format publishing", "Analytics report"],
            deliverableDesc: "Month 2 Milestone: 30-Day Content Sprint (incl. carousel & 60s video) + Analytics Review.",
          },
        ],
      },
      {
        title: "Weeks 9–10 — Module 5: Strategic Engagement & Respectful Outreach",
        timeline: "Weeks 9–10",
        topics:
          "Why commenting is the fastest growth lever; writing insightful comments; 20-minute daily engagement routines. Principles of respectful, non-spammy DMs; first messages that get replies, follow-up cadence, and LinkedIn safety/automation limits.",
        deliverable: "7-day commenting log (10/day) + 20 personalised outreach messages tracked in a sheet.",
        lessons: [
          {
            title: "Strategic Commenting: The Fastest Organic Growth Lever",
            type: "video",
            durationMinutes: 45,
            isFree: false,
            summary: "Implement a 20-minute daily routine leaving thoughtful, value-additive comments on target creator and prospect posts.",
            topicsCovered: ["Value-added comments", "Target creator lists", "20-Minute daily routine", "Profile visit conversion"],
          },
          {
            title: "Respectful Direct Message Outreach & Conversion Cadence",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Write warm, non-spammy direct messages, provide free upfront value, establish natural follow-ups, and respect limits.",
            topicsCovered: ["Non-spammy outreach", "Warm conversation starters", "Follow-up schedule", "Account safety limits"],
          },
          {
            title: "Milestone 5: 7-Day Commenting Sprint & Outreach Pipeline",
            type: "assignment",
            durationMinutes: 100,
            isFree: false,
            summary: "Log 7 days of strategic commenting (10 value comments/day) and track 20 personalized outreach conversations in a sheet.",
            topicsCovered: ["Commenting log quality", "Outreach response rate", "Prospect tracking sheet"],
            deliverableDesc: "7-day commenting log (10/day) + 20 personalised outreach messages tracked in a sheet.",
          },
        ],
      },
      {
        title: "Weeks 11–12 — Module 6: Opportunity Conversion & Capstone",
        timeline: "Weeks 11–12",
        topics:
          "Branching workflows for job seekers (recruiters, referrals) vs. consultants/freelancers (offers, discovery calls). Building a simple lead/opportunity CRM in Notion or Sheets. Documenting 30-day metrics and refining the weekly routine.",
        deliverable: "Capstone: Complete LinkedIn Opportunity Engine (target list of 30, 3+ booked conversations & 5-Min Growth Case Study).",
        lessons: [
          {
            title: "Opportunity Conversion: Job Inquiries & Client Discovery Calls",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Convert LinkedIn interactions into recruiter referrals, consulting discovery calls, and speaking/partnership opportunities.",
            topicsCovered: ["Recruiter outreach cadence", "Discovery call booking", "Opportunity pipeline CRM", "Weekly maintenance routine"],
          },
          {
            title: "Synthesizing Personal Brand Growth Case Studies",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Document before/after metrics (impressions, profile views, booked calls) into an authoritative growth case study.",
            topicsCovered: ["Case study documentation", "Metric visualization", "Presentation delivery"],
          },
          {
            title: "Final Capstone: Complete LinkedIn Opportunity Engine",
            type: "assignment",
            durationMinutes: 160,
            isFree: false,
            summary: "Present your complete LinkedIn Opportunity Engine including 30 target leads, 3 booked conversations, and live demo.",
            topicsCovered: ["Opportunity engine verification", "Booked conversation evidence", "5-Minute presentation"],
            deliverableDesc: "Capstone: Complete LinkedIn Opportunity Engine (target list of 30, 3+ booked conversations & 5-Min Growth Case Study).",
          },
        ],
      },
    ],
  },

  // 14. YouTube Automation & Channel Growth (New Course)
  {
    code: "YTA-201",
    title: "YouTube Automation & Channel Growth",
    slug: "youtube-automation",
    category: "Creative Media & Production",
    level: "beginner",
    timeline: "3 Months (12 Weeks)",
    durationHours: 90,
    entryLevel: "Beginner",
    coreTools: "YouTube Studio, VidIQ/TubeBuddy, Canva, CapCut/DaVinci, AI Scripting/Voice, Make/n8n",
    finalCapstone: "Launched Channel, 5+ Videos, Automated Pipeline & 90-Day Growth Plan",
    isFoundationCourse: false,
    thumbnail: "/images/courses/youtube-automation.png",
    description:
      "Complete YouTube channel-building programme covering on-camera, faceless, and hybrid models. Teaches niche validation, policy-compliant AI-assisted scripting/production, high-CTR packaging, Shorts growth, Make/n8n production pipelines, and multi-stream monetisation.",
    pricing: {
      standardPriceNgn: 120000,
      fullPaymentPriceNgn: 80000,
      instalmentTotalNgn: 90000,
      depositPercentage: 50,
      balanceDueDays: 30,
      allowedDeliveryModes: ["online", "hybrid"],
    },
    modules: [
      {
        title: "Weeks 1–2 — Module 1: YouTube Economics, Policies & Niche Validation",
        timeline: "Weeks 1–2",
        topics:
          "How YouTube search, suggested, and home algorithms work; income models (AdSense, affiliates, sponsors, products). On-camera vs. faceless vs. hybrid channels; strict compliance with reused content, copyright, and AI disclosure policies. Profitable niche validation using Google Trends, VidIQ/TubeBuddy, and viewer personas.",
        deliverable: "Policy & monetisation summary + validated niche research report & viewer persona.",
        lessons: [
          {
            title: "YouTube Economics & Monetization Architecture",
            type: "video",
            durationMinutes: 50,
            isFree: true,
            summary: "Understand CPM/RPM economics, AdSense qualification, affiliate funnels, brand sponsorships, and digital product sales.",
            topicsCovered: ["RPM vs CPM", "Monetization streams", "Faceless vs. on-camera models", "Platform compliance"],
          },
          {
            title: "Niche Research & Policy Compliance (Copyright & AI Disclosure)",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Validate high-RPM niches using Google Trends and VidIQ, avoid reused content strikes, and disclose synthetic content.",
            topicsCovered: ["Niche validation", "VidIQ/TubeBuddy research", "Copyright rules", "Synthetic media policies"],
          },
          {
            title: "Milestone 1: Validated Niche Research Report & Policy Summary",
            type: "assignment",
            durationMinutes: 90,
            isFree: false,
            summary: "Submit a comprehensive niche research report, target viewer persona, and policy compliance verification checklist.",
            topicsCovered: ["Niche RPM projection", "Viewer persona", "Policy compliance checklist"],
            deliverableDesc: "Policy & monetisation summary + validated niche research report & viewer persona.",
          },
        ],
      },
      {
        title: "Weeks 3–4 — Module 2: Channel Branding & Packaging-First Strategy",
        timeline: "Weeks 3–4",
        topics:
          "Creating and configuring YouTube Studio (handle, defaults, permissions, About page, playlists). Designing channel banner and logo in Canva. Content pillars, finding outlier video ideas, planning titles & thumbnails before scripting, and building a Notion/Sheets calendar.",
        deliverable: "Month 1 Milestone: Branded Channel Launch Kit + 30-day plan with 12 video concepts & titles.",
        lessons: [
          {
            title: "Channel Branding Architecture & YouTube Studio Setup",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Configure YouTube Studio settings, upload defaults, verification, playlists, and design banners in Canva.",
            topicsCovered: ["Channel verification", "Canva channel banner & avatar", "Upload defaults", "About page SEO"],
          },
          {
            title: "Packaging-First Strategy: Outlier Ideas, Titles & Thumbnails",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Find outlier viral video ideas, write high-CTR title variations, and conceptualize thumbnails before writing a script.",
            topicsCovered: ["Outlier video research", "High-CTR title formulas", "Thumbnail concept sketches", "Notion content board"],
          },
          {
            title: "Month 1 Milestone: Branded Channel Launch Kit & 12 Video Concepts",
            type: "assignment",
            durationMinutes: 110,
            isFree: false,
            summary: "Deliver your configured, branded YouTube channel link alongside a 30-day plan containing 12 validated video concepts.",
            topicsCovered: ["Branded channel link", "12 Title & thumbnail concepts", "Content calendar"],
            deliverableDesc: "Month 1 Milestone: Branded Channel Launch Kit + 30-day plan with 12 video concepts & titles.",
          },
        ],
      },
      {
        title: "Weeks 5–6 — Module 3: AI-Assisted Scripting, Audio & Visual Assets",
        timeline: "Weeks 5–6",
        topics:
          "Anatomy of a retaining video (hook, promise, payoff); writing first-30-second intros. Scripting with AI while adding original value and strict fact-checking. Recording clean audio vs. quality AI voiceovers (with disclosure), licensed stock footage, screen capture, AI visuals, and copyright/fair use compliance.",
        deliverable: "3 fact-checked scripts + complete licensed voice/footage/music asset kit & source log.",
        lessons: [
          {
            title: "High-Retention Video Scriptwriting with Ethical AI",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Structure videos with hook-promise-payoff, script compelling first 30 seconds, and fact-check AI draft outputs.",
            topicsCovered: ["The 30-second hook", "Script pacing & story arcs", "Fact-checking protocols", "Original voice injection"],
          },
          {
            title: "Audio & Visual Asset Sourcing: Voiceovers, B-Roll & Copyright Logs",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Record broadcast audio or license quality AI voices (with disclosure), source royalty-free B-roll, and maintain source logs.",
            topicsCovered: ["Voiceover recording & AI voice", "Licensed footage libraries", "Soundtrack licensing", "Source audit logging"],
          },
          {
            title: "Milestone 3: 3 Fact-Checked Scripts & Complete Asset Kit",
            type: "assignment",
            durationMinutes: 120,
            isFree: false,
            summary: "Submit 3 fact-checked production scripts with complete licensed voice, footage, and music asset logs.",
            topicsCovered: ["Script retention quality", "Asset licensing compliance", "Fact-checking proof"],
            deliverableDesc: "3 fact-checked scripts + complete licensed voice/footage/music asset kit & source log.",
          },
        ],
      },
      {
        title: "Weeks 7–8 — Module 4: Video Editing, Thumbnails, SEO & Publishing",
        timeline: "Weeks 7–8",
        topics:
          "Editing in CapCut or DaVinci Resolve: pacing, jump cuts, captions, sound effects, B-roll, lower thirds, and export checks. High-CTR honest titles and Canva thumbnails; SEO descriptions, tags, chapters, cards, end screens, and upload checklists.",
        deliverable: "Month 2 Milestone: First 5 Videos Published (consistent branding, SEO, thumbnails) + production log.",
        lessons: [
          {
            title: "High-Pacing Video Editing for YouTube Retention",
            type: "video",
            durationMinutes: 60,
            isFree: false,
            summary: "Cut footage in CapCut or DaVinci Resolve with engaging sound design, motion graphics, and zoom transitions.",
            topicsCovered: ["Timeline pacing", "Visual pattern interrupts", "SFX integration", "Export quality standards"],
          },
          {
            title: "High-CTR Thumbnails & Upload SEO Checklists",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Design high-contrast thumbnails in Canva, write SEO descriptions, add chapter timestamps, cards, and end screens.",
            topicsCovered: ["Thumbnail contrast & typography", "Description keywords", "Timestamps & cards", "Upload checklist"],
          },
          {
            title: "Month 2 Milestone: 5 Published Videos with Production Log",
            type: "assignment",
            durationMinutes: 150,
            isFree: false,
            summary: "Publish your first 5 fully produced YouTube videos with complete SEO, custom thumbnails, and production time log.",
            topicsCovered: ["5 Live video URLs", "Thumbnail design execution", "Production time audit"],
            deliverableDesc: "Month 2 Milestone: First 5 Videos Published (consistent branding, SEO, thumbnails) + production log.",
          },
        ],
      },
      {
        title: "Weeks 9–10 — Module 5: YouTube Analytics, A/B Testing & Shorts Growth",
        timeline: "Weeks 9–10",
        topics:
          "Reading YouTube Studio Analytics (impressions, CTR, average view duration, retention drop-offs). A/B testing titles/thumbnails and data-driven iteration. YouTube Shorts strategy, repurposing long-form videos into Shorts, community engagement, and cross-posting to TikTok/IG/LinkedIn.",
        deliverable: "5-video analytics audit + 2 thumbnail/title tests + 10 published Shorts.",
        lessons: [
          {
            title: "YouTube Studio Analytics: Diagnosing Impressions, CTR & Retention",
            type: "video",
            durationMinutes: 50,
            isFree: false,
            summary: "Read traffic sources, identify retention drop-off points, calculate average view duration, and iterate content.",
            topicsCovered: ["Traffic source analysis", "Retention curve diagnosis", "CTR benchmark interpretation", "A/B thumbnail testing"],
          },
          {
            title: "Shorts Channel Acceleration & Multi-Platform Cross-Posting",
            type: "article",
            durationMinutes: 40,
            isFree: false,
            summary: "Clip long-form videos into viral Shorts, optimize vertical hooks, and syndicate across TikTok, Reels, and LinkedIn.",
            topicsCovered: ["Shorts clipping techniques", "Vertical hook optimization", "Cross-posting automation"],
          },
          {
            title: "Milestone 5: Analytics Audit, A/B Test Log & 10 Published Shorts",
            type: "assignment",
            durationMinutes: 120,
            isFree: false,
            summary: "Deliver a deep analytics audit of your first 5 videos, 2 documented title/thumbnail tests, and 10 published Shorts.",
            topicsCovered: ["Analytics report", "A/B test findings", "10 Live Shorts links"],
            deliverableDesc: "5-video analytics audit + 2 thumbnail/title tests + 10 published Shorts.",
          },
        ],
      },
      {
        title: "Weeks 11–12 — Module 6: Automated Production Pipelines & Monetisation",
        timeline: "Weeks 11–12",
        topics:
          "Designing repeatable Notion/Sheets content pipelines. Prompt libraries for research/repurposing; automating workflow steps with Make or n8n; batching and outsourcing to editors/designers. Partner Programme setup, affiliates, sponsorships, and digital products.",
        deliverable: "Capstone: Channel Growth Report, Automated Make/n8n Production Pipeline & 90-Day Monetisation Plan.",
        lessons: [
          {
            title: "Automating the Production Pipeline with Make & n8n",
            type: "video",
            durationMinutes: 55,
            isFree: false,
            summary: "Build automated pipelines connecting Notion ideas, AI script drafting, asset collection, and publishing checklists.",
            topicsCovered: ["Notion to script automation", "Asset notification webhooks", "Team delegation SOPs"],
          },
          {
            title: "Multi-Stream Monetization: Affiliates, Sponsors & Digital Products",
            type: "article",
            durationMinutes: 45,
            isFree: false,
            summary: "Set up affiliate links in descriptions, pitch early brand sponsors, and launch digital lead magnets and digital products.",
            topicsCovered: ["Affiliate marketing setup", "Sponsor media kits", "Digital product funnels", "90-Day revenue projections"],
          },
          {
            title: "Final Capstone: Channel Growth Report, Pipeline & Monetization Plan",
            type: "assignment",
            durationMinutes: 180,
            isFree: false,
            summary: "Present your launched channel, automated Make/n8n pipeline, verified analytics growth report, and 90-day monetization plan.",
            topicsCovered: ["Launched channel link", "Automated pipeline demonstration", "90-Day monetization plan"],
            deliverableDesc: "Capstone: Channel Growth Report, Automated Make/n8n Production Pipeline & 90-Day Monetisation Plan.",
          },
        ],
      },
    ],
  },
]

export async function runMasterCatalogueSeed() {
  const pool = getPool()
  console.log("=".repeat(75))
  console.log("SkillUp Digitech Academy — Master Course Catalogue Seeder")
  console.log("Seeding all 14 comprehensive courses with modules, topics & deliverables")
  console.log("=".repeat(75))

  try {
    // 1. Resolve an active instructor or admin for course assignment
    const instructorRes = await pool.query(
      `SELECT id, name, email FROM users WHERE role = 'instructor' LIMIT 1;`
    )
    let instructorId: string
    let instructorName = "SkillUp Faculty Lead"

    if (instructorRes.rows.length > 0) {
      instructorId = instructorRes.rows[0].id
      instructorName = instructorRes.rows[0].name || instructorName
    } else {
      const adminRes = await pool.query(`SELECT id, name, email FROM users WHERE role = 'admin' LIMIT 1;`)
      if (adminRes.rows.length === 0) {
        throw new Error("No user records found to associate with courses.")
      }
      instructorId = adminRes.rows[0].id
      instructorName = adminRes.rows[0].name || "Academy Administrator"
    }
    console.log(`✓ Faculty Course Lead: ${instructorName}`)

    // 2. Ensure all relevant categories exist
    const categoriesSet = new Set(MASTER_COURSE_CATALOGUE.map((c) => c.category))
    const existingCatsRes = await pool.query(`SELECT id, name FROM categories;`)
    const existingCatNames = new Set(existingCatsRes.rows.map((r) => r.name.toLowerCase().trim()))

    for (const cat of categoriesSet) {
      if (!existingCatNames.has(cat.toLowerCase().trim())) {
        const catId = randomUUID()
        await pool.query(
          `INSERT INTO categories (id, name, created_at, updated_at) VALUES ($1, $2, NOW(), NOW());`,
          [catId, cat]
        )
        console.log(`✓ Provisioned category: "${cat}"`)
      }
    }

    // 3. Upsert Courses
    const courseIdMap: Record<string, string> = {}

    for (const c of MASTER_COURSE_CATALOGUE) {
      const existing = await pool.query(`SELECT id FROM courses WHERE slug = $1 OR code = $2;`, [c.slug, c.code])
      let courseId: string

      const overviewData = [
        `Timeline / Duration: ${c.timeline}`,
        `Entry Level: ${c.entryLevel}`,
        `Core Tools / Stack: ${c.coreTools}`,
        `Final Capstone Deliverable: ${c.finalCapstone}`,
        `Assessment Model: 30% Weekly Practical Labs, 30% Monthly Projects, 10% Quizzes, 30% Final Capstone`,
        `Methodology: 90% Practical, 10% Theoretical project-based learning with responsible AI workflows.`,
      ]

      if (existing.rows.length > 0) {
        courseId = existing.rows[0].id
        courseIdMap[c.slug] = courseId
        await pool.query(
          `UPDATE courses SET
            title = $1,
            code = $2,
            category = $3,
            level = $4,
            description = $5,
            overview = $6,
            price_ngn = $7,
            thumbnail = $8,
            is_foundation_course = $9,
            total_duration = $10,
            published = true,
            approved = true,
            updated_at = NOW()
          WHERE id = $11;`,
          [
            c.title,
            c.code,
            c.category,
            c.level,
            c.description,
            JSON.stringify(overviewData),
            c.pricing.standardPriceNgn,
            c.thumbnail,
            c.isFoundationCourse,
            c.durationHours,
            courseId,
          ]
        )
        console.log(`↻ Updated Course: ${c.code} — ${c.title}`)
      } else {
        courseId = randomUUID()
        courseIdMap[c.slug] = courseId
        await pool.query(
          `INSERT INTO courses (
            id, title, slug, code, is_foundation_course, description, overview, category, level,
            instructor_id, instructor_name, price_ngn, price_usd, price_gbp, thumbnail,
            published, approved, total_duration, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 0, 0, $13, true, true, $14, NOW(), NOW());`,
          [
            courseId,
            c.title,
            c.slug,
            c.code,
            c.isFoundationCourse,
            c.description,
            JSON.stringify(overviewData),
            c.category,
            c.level,
            instructorId,
            instructorName,
            c.pricing.standardPriceNgn,
            c.thumbnail,
            c.durationHours,
          ]
        )
        console.log(`✓ Inserted Course: ${c.code} — ${c.title}`)
      }

      // 4. Upsert Course Pricing Configuration
      const pricingRes = await pool.query(
        `SELECT id FROM course_pricing_configs WHERE course_id = $1;`,
        [courseId]
      )
      if (pricingRes.rows.length > 0) {
        await pool.query(
          `UPDATE course_pricing_configs SET
            standard_price_ngn = $1,
            full_payment_price_ngn = $2,
            instalment_total_ngn = $3,
            deposit_percentage = $4,
            balance_due_days = $5,
            allowed_delivery_modes = $6,
            is_accepting_applications = true,
            updated_at = NOW()
          WHERE course_id = $7;`,
          [
            c.pricing.standardPriceNgn,
            c.pricing.fullPaymentPriceNgn,
            c.pricing.instalmentTotalNgn,
            c.pricing.depositPercentage,
            c.pricing.balanceDueDays,
            JSON.stringify(c.pricing.allowedDeliveryModes),
            courseId,
          ]
        )
      } else {
        await pool.query(
          `INSERT INTO course_pricing_configs (
            id, course_id, standard_price_ngn, full_payment_price_ngn, instalment_total_ngn,
            deposit_percentage, balance_due_days, allowed_delivery_modes, is_accepting_applications,
            created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true, NOW(), NOW());`,
          [
            randomUUID(),
            courseId,
            c.pricing.standardPriceNgn,
            c.pricing.fullPaymentPriceNgn,
            c.pricing.instalmentTotalNgn,
            c.pricing.depositPercentage,
            c.pricing.balanceDueDays,
            JSON.stringify(c.pricing.allowedDeliveryModes),
          ]
        )
      }

      // 5. Populate Modules and Lessons
      // Cleanly replace existing modules and lessons to avoid duplicates and ensure freshness
      await pool.query(`DELETE FROM lessons WHERE course_id = $1;`, [courseId])
      await pool.query(`DELETE FROM course_modules WHERE course_id = $1;`, [courseId])

      let moduleOrder = 1
      for (const mod of c.modules) {
        const moduleId = randomUUID()
        await pool.query(
          `INSERT INTO course_modules (id, course_id, title, "order", created_at, updated_at)
           VALUES ($1, $2, $3, $4, NOW(), NOW());`,
          [moduleId, courseId, mod.title, moduleOrder]
        )

        let lessonOrder = 1
        for (const les of mod.lessons) {
          const lessonId = randomUUID()
          const lessonContent = {
            timeline: mod.timeline,
            summary: les.summary,
            topicsCovered: les.topicsCovered,
            deliverable: les.deliverableDesc || mod.deliverable,
            tools: c.coreTools,
            assessmentModel: "30% Weekly Labs, 30% Monthly Projects, 10% Quizzes, 30% Final Capstone",
          }

          await pool.query(
            `INSERT INTO lessons (
              id, course_id, module_id, title, type, "order", duration, content, is_free, approved, created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, true, NOW(), NOW());`,
            [
              lessonId,
              courseId,
              moduleId,
              les.title,
              les.type,
              lessonOrder,
              les.durationMinutes,
              JSON.stringify(lessonContent),
              les.isFree,
            ]
          )
          lessonOrder++
        }
        moduleOrder++
      }
    }

    // 6. Ensure Academic Programmes & Pathways Mappings
    const progRes = await pool.query(`SELECT id, code FROM academic_programmes;`)
    const progMap: Record<string, string> = {}
    progRes.rows.forEach((r) => {
      progMap[r.code] = r.id
    })

    const skillProgId = progMap["SKILL_ACQUISITION"]
    const careerProgId = progMap["CAREER_READINESS"]

    // Map all 14 courses to SKILL_ACQUISITION
    if (skillProgId) {
      let order = 1
      for (const c of MASTER_COURSE_CATALOGUE) {
        const cId = courseIdMap[c.slug]
        if (!cId) continue
        await pool.query(
          `INSERT INTO programme_courses (id, programme_id, pathway_id, course_id, course_role, display_order, is_mandatory, created_at)
           VALUES ($1, $2, NULL, $3, $4, $5, true, NOW())
           ON CONFLICT (programme_id, pathway_id, course_id) DO UPDATE
           SET course_role = $4, display_order = $5;`,
          [randomUUID(), skillProgId, cId, c.isFoundationCourse ? "foundation" : "elective", order]
        )
        order++
      }
      console.log(`✓ Mapped all 14 courses to Skill Acquisition Programme`)
    }

    // Check Career Pathways
    const pathwayRes = await pool.query(`SELECT id, code FROM programme_pathways;`)
    const pathwayMap: Record<string, string> = {}
    pathwayRes.rows.forEach((r) => {
      pathwayMap[r.code] = r.id
    })

    // If Career Readiness exists, map courses to pathways
    if (careerProgId) {
      // 1. Software Engineer Pathway: BDL, AI-101, Frontend, Backend, Fullstack
      const seId = pathwayMap["SOFTWARE_ENGINEER"]
      if (seId) {
        const seCourses = [
          { slug: "basic-digital-literacy", role: "foundation", order: 1 },
          { slug: "basic-ai-101", role: "foundation", order: 2 },
          { slug: "frontend-development", role: "core", order: 3 },
          { slug: "backend-development", role: "core", order: 4 },
          { slug: "fullstack-development-with-ai", role: "core", order: 5 },
        ]
        for (const item of seCourses) {
          const cId = courseIdMap[item.slug]
          if (cId) {
            await pool.query(
              `INSERT INTO programme_courses (id, programme_id, pathway_id, course_id, course_role, display_order, is_mandatory, created_at)
               VALUES ($1, $2, $3, $4, $5, $6, true, NOW())
               ON CONFLICT (programme_id, pathway_id, course_id) DO UPDATE
               SET course_role = $5, display_order = $6;`,
              [randomUUID(), careerProgId, seId, cId, item.role, item.order]
            )
          }
        }
      }

      // 2. AI Engineer Pathway: BDL, AI-101, AI Engineering, AI Automation
      const aieId = pathwayMap["AI_ENGINEER"]
      if (aieId) {
        const aieCourses = [
          { slug: "basic-digital-literacy", role: "foundation", order: 1 },
          { slug: "basic-ai-101", role: "foundation", order: 2 },
          { slug: "ai-engineering", role: "core", order: 3 },
          { slug: "ai-automation", role: "core", order: 4 },
        ]
        for (const item of aieCourses) {
          const cId = courseIdMap[item.slug]
          if (cId) {
            await pool.query(
              `INSERT INTO programme_courses (id, programme_id, pathway_id, course_id, course_role, display_order, is_mandatory, created_at)
               VALUES ($1, $2, $3, $4, $5, $6, true, NOW())
               ON CONFLICT (programme_id, pathway_id, course_id) DO UPDATE
               SET course_role = $5, display_order = $6;`,
              [randomUUID(), careerProgId, aieId, cId, item.role, item.order]
            )
          }
        }
      }

      // 3. Social Media Management Pathway: BDL, AI-101, SMM, DM, Graphic Design, Video Editing, Canva, LinkedIn, YouTube
      const smmId = pathwayMap["SOCIAL_MEDIA_MANAGEMENT"]
      if (smmId) {
        const smmCourses = [
          { slug: "basic-digital-literacy", role: "foundation", order: 1 },
          { slug: "basic-ai-101", role: "foundation", order: 2 },
          { slug: "social-media-management", role: "core", order: 3 },
          { slug: "digital-marketing", role: "core", order: 4 },
          { slug: "canva-design-brand-studio", role: "core", order: 5 },
          { slug: "graphic-design", role: "supporting", order: 6 },
          { slug: "video-editing", role: "supporting", order: 7 },
          { slug: "linkedin-optimisation", role: "supporting", order: 8 },
          { slug: "youtube-automation", role: "supporting", order: 9 },
        ]
        for (const item of smmCourses) {
          const cId = courseIdMap[item.slug]
          if (cId) {
            await pool.query(
              `INSERT INTO programme_courses (id, programme_id, pathway_id, course_id, course_role, display_order, is_mandatory, created_at)
               VALUES ($1, $2, $3, $4, $5, $6, true, NOW())
               ON CONFLICT (programme_id, pathway_id, course_id) DO UPDATE
               SET course_role = $5, display_order = $6;`,
              [randomUUID(), careerProgId, smmId, cId, item.role, item.order]
            )
          }
        }
      }
      console.log(`✓ Mapped curriculum tracks to Career Readiness Pathways`)
    }

    // 7. Audit Verification Summary
    const summaryRes = await pool.query(`
      SELECT 
        c.code,
        c.title,
        c.category,
        c.level,
        c.price_ngn,
        count(DISTINCT m.id) as modules_count,
        count(DISTINCT l.id) as lessons_count
      FROM courses c
      LEFT JOIN course_modules m ON m.course_id = c.id
      LEFT JOIN lessons l ON l.course_id = c.id
      GROUP BY c.code, c.title, c.category, c.level, c.price_ngn
      ORDER BY c.code;
    `)

    console.log("\n" + "=".repeat(75))
    console.log("SEEDED COURSE CATALOGUE AUDIT VERIFICATION")
    console.log("=".repeat(75))
    console.table(summaryRes.rows)

    console.log("=".repeat(75))
    console.log("✓ ALL 14 MASTER PROGRAMMES SUCCESSFULLY SEEDED WITH MODULES & TOPICS")
    console.log("=".repeat(75))
  } catch (err) {
    console.error("Master catalogue seed failed:", err)
    throw err
  } finally {
    await closePool()
  }
}

if (require.main === module) {
  runMasterCatalogueSeed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err)
      process.exit(1)
    })
}
