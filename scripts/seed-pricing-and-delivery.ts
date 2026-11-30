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

import { getDrizzleDb, closePool } from "../db/client"
import * as schema from "../db/schema"
import { eq } from "drizzle-orm"

async function seedPricing() {
  const db = getDrizzleDb()
  console.log("Seeding default course & pathway pricing configurations...")

  // 1. Career Pathways Pricing
  const pathways = await db.select().from(schema.programmePathways)
  console.log(`Found ${pathways.length} pathways`)
  for (const pw of pathways) {
    const existing = await db
      .select()
      .from(schema.coursePricingConfigs)
      .where(eq(schema.coursePricingConfigs.pathwayId, pw.id))
      .limit(1)

    if (existing.length === 0) {
      await db.insert(schema.coursePricingConfigs).values({
        pathwayId: pw.id,
        standardPriceNgn: 220000,
        fullPaymentPriceNgn: 150000,
        instalmentTotalNgn: 160000,
        depositPercentage: 50,
        balanceDueDays: 30,
        allowedDeliveryModes: ["online", "hybrid"],
        isAcceptingApplications: true,
      })
      console.log(`Seeded pricing for pathway: ${pw.name} (${pw.code})`)
    }
  }

  // 2. Individual Courses Pricing
  const courses = await db.select().from(schema.courses)
  console.log(`Found ${courses.length} courses`)
  for (const c of courses) {
    if (c.isFoundationCourse) {
      // Free foundation courses
      const existing = await db
        .select()
        .from(schema.coursePricingConfigs)
        .where(eq(schema.coursePricingConfigs.courseId, c.id))
        .limit(1)

      if (existing.length === 0) {
        await db.insert(schema.coursePricingConfigs).values({
          courseId: c.id,
          standardPriceNgn: 0,
          fullPaymentPriceNgn: 0,
          instalmentTotalNgn: 0,
          depositPercentage: 100,
          balanceDueDays: 0,
          allowedDeliveryModes: ["online"],
          isAcceptingApplications: true,
        })
        console.log(`Seeded free pricing for foundation course: ${c.title}`)
      }
      continue
    }

    const standardPrice = c.level === "Pro Courses" || c.level === "Advanced" ? 90000 : 80000
    const existing = await db
      .select()
      .from(schema.coursePricingConfigs)
      .where(eq(schema.coursePricingConfigs.courseId, c.id))
      .limit(1)

    if (existing.length === 0) {
      await db.insert(schema.coursePricingConfigs).values({
        courseId: c.id,
        standardPriceNgn: standardPrice,
        fullPaymentPriceNgn: 50000,
        instalmentTotalNgn: 60000,
        depositPercentage: 50,
        balanceDueDays: 30,
        allowedDeliveryModes: ["online"],
        isAcceptingApplications: true,
      })
      console.log(`Seeded pricing for course: ${c.title} (${c.code || c.slug})`)
    }
  }

  console.log("Pricing configurations seeded successfully.")
  await closePool()
}

seedPricing().catch(async (err) => {
  console.error("Seeding error:", err)
  await closePool()
  process.exit(1)
})
