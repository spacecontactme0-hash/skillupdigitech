import fs from "node:fs"
import path from "node:path"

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

loadEnv("c:/Users/USER/Desktop/v0-lms-with-mongo-db/.env.local")
loadEnv("c:/Users/USER/Desktop/v0-lms-with-mongo-db/.env")

import { chromium, type Page, type BrowserContext } from "playwright"
import jwt from "jsonwebtoken"
import { getDB } from "c:/Users/USER/Desktop/v0-lms-with-mongo-db/lib/db"
import { getJwtSecret } from "c:/Users/USER/Desktop/v0-lms-with-mongo-db/lib/session-token"

const BASE_URL = "http://localhost:3000"
const SCREENSHOT_DIR =
  "C:\\Users\\USER\\.gemini\\antigravity\\brain\\281b4160-2fd9-493c-b617-51f93f8bbe53\\screenshots\\partner_responsive"

interface AuditResult {
  url: string
  label: string
  viewport: string
  h1Count: number
  h1Text: string
  brokenImgs: string[]
  unlabeledInputs: string[]
  overflow: boolean
  scrollWidth: number
  clientWidth: number
}

async function waitForPageReady(page: Page) {
  try {
    await page.waitForSelector("h1", { timeout: 8000 })
  } catch {
    await page.waitForTimeout(600)
  }
}

async function auditPage(page: Page, label: string, viewportName: string): Promise<AuditResult> {
  // Scroll down and up to trigger lazy-loaded images
  try {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForTimeout(200)
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(100)
  } catch {}

  const result = await page.evaluate(() => {
    const h1Count = document.querySelectorAll("h1").length
    const h1Text = document.querySelector("h1")?.textContent?.trim() || ""

    const imgs = Array.from(document.querySelectorAll("img"))
    const brokenImgs = imgs
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.getAttribute("src") || "unknown")

    const inputs = Array.from(
      document.querySelectorAll('input:not([type=hidden]):not([aria-hidden="true"]), textarea, select:not([aria-hidden="true"])'),
    )
    const unlabeledInputs = inputs
      .filter((el) => {
        const id = el.getAttribute("id")
        const aria = el.getAttribute("aria-label") || el.getAttribute("aria-labelledby")
        const hasLabel = id ? Boolean(document.querySelector(`label[for="${CSS.escape(id)}"]`)) : false
        const wrapped = Boolean(el.closest("label"))
        return !hasLabel && !wrapped && !aria
      })
      .map((el) => el.outerHTML.slice(0, 100))

    const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth

    return {
      url: window.location.pathname + window.location.search,
      h1Count,
      h1Text,
      brokenImgs,
      unlabeledInputs,
      overflow,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }
  })

  return { ...result, label, viewport: viewportName }
}

async function main() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })

  const db = getDB()
  const users = await db.getAllUsers()
  const admin = users.find((u: any) => u.role === "admin")
  const partner = users.find((u: any) => u.role === "partner")

  if (!admin || !partner) {
    console.error("Missing admin or partner user!", { admin: Boolean(admin), partner: Boolean(partner) })
    process.exit(1)
  }

  const secret = getJwtSecret()
  const adminToken = jwt.sign({ userId: admin.id, email: admin.email, role: "admin" }, secret, { expiresIn: "1d" })
  const partnerToken = jwt.sign({ userId: partner.id, email: partner.email, role: "partner" }, secret, {
    expiresIn: "1d",
  })

  console.log(`[AUTH] Admin: ${admin.email}, Partner: ${partner.email}`)

  const browser = await chromium.launch({ headless: true, channel: "chrome" })
  const allAudits: AuditResult[] = []
  const pageErrors: string[] = []

  const viewports = [
    { name: "desktop_1440", width: 1440, height: 900 },
    { name: "laptop_1280", width: 1280, height: 800 },
    { name: "tablet_768", width: 768, height: 1024 },
    { name: "mobile_390", width: 390, height: 844 },
  ]

  try {
    // =========================================================================
    // 1. PUBLIC PARTNER PAGES
    // =========================================================================
    console.log("\n================ 1. PUBLIC PARTNER PAGES ================")
    const publicPartnerPages = [
      { path: "/partners", label: "Partners Landing Page", fileSlug: "public_partners" },
      { path: "/partners/apply", label: "Partner Application Form", fileSlug: "public_partners_apply" },
    ]

    for (const vp of viewports) {
      console.log(`\n--- Public Pages Viewport: ${vp.name} (${vp.width}x${vp.height}) ---`)
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } })
      const page = await ctx.newPage()
      page.on("pageerror", (err) => pageErrors.push(`[${vp.name} PUBLIC] ${err.message}`))

      for (const p of publicPartnerPages) {
        await page.goto(`${BASE_URL}${p.path}`, { waitUntil: "domcontentloaded" })
        await waitForPageReady(page)
        await page.waitForTimeout(300)

        const audit = await auditPage(page, p.label, vp.name)
        allAudits.push(audit)
        console.log(
          `  [${audit.overflow ? "OVERFLOW FAIL" : "PASS"}] ${audit.label} (${vp.name}): scrollWidth=${audit.scrollWidth}, clientWidth=${audit.clientWidth}, h1Count=${audit.h1Count}, unlabeledInputs=${audit.unlabeledInputs.length}`,
        )

        if (vp.name === "desktop_1440" || vp.name === "mobile_390") {
          const filename = `${p.fileSlug}_${vp.name}.png`
          await page.screenshot({ path: path.join(SCREENSHOT_DIR, filename), fullPage: true, animations: "disabled" })
        }
      }
      await ctx.close()
    }

    // =========================================================================
    // 2. ADMIN PARTNER PAGES & INTERACTIVE COMPONENTS
    // =========================================================================
    console.log("\n================ 2. ADMIN PARTNER PAGES & COMPONENTS ================")
    const adminPartnerPages = [
      { path: "/admin/partners", label: "Admin Partner Oversight", fileSlug: "admin_partners_overview" },
      { path: "/admin/partners/applications", label: "Admin Applications Queue", fileSlug: "admin_partners_applications" },
      { path: "/admin/partners/payouts", label: "Admin Partner Payouts", fileSlug: "admin_partners_payouts" },
    ]

    for (const vp of viewports) {
      console.log(`\n--- Admin Pages Viewport: ${vp.name} (${vp.width}x${vp.height}) ---`)
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } })
      await ctx.addCookies([
        {
          name: "token",
          value: adminToken,
          domain: "localhost",
          path: "/",
          httpOnly: true,
          secure: false,
          sameSite: "Lax",
        },
      ])

      const page = await ctx.newPage()
      await page.addInitScript(
        ({ token, user }) => {
          localStorage.setItem(
            "auth-storage",
            JSON.stringify({
              state: { user, token, hydrated: true },
              version: 0,
            }),
          )
        },
        { token: adminToken, user: admin },
      )

      page.on("pageerror", (err) => pageErrors.push(`[${vp.name} ADMIN] ${err.message}`))

      for (const p of adminPartnerPages) {
        await page.goto(`${BASE_URL}${p.path}`, { waitUntil: "domcontentloaded" })
        await waitForPageReady(page)
        await page.waitForTimeout(400)

        const audit = await auditPage(page, p.label, vp.name)
        allAudits.push(audit)
        console.log(
          `  [${audit.overflow ? "OVERFLOW FAIL" : "PASS"}] ${audit.label} (${vp.name}): scrollWidth=${audit.scrollWidth}, clientWidth=${audit.clientWidth}, h1Count=${audit.h1Count}, unlabeledInputs=${audit.unlabeledInputs.length}`,
        )

        if (vp.name === "desktop_1440" || vp.name === "mobile_390") {
          const filename = `${p.fileSlug}_${vp.name}.png`
          await page.screenshot({ path: path.join(SCREENSHOT_DIR, filename), fullPage: true, animations: "disabled" })
        }
      }

      // Interactive component test on /admin/partners: Cycle through tabs
      console.log(`  -> Testing Admin Partner Tabs on ${vp.name}...`)
      await page.goto(`${BASE_URL}/admin/partners`, { waitUntil: "domcontentloaded" })
      await waitForPageReady(page)
      await page.waitForTimeout(300)

      const tabsToTest = ["kyc", "venues", "quotes", "attributions", "disputes", "rules", "resources"]
      for (const tabValue of tabsToTest) {
        try {
          const tabTrigger = page.locator(`button[role="tab"][data-value="${tabValue}"], button[role="tab"]:has-text("${tabValue}")`).first()
          if (await tabTrigger.count() > 0) {
            await tabTrigger.click()
            await page.waitForTimeout(200)
            const tabAudit = await auditPage(page, `Admin Partner Tab: ${tabValue}`, vp.name)
            if (tabAudit.overflow) {
              console.log(`  [OVERFLOW FAIL] Admin Tab ${tabValue} on ${vp.name}! scrollWidth=${tabAudit.scrollWidth}`)
            }
            if (vp.name === "desktop_1440" && (tabValue === "venues" || tabValue === "quotes" || tabValue === "rules")) {
              await page.screenshot({
                path: path.join(SCREENSHOT_DIR, `admin_partners_tab_${tabValue}_desktop_1440.png`),
                fullPage: true,
                animations: "disabled",
              })
            }
          }
        } catch (e: any) {
          console.log(`  Note on tab ${tabValue}:`, e.message)
        }
      }

      await ctx.close()
    }

    // =========================================================================
    // 3. PARTNER DASHBOARD & ALL SUBPAGES
    // =========================================================================
    console.log("\n================ 3. PARTNER DASHBOARD & SUBPAGES ================")
    const partnerDashboardPages = [
      { path: "/partner", label: "Partner Overview", fileSlug: "partner_overview" },
      { path: "/partner/onboarding", label: "Partner Onboarding & KYC", fileSlug: "partner_onboarding" },
      { path: "/partner/links", label: "Partner Referral Links", fileSlug: "partner_links" },
      { path: "/partner/students", label: "Referred Students Roster", fileSlug: "partner_students" },
      { path: "/partner/earnings", label: "Partner Commission Ledger", fileSlug: "partner_earnings" },
      { path: "/partner/brackets", label: "Monthly Commission Brackets", fileSlug: "partner_brackets" },
      { path: "/partner/payouts", label: "Partner Payouts & Wallet", fileSlug: "partner_payouts" },
      { path: "/partner/resources", label: "Partner Marketing Kit", fileSlug: "partner_resources" },
    ]

    for (const vp of viewports) {
      console.log(`\n--- Partner Portal Viewport: ${vp.name} (${vp.width}x${vp.height}) ---`)
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } })
      await ctx.addCookies([
        {
          name: "token",
          value: partnerToken,
          domain: "localhost",
          path: "/",
          httpOnly: true,
          secure: false,
          sameSite: "Lax",
        },
      ])

      const page = await ctx.newPage()
      await page.addInitScript(
        ({ token, user }) => {
          localStorage.setItem(
            "auth-storage",
            JSON.stringify({
              state: { user, token, hydrated: true },
              version: 0,
            }),
          )
        },
        { token: partnerToken, user: partner },
      )

      page.on("pageerror", (err) => pageErrors.push(`[${vp.name} PARTNER] ${err.message}`))

      for (const p of partnerDashboardPages) {
        await page.goto(`${BASE_URL}${p.path}`, { waitUntil: "domcontentloaded" })
        await waitForPageReady(page)
        await page.waitForTimeout(400)

        const audit = await auditPage(page, p.label, vp.name)
        allAudits.push(audit)
        console.log(
          `  [${audit.overflow ? "OVERFLOW FAIL" : "PASS"}] ${audit.label} (${vp.name}): scrollWidth=${audit.scrollWidth}, clientWidth=${audit.clientWidth}, h1Count=${audit.h1Count}, unlabeledInputs=${audit.unlabeledInputs.length}`,
        )

        if (vp.name === "desktop_1440" || vp.name === "mobile_390") {
          const filename = `${p.fileSlug}_${vp.name}.png`
          await page.screenshot({ path: path.join(SCREENSHOT_DIR, filename), fullPage: true, animations: "disabled" })
        }
      }
      await ctx.close()
    }

    // Save full JSON report
    const summary = {
      timestamp: new Date().toISOString(),
      totalAudits: allAudits.length,
      overflowFailures: allAudits.filter((a) => a.overflow),
      unlabeledInputsFailures: allAudits.filter((a) => a.unlabeledInputs.length > 0),
      h1Failures: allAudits.filter((a) => a.h1Count !== 1),
      pageErrors,
    }

    const reportPath = path.join(
      "C:\\Users\\USER\\.gemini\\antigravity\\brain\\281b4160-2fd9-493c-b617-51f93f8bbe53\\scratch",
      "partner_responsive_audit.json",
    )
    fs.writeFileSync(reportPath, JSON.stringify(summary, null, 2))
    console.log(`\nAudit complete! Saved report to ${reportPath}`)
    console.log(
      `Summary: Total Checks=${allAudits.length}, Overflow Failures=${summary.overflowFailures.length}, Unlabeled Inputs=${summary.unlabeledInputsFailures.length}, H1 Failures=${summary.h1Failures.length}, Page Errors=${pageErrors.length}`,
    )
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error("Test execution failed:", err)
  process.exit(1)
})
