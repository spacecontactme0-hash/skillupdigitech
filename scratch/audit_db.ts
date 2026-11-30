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

import { getDB } from "../lib/db"
import { programmesDb } from "../lib/programmes-db"
import { getDrizzleDb } from "../db/client"
import * as schema from "../db/schema"

async function audit() {
  const db = getDB()
  const dDb = getDrizzleDb()

  console.log("=== USERS ===")
  const users = await db.getAllUsers()
  console.log("Total users:", users.length)
  const roleCounts: Record<string, number> = {}
  users.forEach((u) => {
    roleCounts[u.role] = (roleCounts[u.role] || 0) + 1
  })
  console.log("Roles breakdown:", roleCounts)

  console.log("\n=== COURSES ===")
  const courses = await db.getAllCourses()
  console.log("Total courses:", courses.length)
  courses.forEach((c) => {
    console.log(`- [${c.code || "NO_CODE"}] ${c.title} (slug: ${c.slug}, NGN: ${c.price?.NGN}, category: ${c.category}, foundation: ${c.isFoundationCourse})`)
  })

  console.log("\n=== ACADEMIC PROGRAMMES ===")
  const programmes = await programmesDb.getProgrammes()
  console.log("Total programmes:", programmes.length)
  for (const p of programmes) {
    console.log(`\nProgramme: ${p.name} (${p.code})`)
    console.log(`  Type: ${p.type}`)
    console.log(`  Allowed delivery modes:`, p.allowedDeliveryModes)
    const pathways = await programmesDb.getPathways(p.id)
    console.log(`  Pathways count: ${pathways.length}`)
    for (const pw of pathways) {
      console.log(`    - Pathway: ${pw.name} (${pw.code})`)
      const progCourses = await programmesDb.getProgrammeCourses(p.id, pw.id)
      console.log(`      Courses count: ${progCourses.length}`)
      progCourses.forEach((pc) => {
        console.log(`        * [${pc.courseRole}] ${pc.course.title} (order: ${pc.displayOrder}, mandatory: ${pc.isMandatory})`)
      })
    }
    const directCourses = await programmesDb.getProgrammeCourses(p.id)
    const nonPathway = directCourses.filter((dc) => !dc.pathwayId)
    if (nonPathway.length > 0) {
      console.log(`  Direct programme courses (${nonPathway.length}):`)
      nonPathway.forEach((pc) => {
        console.log(`    * [${pc.courseRole}] ${pc.course.title}`)
      })
    }
  }

  console.log("\n=== COHORTS ===")
  const cohorts = await programmesDb.getCohorts()
  console.log("Total cohorts:", cohorts.length)
  cohorts.forEach((ch) => {
    console.log(`- [${ch.code}] ${ch.name} (${ch.deliveryArrangement}, max: ${ch.maxCapacity}, status: ${ch.status})`)
  })

  console.log("\n=== ENROLLMENTS & PROGRAMME ENROLMENTS ===")
  const pEnrols = await dDb.select().from(schema.programmeEnrolments)
  console.log("Total programme enrolments:", pEnrols.length)
  const classicEnrols = await dDb.select().from(schema.enrollments)
  console.log("Total classic course enrolments:", classicEnrols.length)

  console.log("\n=== PAYMENTS ===")
  const payments = await db.getAllPayments()
  console.log("Total payments:", payments.length)
  const payStatusCounts: Record<string, number> = {}
  payments.forEach((p) => {
    payStatusCounts[p.status] = (payStatusCounts[p.status] || 0) + 1
  })
  console.log("Payment status breakdown:", payStatusCounts)

  process.exit(0)
}

audit().catch((err) => {
  console.error("Audit error:", err)
  process.exit(1)
})
