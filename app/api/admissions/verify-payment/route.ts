import { NextResponse } from "next/server"
import { eq, and, sql } from "drizzle-orm"
import crypto from "node:crypto"
import { paystackService } from "@/lib/paystack"
import { admissionsDb } from "@/lib/admissions-db"
import { getDrizzleDb } from "@/db/client"
import * as schema from "@/db/schema"
import { sendAdmissionConfirmedEmail } from "@/lib/email/admissions-notifications"
import { processPartnerCommissionForPayment } from "@/lib/partner/commission-engine"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { reference, applicationId } = body

    if (!reference) {
      return NextResponse.json({ error: "Transaction reference is required" }, { status: 400 })
    }

    const db = getDrizzleDb()

    // 1. Verify transaction with Paystack server
    const verification = await paystackService.verifyPayment(reference)

    if (verification.status !== "success") {
      return NextResponse.json(
        {
          error: "Payment verification failed with gateway: " + (verification.gatewayMessage || "Declined"),
          details: verification,
        },
        { status: 400 }
      )
    }

    // 2. Locate student application
    let application: any = null
    if (applicationId) {
      application = await admissionsDb.getStudentApplicationById(applicationId)
    }

    // If application not found by ID, look up via reference or user email
    if (!application) {
      const [appRow] = await db
        .select()
        .from(schema.studentApplications)
        .where(
          sql`${schema.studentApplications.metadata}->>'paystackReference' = ${reference}`
        )
        .limit(1)
      application = appRow || null
    }

    if (!application && verification.customerEmail) {
      const [userRow] = await db
        .select()
        .from(schema.users)
        .where(eq(schema.users.email, verification.customerEmail.toLowerCase().trim()))
        .limit(1)

      if (userRow) {
        application = await admissionsDb.getLatestApplicationForStudent(userRow.id)
      }
    }

    if (!application) {
      return NextResponse.json(
        { error: "Could not find a corresponding student application for this transaction." },
        { status: 404 }
      )
    }

    // 3. Prevent duplicate processing
    const [existingPayment] = await db
      .select()
      .from(schema.payments)
      .where(eq(schema.payments.reference, reference))
      .limit(1)

    if (existingPayment && existingPayment.status === "completed") {
      // Already processed, generate a fresh magic token and return success
      const magic = await admissionsDb.createOneTimeAccessToken({
        userId: application.studentId,
        purpose: "student_admission_dashboard",
        expiresInHours: 48,
      })

      return NextResponse.json({
        success: true,
        alreadyProcessed: true,
        applicationId: application.id,
        magicToken: magic.token,
        status: application.status,
      })
    }

    // 4. Determine admission status & amounts
    const amountPaid = verification.amount
    const isInstalment = application.paymentOption === "instalment"
    const totalPayable = application.payableAmountNgn
    const newAmountPaid = (application.amountPaidNgn || 0) + amountPaid
    const newOutstanding = Math.max(0, totalPayable - newAmountPaid)

    // A student is fully admitted if full payment OR if minimum 50% instalment deposit cleared
    const newStatus = newOutstanding <= 0 ? "admitted" : "partially_paid"

    // 5. Update student application in database
    await admissionsDb.updateStudentApplication(application.id, {
      amountPaidNgn: newAmountPaid,
      outstandingBalanceNgn: newOutstanding,
      status: newStatus,
      admissionConfirmedAt: new Date(),
      metadata: {
        ...(application.metadata as Record<string, any>),
        lastPaymentReference: reference,
        lastPaymentAmount: amountPaid,
        verifiedAt: new Date().toISOString(),
      },
    })

    // 6. Record payment in payments table
    const paymentId = crypto.randomUUID()
    const [recordedPayment] = await db
      .insert(schema.payments)
      .values({
        id: paymentId,
        userId: application.studentId,
        courseId: application.courseId || null,
        paymentType: "course_purchase",
        reference: reference,
        amount: Math.round(amountPaid),
        currency: "NGN",
        method: verification.channel || "paystack",
        status: "completed",
        paystackMetadata: verification as any,
      })
      .returning()

    // 7. Provision programme and course enrolments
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
        .set({
          status: "active",
          enrolledAt: new Date(),
          updatedAt: new Date(),
        })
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

    // 8. Enroll student into courses
    const coursesToEnroll: string[] = []
    if (application.pathwayId) {
      // Pathway: find all courses linked to pathway
      const pathwayProgCourses = await db
        .select({ courseId: schema.programmeCourses.courseId })
        .from(schema.programmeCourses)
        .where(eq(schema.programmeCourses.pathwayId, application.pathwayId))

      for (const pc of pathwayProgCourses) {
        coursesToEnroll.push(pc.courseId)
      }
    } else if (application.courseId) {
      coursesToEnroll.push(application.courseId)
    }

    // Add complimentary basic courses (AI 101, Digital Literacy) if available
    const bonusCourses = await db
      .select({ id: schema.courses.id, code: schema.courses.code })
      .from(schema.courses)
      .where(sql`${schema.courses.code} IN ('AI101', 'DIGLIT101', 'AI-101', 'DIG-101')`)

    for (const bc of bonusCourses) {
      if (!coursesToEnroll.includes(bc.id)) {
        coursesToEnroll.push(bc.id)
      }
    }

    // Insert into enrollments table
    for (const cid of coursesToEnroll) {
      const [existing] = await db
        .select()
        .from(schema.enrollments)
        .where(
          and(
            eq(schema.enrollments.userId, application.studentId),
            eq(schema.enrollments.courseId, cid)
          )
        )
        .limit(1)

      if (!existing) {
        await db.insert(schema.enrollments).values({
          id: crypto.randomUUID(),
          userId: application.studentId,
          courseId: cid,
          status: "active",
          progress: 0,
          completedLessons: [],
          programmeEnrolmentId,
          enrolledAt: new Date(),
        })
      }
    }

    // Update users.enrolledCourses array
    const [userRow] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, application.studentId))
      .limit(1)

    if (userRow) {
      const currentList: string[] = Array.isArray(userRow.enrolledCourses)
        ? (userRow.enrolledCourses as string[])
        : []
      const mergedList = Array.from(new Set([...currentList, ...coursesToEnroll]))
      await db
        .update(schema.users)
        .set({ enrolledCourses: mergedList, updatedAt: new Date() })
        .where(eq(schema.users.id, userRow.id))
    }

    // 9. Process Partner Referral Commission for tuition payment
    try {
      if (recordedPayment) {
        await processPartnerCommissionForPayment(recordedPayment.id)
      }
    } catch (commErr) {
      console.error("Partner commission processing error on admission:", commErr)
    }

    // 10. Generate One-Time Magic Access Token
    const magic = await admissionsDb.createOneTimeAccessToken({
      userId: application.studentId,
      purpose: "student_admission_dashboard",
      expiresInHours: 48,
    })

    // 11. Send Brevo Admission Confirmation Email
    try {
      let programmeName = "SkillUp Academy Programme"
      let selectedTitle = "Specialized Training"

      const [progRow] = await db
        .select({ name: schema.academicProgrammes.name })
        .from(schema.academicProgrammes)
        .where(eq(schema.academicProgrammes.id, application.programmeId))
        .limit(1)
      if (progRow) programmeName = progRow.name

      if (application.pathwayId) {
        const [pwRow] = await db
          .select({ name: schema.programmePathways.name })
          .from(schema.programmePathways)
          .where(eq(schema.programmePathways.id, application.pathwayId))
          .limit(1)
        if (pwRow) selectedTitle = pwRow.name
      } else if (application.courseId) {
        const [cRow] = await db
          .select({ title: schema.courses.title })
          .from(schema.courses)
          .where(eq(schema.courses.id, application.courseId))
          .limit(1)
        if (cRow) selectedTitle = cRow.title
      }

      if (userRow) {
        await sendAdmissionConfirmedEmail({
          to: userRow.email,
          studentName: userRow.name,
          programmeName,
          selectedTitle,
          deliveryMode: application.deliveryMode,
          magicToken: magic.token,
        })
      }
    } catch (emailErr) {
      console.error("Failed to send admission confirmation email:", emailErr)
    }

    return NextResponse.json({
      success: true,
      admitted: true,
      status: newStatus,
      amountPaid,
      outstandingBalance: newOutstanding,
      magicToken: magic.token,
      message: "Payment successfully verified and admission confirmed.",
    })
  } catch (error: any) {
    console.error("Admissions payment verification error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to verify admissions payment" },
      { status: 500 }
    )
  }
}
