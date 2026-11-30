import fs from "node:fs"
import crypto from "node:crypto"
import bcrypt from "bcryptjs"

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

import { getDrizzleDb } from "../db/client"
import {
  users,
  partnerProfiles,
  partnerApplications,
  partnerReferralLinks,
  partnerPayoutAccounts,
  partnerCommissionLedger,
  partnerPayoutRequests,
  partnerMarketingResources,
} from "../db/schema"
import { eq } from "drizzle-orm"
import { DEFAULT_PARTNER_ONBOARDING_STEPS } from "../lib/partner/constants"
import { ensurePartnerFoundationSeeded } from "../lib/partner/seed"
import { completePartnerOnboardingStep } from "../lib/partner/dashboard"
import { encryptBankAccountNumber } from "../lib/partner/crypto"

async function seed() {
  await ensurePartnerFoundationSeeded()
  const db = getDrizzleDb()
  const email = "partner@skillupdigitech.com"
  const now = new Date()

  // 1. Check or create partner user
  let [user] = await db.select().from(users).where(eq(users.email, email)).limit(1)
  if (!user) {
    const passwordHash = await bcrypt.hash("Password123!", 10)
    const [created] = await db
      .insert(users)
      .values({
        id: crypto.randomUUID(),
        email,
        name: "Chukwudi Eze (Enugu Partner)",
        password: passwordHash,
        role: "partner",
        status: "active",
        emailVerified: true,
        enrolledCourses: [],
        createdAt: now,
        updatedAt: now,
      })
      .returning()
    user = created
    console.log("Created partner user:", user.id)
  } else {
    console.log("Partner user exists:", user.id)
  }

  // 2. Check or create application
  let [app] = await db.select().from(partnerApplications).where(eq(partnerApplications.email, email)).limit(1)
  if (!app) {
    const [createdApp] = await db
      .insert(partnerApplications)
      .values({
        applicantUserId: user.id,
        applicantName: "Chukwudi Eze",
        email,
        phone: "+2348031234567",
        entityType: "individual",
        organisationName: "Enugu Tech Network",
        partnerCategory: "creator_influencer",
        requestedModels: ["referral", "venue"],
        city: "Enugu",
        state: "Enugu",
        audienceDescription: "Young professionals, university graduates, and secondary school leavers in Enugu.",
        marketingChannels: ["WhatsApp Groups", "Twitter/X", "Tech Meetups"],
        reason: "Passionate about bridging digital skills gap in Eastern Nigeria.",
        experience: "3 years organising community tech bootcamps in Enugu.",
        termsAccepted: true,
        termsVersion: "v1.0",
        termsAcceptedAt: now,
        status: "approved",
      })
      .returning()
    app = createdApp
    console.log("Created partner application:", app.id)
  }

  // 3. Check or create partner profile
  let [profile] = await db.select().from(partnerProfiles).where(eq(partnerProfiles.userId, user.id)).limit(1)
  if (!profile) {
    const [createdProfile] = await db
      .insert(partnerProfiles)
      .values({
        userId: user.id,
        applicationId: app.id,
        partnerCode: "SKP-ENUGU1",
        entityType: "individual",
        organisationName: "Enugu Tech Network",
        approvedModels: ["referral", "venue"],
        partnerCategory: "creator_influencer",
        phone: "+2348031234567",
        city: "Enugu",
        state: "Enugu",
        status: "active",
        kycStatus: "verified",
        onboardingCompletedAt: now,
        agreementAcceptedAt: now,
        agreementExpiresAt: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000),
      })
      .returning()
    profile = createdProfile
    console.log("Created partner profile:", profile.id, profile.partnerCode)
  }

  // 4. Complete all onboarding steps
  for (const step of DEFAULT_PARTNER_ONBOARDING_STEPS) {
    try {
      await completePartnerOnboardingStep({ userId: user.id, stepKey: step.stepKey })
    } catch (e: any) {
      console.log(`Step ${step.stepKey} progress:`, e.message)
    }
  }
  console.log("Onboarding steps verified and marked completed.")

  // 5. Encrypted Payout Account
  const existingAccounts = await db
    .select()
    .from(partnerPayoutAccounts)
    .where(eq(partnerPayoutAccounts.partnerId, profile.id))
  if (existingAccounts.length === 0) {
    const enc = encryptBankAccountNumber("0123456789")
    await db.insert(partnerPayoutAccounts).values({
      partnerId: profile.id,
      bankName: "Access Bank",
      bankCode: "044",
      accountName: "Chukwudi Eze",
      encryptedAccountNumber: enc.ciphertext,
      accountNumberIv: enc.iv,
      accountNumberTag: enc.authTag,
      accountNumberLast4: "6789",
      currency: "NGN",
      verificationStatus: "verified",
      verifiedAt: now,
      isDefault: true,
    })
    console.log("Created verified payout account")
  }

  // 6. Referral Links
  const existingLinks = await db
    .select()
    .from(partnerReferralLinks)
    .where(eq(partnerReferralLinks.partnerId, profile.id))
  if (existingLinks.length === 0) {
    await db.insert(partnerReferralLinks).values([
      {
        partnerId: profile.id,
        referralCode: "SKP-ENUGU1",
        campaignName: "Default Direct Referral",
        targetPath: "/register",
        isDefault: true,
        isActive: true,
        clickCount: 142,
      },
      {
        partnerId: profile.id,
        referralCode: "SKP-CAMPUS26",
        campaignName: "Enugu Campus Q1 Promo",
        targetPath: "/register",
        queryParams: { utm_campaign: "enugu-campus-q1" },
        isDefault: false,
        isActive: true,
        clickCount: 88,
      },
    ])
    console.log("Created referral links")
  }

  // 7. Commission Ledger
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
  const existingLedger = await db
    .select()
    .from(partnerCommissionLedger)
    .where(eq(partnerCommissionLedger.partnerId, profile.id))

  if (existingLedger.length === 0) {
    await db.insert(partnerCommissionLedger).values([
      {
        partnerId: profile.id,
        paymentReference: "PSK_REF_2026_01",
        calculationMonth: currentMonth,
        bracketPosition: 1,
        countsTowardMonthlyVolume: true,
        originalTuitionAmount: "150000.00",
        approvedDiscountAmount: "0.00",
        eligiblePaymentAmount: "150000.00",
        commissionRatePct: "10.00",
        commissionAmount: "15000.00",
        currency: "NGN",
        status: "available",
        entryCategory: "referral_commission",
        entryType: "earn",
        eligibleAt: now,
        calculatedAt: now,
      },
      {
        partnerId: profile.id,
        paymentReference: "PSK_REF_2026_02",
        calculationMonth: currentMonth,
        bracketPosition: 2,
        countsTowardMonthlyVolume: true,
        originalTuitionAmount: "50000.00",
        approvedDiscountAmount: "0.00",
        eligiblePaymentAmount: "50000.00",
        commissionRatePct: "10.00",
        commissionAmount: "5000.00",
        currency: "NGN",
        status: "available",
        entryCategory: "referral_commission",
        entryType: "earn",
        eligibleAt: now,
        calculatedAt: now,
      },
      {
        partnerId: profile.id,
        paymentReference: "PSK_REF_2026_03",
        calculationMonth: currentMonth,
        bracketPosition: 3,
        countsTowardMonthlyVolume: true,
        originalTuitionAmount: "150000.00",
        approvedDiscountAmount: "0.00",
        eligiblePaymentAmount: "150000.00",
        commissionRatePct: "10.00",
        commissionAmount: "15000.00",
        currency: "NGN",
        status: "pending",
        entryCategory: "referral_commission",
        entryType: "earn",
        eligibleAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
        calculatedAt: now,
      },
    ])
    console.log("Created commission ledger records")
  }

  // 8. Payout request
  const [acct] = await db
    .select()
    .from(partnerPayoutAccounts)
    .where(eq(partnerPayoutAccounts.partnerId, profile.id))
    .limit(1)

  const existingPayouts = await db
    .select()
    .from(partnerPayoutRequests)
    .where(eq(partnerPayoutRequests.partnerId, profile.id))
  if (existingPayouts.length === 0 && acct) {
    await db.insert(partnerPayoutRequests).values({
      partnerId: profile.id,
      payoutAccountId: acct.id,
      requestedAmountNgn: "10000.00",
      transferFeeNgn: "50.00",
      withholdingTaxNgn: "0.00",
      netPayoutNgn: "9950.00",
      status: "scheduled",
      partnerNote: "Monthly withdrawal request",
      reviewedAt: now,
      scheduledFor: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
    })
    console.log("Created scheduled payout request")
  }

  // 9. Marketing Resources
  const existingResources = await db.select().from(partnerMarketingResources)
  if (existingResources.length === 0) {
    await db.insert(partnerMarketingResources).values([
      {
        title: "Official SkillUp Enugu 2026 Prospectus",
        category: "brochure",
        description: "Full-colour course curriculum and career outcomes brochure for prospective learners.",
        fileUrl: "/brand/skillup-lockup-dark.svg",
        isActive: true,
        displayOrder: 1,
      },
      {
        title: "Social Media Promo Banner Pack (Instagram / WhatsApp)",
        category: "creative_banner",
        description: "Standard 1080x1080 and 1080x1920 graphics showcasing Enugu Tech labs.",
        fileUrl: "/brand/skillup-lockup-light.svg",
        isActive: true,
        displayOrder: 2,
      },
    ])
    console.log("Created marketing resources")
  }

  console.log("Seed finished successfully!")
  process.exit(0)
}

seed().catch((err) => {
  console.error("Seed error:", err)
  process.exit(1)
})
