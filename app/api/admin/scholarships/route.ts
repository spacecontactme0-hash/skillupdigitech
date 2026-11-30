import { NextResponse } from "next/server"
import { authService } from "@/lib/auth"
import { getTokenFromRequest } from "@/lib/jwt"
import { admissionsDb } from "@/lib/admissions-db"
import { resolveAppUrl } from "@/lib/email/client"
import {
  sendScholarshipApprovedEmail,
  sendScholarshipRejectedEmail,
} from "@/lib/email/admissions-notifications"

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

    const scholarships = await admissionsDb.getAllScholarshipApplications({ status })

    return NextResponse.json({
      success: true,
      scholarships,
    })
  } catch (error: any) {
    console.error("GET admin scholarships error:", error)
    return NextResponse.json(
      { error: "Failed to fetch scholarship applications" },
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
    const { scholarshipId, action, reviewNotes } = body

    if (!scholarshipId || (action !== "approve" && action !== "reject")) {
      return NextResponse.json(
        { error: "Scholarship ID and valid action ('approve' | 'reject') are required." },
        { status: 400 }
      )
    }

    const scholarship = await admissionsDb.getScholarshipApplicationById(scholarshipId)
    if (!scholarship) {
      return NextResponse.json({ error: "Scholarship application not found." }, { status: 404 })
    }

    const application = await admissionsDb.getStudentApplicationById(scholarship.applicationId)
    if (!application) {
      return NextResponse.json({ error: "Linked student application not found." }, { status: 404 })
    }

    const appUrl = resolveAppUrl()
    const feePaymentUrl = `${appUrl}/admissions/scholarship-fee?applicationId=${application.id}`

    if (action === "approve") {
      // 1. Update scholarship record
      await admissionsDb.updateScholarshipApplication(scholarship.id, {
        status: "approved",
        reviewedBy: user.id,
        reviewedAt: new Date(),
        internalNotes: reviewNotes || "Approved by Admissions Board",
      })

      // 2. Update student application record
      await admissionsDb.updateStudentApplication(application.id, {
        status: "scholarship_approved",
      })

      // 3. Send Brevo approval email
      try {
        const student = await admissionsDb.getLatestApplicationForStudent(application.studentId)
        // Fetch student name & email
        const { getDrizzleDb } = await import("@/db/client")
        const schema = await import("@/db/schema")
        const { eq } = await import("drizzle-orm")
        const [studentUser] = await getDrizzleDb()
          .select({ name: schema.users.name, email: schema.users.email })
          .from(schema.users)
          .where(eq(schema.users.id, application.studentId))
          .limit(1)

        let selectedTitle = "Specialized Training Track"
        if (application.pathwayId) {
          const [pw] = await getDrizzleDb()
            .select({ name: schema.programmePathways.name })
            .from(schema.programmePathways)
            .where(eq(schema.programmePathways.id, application.pathwayId))
            .limit(1)
          if (pw) selectedTitle = pw.name
        } else if (application.courseId) {
          const [c] = await getDrizzleDb()
            .select({ title: schema.courses.title })
            .from(schema.courses)
            .where(eq(schema.courses.id, application.courseId))
            .limit(1)
          if (c) selectedTitle = c.title
        }

        if (studentUser) {
          await sendScholarshipApprovedEmail({
            to: studentUser.email,
            studentName: studentUser.name,
            selectedTitle,
            applicationReference: application.applicationReference,
            applicationFeeNgn: 20500,
            feePaymentUrl,
          })
        }
      } catch (emailErr) {
        console.error("Failed to send scholarship approval email:", emailErr)
      }

      return NextResponse.json({
        success: true,
        message: "Scholarship approved and candidate notified with ₦20,500 fee payment link.",
      })
    } else {
      // Reject action
      await admissionsDb.updateScholarshipApplication(scholarship.id, {
        status: "rejected",
        reviewedBy: user.id,
        reviewedAt: new Date(),
        internalNotes: reviewNotes || "Not accepted at this time",
        rejectionReason: reviewNotes || "High applicant volume",
      })

      await admissionsDb.updateStudentApplication(application.id, {
        status: "rejected",
      })

      try {
        const { getDrizzleDb } = await import("@/db/client")
        const schema = await import("@/db/schema")
        const { eq } = await import("drizzle-orm")
        const [studentUser] = await getDrizzleDb()
          .select({ name: schema.users.name, email: schema.users.email })
          .from(schema.users)
          .where(eq(schema.users.id, application.studentId))
          .limit(1)

        if (studentUser) {
          await sendScholarshipRejectedEmail({
            to: studentUser.email,
            studentName: studentUser.name,
            selectedTitle: "SkillUp Academy Programme",
            applicationReference: application.applicationReference,
            rejectionReason: reviewNotes,
          })
        }
      } catch (emailErr) {
        console.error("Failed to send scholarship rejection email:", emailErr)
      }

      return NextResponse.json({
        success: true,
        message: "Scholarship application marked as rejected and applicant notified.",
      })
    }
  } catch (error: any) {
    console.error("PATCH admin scholarship error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to update scholarship decision" },
      { status: 500 }
    )
  }
}
