import { NextResponse } from "next/server"
import { authService } from "@/lib/auth"
import { getTokenFromRequest } from "@/lib/jwt"
import { admissionsDb } from "@/lib/admissions-db"
import { getDrizzleDb } from "@/db/client"
import * as schema from "@/db/schema"
import { eq, and } from "drizzle-orm"

export async function GET(request: Request) {
  try {
    const token = getTokenFromRequest(request)
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await authService.getCurrentUser(token)
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status") || "all"
    const programmeId = searchParams.get("programmeId") || "all"
    const paymentOption = searchParams.get("paymentOption") || "all"

    const applications = await admissionsDb.getAllStudentApplications({
      status,
      programmeId,
      paymentOption,
    })

    return NextResponse.json({
      success: true,
      applications,
    })
  } catch (error: any) {
    console.error("GET admin applications error:", error)
    return NextResponse.json(
      { error: "Failed to fetch student applications" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const token = getTokenFromRequest(request)
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await authService.getCurrentUser(token)
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 })
    }

    const body = await request.json()
    const { applicationId, status, cohortId, adminNotes } = body

    if (!applicationId) {
      return NextResponse.json({ error: "Application ID is required" }, { status: 400 })
    }

    const application = await admissionsDb.getStudentApplicationById(applicationId)
    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 })
    }

    const updates: Partial<typeof schema.studentApplications.$inferInsert> = {}
    if (status) updates.status = status
    if (cohortId) updates.cohortId = cohortId
    if (status === "admitted" && !application.admissionConfirmedAt) {
      updates.admissionConfirmedAt = new Date()
    }

    if (adminNotes) {
      updates.metadata = {
        ...(application.metadata as Record<string, any>),
        adminNotes,
        updatedByAdminId: user.id,
        adminUpdatedAt: new Date().toISOString(),
      }
    }

    const updated = await admissionsDb.updateStudentApplication(application.id, updates)

    // If direct admission, ensure user is enrolled
    if (status === "admitted") {
      const db = getDrizzleDb()
      let programmeEnrolmentId: string | null = null

      const [existingEnrolment] = await db
        .select()
        .from(schema.programmeEnrolments)
        .where(
          and(
            eq(schema.programmeEnrolments.studentId, application.studentId),
            eq(schema.programmeEnrolments.programmeId, application.programmeId)
          )
        )
        .limit(1)

      if (existingEnrolment) {
        programmeEnrolmentId = existingEnrolment.id
        await db
          .update(schema.programmeEnrolments)
          .set({ status: "active", enrolledAt: new Date(), updatedAt: new Date() })
          .where(eq(schema.programmeEnrolments.id, existingEnrolment.id))
      } else {
        const [newEnrolment] = await db
          .insert(schema.programmeEnrolments)
          .values({
            studentId: application.studentId,
            programmeId: application.programmeId,
            pathwayId: application.pathwayId || null,
            deliveryArrangement: application.deliveryMode,
            cohortId: application.cohortId || null,
            status: "active",
            enrolledAt: new Date(),
          })
          .returning()
        programmeEnrolmentId = newEnrolment.id
      }
    }

    return NextResponse.json({
      success: true,
      message: "Application updated successfully",
      application: updated,
    })
  } catch (error: any) {
    console.error("PATCH admin applications error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to update application" },
      { status: 500 }
    )
  }
}
