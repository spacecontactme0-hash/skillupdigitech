import { NextResponse } from "next/server"
import { eq, and } from "drizzle-orm"
import { authService } from "@/lib/auth"
import { getTokenFromRequest } from "@/lib/jwt"
import { admissionsDb } from "@/lib/admissions-db"
import { paystackService } from "@/lib/paystack"
import { getDrizzleDb } from "@/db/client"
import * as schema from "@/db/schema"
import { resolveAppUrl } from "@/lib/email/client"

export async function POST(request: Request) {
  try {
    const token = getTokenFromRequest(request)
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await authService.getCurrentUser(token)
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { applicationId } = body

    const db = getDrizzleDb()

    // 1. Fetch application
    let application = null
    if (applicationId) {
      application = await admissionsDb.getStudentApplicationById(applicationId)
    } else {
      application = await admissionsDb.getLatestApplicationForStudent(user.id)
    }

    if (!application || application.studentId !== user.id) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 })
    }

    // 2. Fetch scholarship application
    const scholarship = await admissionsDb.getScholarshipByApplicationId(application.id)
    if (!scholarship) {
      return NextResponse.json(
        { error: "No scholarship application found for this record." },
        { status: 404 }
      )
    }

    if (scholarship.status !== "approved" && application.status !== "scholarship_approved") {
      return NextResponse.json(
        { error: `Scholarship is not in approved status (current status: ${scholarship.status}).` },
        { status: 400 }
      )
    }

    if (scholarship.status === "fee_paid" || application.status === "admitted") {
      return NextResponse.json(
        { error: "Scholarship fee has already been paid for this application." },
        { status: 400 }
      )
    }

    // 3. Strict ₦20,500 commitment fee
    const feeAmountNgn = 20500
    const appUrl = resolveAppUrl()
    const callbackUrl = `${appUrl}/admissions/scholarship-fee/verify?applicationId=${application.id}`

    // 4. Initialize Paystack transaction
    const paystackTx = await paystackService.initializePayment({
      email: user.email,
      amount: feeAmountNgn,
      currency: "NGN",
      callbackUrl,
      metadata: {
        paymentType: "scholarship_fee",
        applicationId: application.id,
        scholarshipId: scholarship.id,
        studentId: user.id,
        studentName: user.name,
        feeAmountNgn,
      },
    })

    // Store pending payment reference in application metadata
    await admissionsDb.updateStudentApplication(application.id, {
      metadata: {
        ...(application.metadata as Record<string, any>),
        scholarshipFeeReference: paystackTx.reference,
        scholarshipFeeInitializedAt: new Date().toISOString(),
      },
    })

    return NextResponse.json({
      success: true,
      authorizationUrl: paystackTx.authorizationUrl,
      reference: paystackTx.reference,
      amount: feeAmountNgn,
    })
  } catch (error: any) {
    console.error("Scholarship fee initialization error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to initialize scholarship fee payment" },
      { status: 500 }
    )
  }
}
