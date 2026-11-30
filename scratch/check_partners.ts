import fs from "node:fs"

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
  payments,
  partnerReferralLinks,
  partnerPayoutAccounts,
  partnerCommissionLedger,
  partnerPayoutRequests,
  partnerProfiles,
} from "../db/schema"
import { eq } from "drizzle-orm"
import { encryptBankAccountNumber } from "../lib/partner/crypto"

async function run() {
  const db = getDrizzleDb()
  const [profile] = await db.select().from(partnerProfiles).limit(1)
  if (!profile) {
    console.log("No profile")
    process.exit(1)
  }

  // Links
  let links = await db.select().from(partnerReferralLinks).where(eq(partnerReferralLinks.partnerId, profile.id))
  if (links.length === 0) {
    await db.insert(partnerReferralLinks).values([
      {
        partnerId: profile.id,
        referralCode: profile.partnerCode,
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
    links = await db.select().from(partnerReferralLinks).where(eq(partnerReferralLinks.partnerId, profile.id))
  }
  console.log("Links count:", links.length)

  // Payout Account
  let accounts = await db.select().from(partnerPayoutAccounts).where(eq(partnerPayoutAccounts.partnerId, profile.id))
  if (accounts.length === 0) {
    const enc = encryptBankAccountNumber("0123456789")
    await db.insert(partnerPayoutAccounts).values({
      partnerId: profile.id,
      bankName: "Access Bank",
      bankCode: "044",
      accountName: "Chukwudi Eze",
      accountNumberEncrypted: enc,
      accountNumberLast4: "6789",
      isPrimary: true,
      verificationStatus: "verified",
      verifiedAt: new Date(),
    })
    accounts = await db.select().from(partnerPayoutAccounts).where(eq(partnerPayoutAccounts.partnerId, profile.id))
  }
  console.log("Accounts count:", accounts.length)

  // Commission Ledger
  const now = new Date()
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
  const [student] = await db.select().from(users).where(eq(users.role, "student")).limit(1)
  const studentUserId = student?.id || profile.userId

  let ledger = await db.select().from(partnerCommissionLedger).where(eq(partnerCommissionLedger.partnerId, profile.id))
  if (ledger.length === 0) {
    const ref1 = "PSK_REF_" + crypto.randomUUID().slice(0, 8)
    const ref2 = "PSK_REF_" + crypto.randomUUID().slice(0, 8)
    const ref3 = "PSK_REF_" + crypto.randomUUID().slice(0, 8)

    const [p1] = await db
      .insert(payments)
      .values({
        id: crypto.randomUUID(),
        reference: ref1,
        userId: studentUserId,
        amount: 150000,
        currency: "NGN",
        status: "completed",
      })
      .returning()

    const [p2] = await db
      .insert(payments)
      .values({
        id: crypto.randomUUID(),
        reference: ref2,
        userId: studentUserId,
        amount: 50000,
        currency: "NGN",
        status: "completed",
      })
      .returning()

    const [p3] = await db
      .insert(payments)
      .values({
        id: crypto.randomUUID(),
        reference: ref3,
        userId: studentUserId,
        amount: 150000,
        currency: "NGN",
        status: "completed",
      })
      .returning()

    await db.insert(partnerCommissionLedger).values([
      {
        partnerId: profile.id,
        studentUserId,
        paymentId: p1.id,
        paymentReference: p1.reference,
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
        studentUserId,
        paymentId: p2.id,
        paymentReference: p2.reference,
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
        studentUserId,
        paymentId: p3.id,
        paymentReference: p3.reference,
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
    ledger = await db.select().from(partnerCommissionLedger).where(eq(partnerCommissionLedger.partnerId, profile.id))
  }
  console.log("Ledger count:", ledger.length)

  // Payout requests
  let payouts = await db.select().from(partnerPayoutRequests).where(eq(partnerPayoutRequests.partnerId, profile.id))
  if (payouts.length === 0 && accounts[0]) {
    await db.insert(partnerPayoutRequests).values({
      partnerId: profile.id,
      payoutAccountId: accounts[0].id,
      requestedAmount: "10000.00",
      feeDeducted: "50.00",
      taxWithheld: "0.00",
      netPayableAmount: "9950.00",
      currency: "NGN",
      status: "approved",
      partnerNote: "Monthly withdrawal request",
      reviewedAt: now,
    })
    payouts = await db.select().from(partnerPayoutRequests).where(eq(partnerPayoutRequests.partnerId, profile.id))
  }
  console.log("Payouts count:", payouts.length)

  process.exit(0)
}

run().catch((err) => {
  console.error("Run error:", err)
  process.exit(1)
})
