import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/session-token"
import { getDB } from "@/lib/db"
import { programmesDb } from "@/lib/programmes-db"
import { admissionsDb } from "@/lib/admissions-db"
import { paystackService } from "@/lib/paystack"
import { resolveAppUrl } from "@/lib/email/client"
import { sendApplicationAcknowledgedEmail } from "@/lib/email/admissions-notifications"

export async function POST(request: NextRequest) {
  try {
    // 1. Session authentication check
    const token = request.cookies.get("token")?.value
    if (!token) {
      return NextResponse.json(
        { error: "Please sign in or create an account to submit an application.", code: "AUTH_REQUIRED" },
        { status: 401 },
      )
    }

    const session = verifyToken(token)
    if (!session || !session.userId) {
      return NextResponse.json(
        { error: "Invalid or expired session. Please sign in again.", code: "AUTH_REQUIRED" },
        { status: 401 },
      )
    }

    const db = getDB()
    const student = await db.findUserById(session.userId)
    if (!student) {
      return NextResponse.json({ error: "User account not found." }, { status: 404 })
    }

    const body = await request.json()
    const {
      programmeCode,
      pathwayId,
      courseId,
      deliveryMode,
      paymentOption,
      reason,
      whySkillup,
      financialCircumstances,
      supportingInfo,
    } = body

    if (!programmeCode || !["CAREER_READINESS", "SKILL_ACQUISITION"].includes(programmeCode)) {
      return NextResponse.json({ error: "Invalid programme category selected." }, { status: 400 })
    }

    if (!deliveryMode || !["online", "hybrid"].includes(deliveryMode)) {
      return NextResponse.json({ error: "Invalid delivery mode selected." }, { status: 400 })
    }

    if (!paymentOption || !["full_payment", "instalment", "scholarship"].includes(paymentOption)) {
      return NextResponse.json({ error: "Invalid payment option selected." }, { status: 400 })
    }

    // 2. Resolve Academic Programme
    const programme = await programmesDb.getProgrammeByCode(programmeCode)
    if (!programme) {
      return NextResponse.json({ error: "Selected programme not found in catalogue." }, { status: 404 })
    }

    let resolvedReferencePrice = 0
    let resolvedFullPrice = 0
    let resolvedInstalmentTotal = 0
    let resolvedDepositAmount = 0
    let selectedTitle = ""
    let allowedDeliveryModes: string[] = ["online"]
    let selectedPathwayId: string | null = null
    let selectedCourseId: string | null = null

    // 3. Resolve Pathway or Course Details & Enforce Server Delivery Eligibility
    if (programmeCode === "CAREER_READINESS") {
      if (!pathwayId) {
        return NextResponse.json({ error: "Please select a Career Readiness pathway." }, { status: 400 })
      }
      const pathways = await programmesDb.getPathways(programme.id)
      const pathway = pathways.find((p) => p.id === pathwayId)
      if (!pathway) {
        return NextResponse.json({ error: "Selected career pathway was not found." }, { status: 404 })
      }

      selectedPathwayId = pathway.id
      selectedTitle = pathway.name

      const pricing = await admissionsDb.getPathwayPricing(pathway.id)
      resolvedReferencePrice = pricing?.standardPriceNgn ?? 220000
      resolvedFullPrice = pricing?.fullPaymentPriceNgn ?? 150000
      resolvedInstalmentTotal = pricing?.instalmentTotalNgn ?? 160000
      const depositPct = pricing?.depositPercentage ?? 50
      resolvedDepositAmount = Math.round(resolvedInstalmentTotal * (depositPct / 100))
      allowedDeliveryModes = pricing?.allowedDeliveryModes ?? ["online", "hybrid"]
    } else {
      if (!courseId) {
        return NextResponse.json({ error: "Please select an individual skill course." }, { status: 400 })
      }
      const course = await db.getCourseById(courseId)
      if (!course) {
        return NextResponse.json({ error: "Selected course was not found." }, { status: 404 })
      }

      selectedCourseId = course.id
      selectedTitle = course.title

      const pricing = await admissionsDb.getCoursePricing(course.id)
      resolvedReferencePrice = pricing?.standardPriceNgn ?? (course.isFoundationCourse ? 0 : 80000)
      resolvedFullPrice = pricing?.fullPaymentPriceNgn ?? (course.isFoundationCourse ? 0 : 50000)
      resolvedInstalmentTotal = pricing?.instalmentTotalNgn ?? (course.isFoundationCourse ? 0 : 60000)
      const depositPct = pricing?.depositPercentage ?? 50
      resolvedDepositAmount = Math.round(resolvedInstalmentTotal * (depositPct / 100))
      allowedDeliveryModes = pricing?.allowedDeliveryModes ?? ["online"]
    }

    // MANDATORY BUSINESS RULE: Server Delivery Validation
    if (!allowedDeliveryModes.includes(deliveryMode)) {
      return NextResponse.json(
        {
          error: `The selected course/pathway does not support ${deliveryMode} learning. Supported modes: ${allowedDeliveryModes.join(", ")}.`,
        },
        { status: 400 },
      )
    }

    // 4. Handle Scholarship Flow
    if (paymentOption === "scholarship") {
      if (!reason || reason.trim().length < 10) {
        return NextResponse.json(
          { error: "Please describe your reason for requesting a scholarship (min 10 characters)." },
          { status: 400 },
        )
      }
      if (!whySkillup || whySkillup.trim().length < 10) {
        return NextResponse.json(
          { error: "Please explain why SkillUp should award this scholarship (min 10 characters)." },
          { status: 400 },
        )
      }
      if (!financialCircumstances || financialCircumstances.trim().length < 10) {
        return NextResponse.json(
          { error: "Please outline your financial or personal circumstances (min 10 characters)." },
          { status: 400 },
        )
      }

      // Create student application record
      const application = await admissionsDb.createStudentApplication({
        studentId: student.id,
        programmeId: programme.id,
        pathwayId: selectedPathwayId,
        courseId: selectedCourseId,
        deliveryMode,
        paymentOption: "scholarship",
        referencePriceNgn: resolvedReferencePrice,
        payableAmountNgn: 0,
        depositAmountNgn: 0,
        outstandingBalanceNgn: 0,
        metadata: {
          title: selectedTitle,
          applicantName: student.name,
          applicantEmail: student.email,
        },
      })

      // Create scholarship application record
      const scholarship = await admissionsDb.createScholarshipApplication({
        applicationId: application.id,
        studentId: student.id,
        programmeId: programme.id,
        pathwayId: selectedPathwayId,
        courseId: selectedCourseId,
        deliveryMode,
        reason: reason.trim(),
        whySkillup: whySkillup.trim(),
        financialCircumstances: financialCircumstances.trim(),
        supportingInfo: supportingInfo?.trim() || null,
      })

      // Send Brevo application acknowledgement email
      sendApplicationAcknowledgedEmail({
        to: student.email,
        applicantName: student.name,
        applicationReference: application.applicationReference,
        programmeCategory: programme.name,
        selectedTitle,
        deliveryMode,
        paymentOption: "Scholarship Review",
        amountPaidNgn: 0,
        outstandingBalanceNgn: 0,
        currentStatus: "Pending Administrative Review",
        expectedNextSteps: "Our scholarship committee will evaluate your application. If approved, you will receive an approval notification to pay the ₦20,500 scholarship application fee.",
      }).catch((err) => console.error("Non-blocking scholarship email error:", err))

      return NextResponse.json({
        success: true,
        applicationId: application.id,
        applicationReference: application.applicationReference,
        status: "scholarship_pending",
        message: "Your scholarship application has been received and queued for administrative review.",
      })
    }

    // 5. Handle Full Payment & Instalment Flows
    const isFullPayment = paymentOption === "full_payment"
    const payableAmount = isFullPayment ? resolvedFullPrice : resolvedInstalmentTotal
    const initialAmountToPay = isFullPayment ? resolvedFullPrice : resolvedDepositAmount
    const outstandingRemainder = isFullPayment ? 0 : resolvedInstalmentTotal - resolvedDepositAmount

    // Create student application record
    const application = await admissionsDb.createStudentApplication({
      studentId: student.id,
      programmeId: programme.id,
      pathwayId: selectedPathwayId,
      courseId: selectedCourseId,
      deliveryMode,
      paymentOption,
      referencePriceNgn: resolvedReferencePrice,
      payableAmountNgn: payableAmount,
      depositAmountNgn: resolvedDepositAmount,
      outstandingBalanceNgn: payableAmount,
      metadata: {
        title: selectedTitle,
        applicantName: student.name,
        applicantEmail: student.email,
      },
    })

    // Initialize Paystack transaction
    const appUrl = resolveAppUrl()
    const callbackUrl = `${appUrl}/admissions/verify-payment?reference=`

    const paystackInit = await paystackService.initializePayment({
      email: student.email,
      amount: initialAmountToPay,
      currency: "NGN",
      metadata: {
        type: "student_admission",
        applicationId: application.id,
        applicationReference: application.applicationReference,
        studentId: student.id,
        studentName: student.name,
        studentEmail: student.email,
        programmeId: programme.id,
        programmeCode,
        pathwayId: selectedPathwayId,
        courseId: selectedCourseId,
        deliveryMode,
        paymentOption,
        initialAmountToPay,
        outstandingRemainder,
      },
      callbackUrl,
    })

    // Also record initial payment in payments table
    await db.createPayment({
      userId: student.id,
      courseId: selectedCourseId || selectedPathwayId || "pathway",
      courseIds: selectedCourseId ? [selectedCourseId] : [],
      paymentType: "course_purchase",
      reference: paystackInit.reference,
      amount: initialAmountToPay,
      currency: "NGN",
      status: "pending",
      paymentMethod: "card",
      createdAt: new Date(),
    })

    return NextResponse.json({
      success: true,
      applicationId: application.id,
      applicationReference: application.applicationReference,
      authorizationUrl: paystackInit.authorizationUrl,
      reference: paystackInit.reference,
      amountDueNgn: initialAmountToPay,
      status: "payment_pending",
    })
  } catch (error: any) {
    console.error("Admissions apply error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to submit admission application." },
      { status: 500 },
    )
  }
}
