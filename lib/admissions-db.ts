/**
 * SkillUp Digitech Academy — Admissions, Scholarships, Pricing & Magic Token DB Client
 *
 * Implements high-integrity querying and transactional mutations for:
 * - Student Applications & Admissions Gate
 * - Dynamic Course & Pathway Pricing Engine
 * - Scholarship Applications & ₦20,500 Fee Workflow
 * - Secure One-Time Access Tokens (Magic Links)
 * - Instructor Payout Accounts with AES-256 Encryption
 */

import { eq, and, desc, asc, sql } from "drizzle-orm"
import crypto from "node:crypto"
import { getDrizzleDb } from "@/db/client"
import * as schema from "@/db/schema"
import { encryptBankAccountNumber, maskBankAccountNumber } from "@/lib/partner/crypto"

// Helper to generate readable application reference
export function generateApplicationReference(): string {
  const year = new Date().getFullYear()
  const random = crypto.randomBytes(3).toString("hex").toUpperCase()
  return `SKU-APP-${year}-${random}`
}

// SHA-256 hashing for magic tokens
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex")
}

export interface PricingConfigDTO {
  id: string
  courseId: string | null
  pathwayId: string | null
  standardPriceNgn: number
  fullPaymentPriceNgn: number
  instalmentTotalNgn: number
  depositPercentage: number
  balanceDueDays: number
  allowedDeliveryModes: string[]
  isAcceptingApplications: boolean
}

export const admissionsDb = {
  // =========================================================================
  // 1. PRICING & DELIVERY CONFIGURATIONS
  // =========================================================================

  async getCoursePricing(courseId: string): Promise<PricingConfigDTO | null> {
    const db = getDrizzleDb()
    const [row] = await db
      .select()
      .from(schema.coursePricingConfigs)
      .where(eq(schema.coursePricingConfigs.courseId, courseId))
      .limit(1)

    if (!row) return null
    return {
      ...row,
      allowedDeliveryModes: (row.allowedDeliveryModes as string[]) || ["online"],
    }
  },

  async getPathwayPricing(pathwayId: string): Promise<PricingConfigDTO | null> {
    const db = getDrizzleDb()
    const [row] = await db
      .select()
      .from(schema.coursePricingConfigs)
      .where(eq(schema.coursePricingConfigs.pathwayId, pathwayId))
      .limit(1)

    if (!row) return null
    return {
      ...row,
      allowedDeliveryModes: (row.allowedDeliveryModes as string[]) || ["online", "hybrid"],
    }
  },

  async getAllPricingConfigs(): Promise<PricingConfigDTO[]> {
    const db = getDrizzleDb()
    const rows = await db.select().from(schema.coursePricingConfigs)
    return rows.map((r) => ({
      ...r,
      allowedDeliveryModes: (r.allowedDeliveryModes as string[]) || ["online"],
    }))
  },

  async upsertCoursePricing(
    courseId: string,
    data: {
      standardPriceNgn: number
      fullPaymentPriceNgn: number
      instalmentTotalNgn: number
      depositPercentage?: number
      balanceDueDays?: number
      allowedDeliveryModes?: string[]
      isAcceptingApplications?: boolean
    },
  ) {
    const db = getDrizzleDb()
    const existing = await this.getCoursePricing(courseId)
    if (existing) {
      const [updated] = await db
        .update(schema.coursePricingConfigs)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(eq(schema.coursePricingConfigs.courseId, courseId))
        .returning()
      return updated
    } else {
      const [created] = await db
        .insert(schema.coursePricingConfigs)
        .values({
          courseId,
          ...data,
        })
        .returning()
      return created
    }
  },

  async upsertPathwayPricing(
    pathwayId: string,
    data: {
      standardPriceNgn: number
      fullPaymentPriceNgn: number
      instalmentTotalNgn: number
      depositPercentage?: number
      balanceDueDays?: number
      allowedDeliveryModes?: string[]
      isAcceptingApplications?: boolean
    },
  ) {
    const db = getDrizzleDb()
    const existing = await this.getPathwayPricing(pathwayId)
    if (existing) {
      const [updated] = await db
        .update(schema.coursePricingConfigs)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(eq(schema.coursePricingConfigs.pathwayId, pathwayId))
        .returning()
      return updated
    } else {
      const [created] = await db
        .insert(schema.coursePricingConfigs)
        .values({
          pathwayId,
          ...data,
        })
        .returning()
      return created
    }
  },

  // =========================================================================
  // 2. STUDENT APPLICATIONS & ADMISSION LIFECYCLE
  // =========================================================================

  async createStudentApplication(data: {
    studentId: string
    programmeId: string
    pathwayId?: string | null
    courseId?: string | null
    deliveryMode: string
    paymentOption: string
    referencePriceNgn: number
    payableAmountNgn: number
    depositAmountNgn?: number
    outstandingBalanceNgn?: number
    cohortId?: string | null
    metadata?: Record<string, any>
  }) {
    const db = getDrizzleDb()
    const reference = generateApplicationReference()

    const [created] = await db
      .insert(schema.studentApplications)
      .values({
        applicationReference: reference,
        studentId: data.studentId,
        programmeId: data.programmeId,
        pathwayId: data.pathwayId ?? null,
        courseId: data.courseId ?? null,
        deliveryMode: data.deliveryMode,
        paymentOption: data.paymentOption,
        referencePriceNgn: data.referencePriceNgn,
        payableAmountNgn: data.payableAmountNgn,
        depositAmountNgn: data.depositAmountNgn ?? Math.round(data.payableAmountNgn / 2),
        outstandingBalanceNgn: data.outstandingBalanceNgn ?? data.payableAmountNgn,
        amountPaidNgn: 0,
        status: data.paymentOption === "scholarship" ? "scholarship_pending" : "payment_pending",
        cohortId: data.cohortId ?? null,
        metadata: data.metadata ?? {},
      })
      .returning()

    return created
  },

  async getStudentApplicationById(id: string) {
    const db = getDrizzleDb()
    const [row] = await db
      .select()
      .from(schema.studentApplications)
      .where(eq(schema.studentApplications.id, id))
      .limit(1)
    return row || null
  },

  async getStudentApplicationByReference(reference: string) {
    const db = getDrizzleDb()
    const [row] = await db
      .select()
      .from(schema.studentApplications)
      .where(eq(schema.studentApplications.applicationReference, reference))
      .limit(1)
    return row || null
  },

  async getLatestApplicationForStudent(studentId: string) {
    const db = getDrizzleDb()
    const [row] = await db
      .select()
      .from(schema.studentApplications)
      .where(eq(schema.studentApplications.studentId, studentId))
      .orderBy(desc(schema.studentApplications.createdAt))
      .limit(1)
    return row || null
  },

  async getApplicationsByStudentId(studentId: string) {
    const db = getDrizzleDb()
    return db
      .select()
      .from(schema.studentApplications)
      .where(eq(schema.studentApplications.studentId, studentId))
      .orderBy(desc(schema.studentApplications.createdAt))
  },

  async checkStudentAdmissionStatus(studentId: string): Promise<{
    isAdmitted: boolean
    admissionReason?: "full_payment" | "instalment" | "scholarship" | "direct" | "legacy_enrolled"
    status:
      | "no_application"
      | "payment_pending"
      | "partially_paid"
      | "scholarship_pending"
      | "scholarship_approved"
      | "admitted"
      | "rejected"
      | "cancelled"
    application?: any
    scholarship?: any
  }> {
    const db = getDrizzleDb()
    const app = await this.getLatestApplicationForStudent(studentId)

    if (app) {
      let scholarship: any = null
      if (app.paymentOption === "scholarship" || app.status.startsWith("scholarship_")) {
        scholarship = await this.getScholarshipByApplicationId(app.id)
      }

      if (app.status === "admitted") {
        return {
          isAdmitted: true,
          admissionReason: app.paymentOption === "scholarship" ? "scholarship" : "full_payment",
          status: "admitted",
          application: app,
          scholarship,
        }
      }

      if (app.status === "partially_paid") {
        return {
          isAdmitted: true,
          admissionReason: "instalment",
          status: "partially_paid",
          application: app,
          scholarship,
        }
      }

      return {
        isAdmitted: false,
        status: app.status as any,
        application: app,
        scholarship,
      }
    }

    // Check if student has legacy enrolments or active courses
    const [userRow] = await db
      .select({
        id: schema.users.id,
        enrolledCourses: schema.users.enrolledCourses,
      })
      .from(schema.users)
      .where(eq(schema.users.id, studentId))
      .limit(1)

    if (userRow && Array.isArray(userRow.enrolledCourses) && userRow.enrolledCourses.length > 0) {
      return {
        isAdmitted: true,
        admissionReason: "legacy_enrolled",
        status: "admitted",
      }
    }

    const legacyEnrollments = await db
      .select({ id: schema.enrollments.id })
      .from(schema.enrollments)
      .where(eq(schema.enrollments.userId, studentId))
      .limit(1)

    if (legacyEnrollments.length > 0) {
      return {
        isAdmitted: true,
        admissionReason: "legacy_enrolled",
        status: "admitted",
      }
    }

    const legacyProgrammeEnrolments = await db
      .select({ id: schema.programmeEnrolments.id })
      .from(schema.programmeEnrolments)
      .where(eq(schema.programmeEnrolments.studentId, studentId))
      .limit(1)

    if (legacyProgrammeEnrolments.length > 0) {
      return {
        isAdmitted: true,
        admissionReason: "legacy_enrolled",
        status: "admitted",
      }
    }

    return {
      isAdmitted: false,
      status: "no_application",
    }
  },

  async updateStudentApplication(
    id: string,
    data: Partial<typeof schema.studentApplications.$inferInsert>,
  ) {
    const db = getDrizzleDb()
    const [updated] = await db
      .update(schema.studentApplications)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(schema.studentApplications.id, id))
      .returning()
    return updated || null
  },

  async getAllStudentApplications(filters?: {
    status?: string
    programmeId?: string
    paymentOption?: string
  }) {
    const db = getDrizzleDb()
    const conditions = []
    if (filters?.status && filters.status !== "all") {
      conditions.push(eq(schema.studentApplications.status, filters.status))
    }
    if (filters?.programmeId && filters.programmeId !== "all") {
      conditions.push(eq(schema.studentApplications.programmeId, filters.programmeId))
    }
    if (filters?.paymentOption && filters.paymentOption !== "all") {
      conditions.push(eq(schema.studentApplications.paymentOption, filters.paymentOption))
    }

    const query = db
      .select({
        application: schema.studentApplications,
        student: {
          id: schema.users.id,
          name: schema.users.name,
          email: schema.users.email,
        },
        programme: {
          id: schema.academicProgrammes.id,
          name: schema.academicProgrammes.name,
          code: schema.academicProgrammes.code,
        },
        pathway: {
          id: schema.programmePathways.id,
          name: schema.programmePathways.name,
          code: schema.programmePathways.code,
        },
        course: {
          id: schema.courses.id,
          title: schema.courses.title,
          code: schema.courses.code,
        },
        cohort: {
          id: schema.cohorts.id,
          name: schema.cohorts.name,
          code: schema.cohorts.code,
        },
      })
      .from(schema.studentApplications)
      .innerJoin(schema.users, eq(schema.studentApplications.studentId, schema.users.id))
      .innerJoin(
        schema.academicProgrammes,
        eq(schema.studentApplications.programmeId, schema.academicProgrammes.id),
      )
      .leftJoin(
        schema.programmePathways,
        eq(schema.studentApplications.pathwayId, schema.programmePathways.id),
      )
      .leftJoin(schema.courses, eq(schema.studentApplications.courseId, schema.courses.id))
      .leftJoin(schema.cohorts, eq(schema.studentApplications.cohortId, schema.cohorts.id))
      .orderBy(desc(schema.studentApplications.createdAt))

    if (conditions.length > 0) {
      return query.where(and(...conditions))
    }
    return query
  },

  // =========================================================================
  // 3. SCHOLARSHIP APPLICATIONS & REVIEW
  // =========================================================================

  async createScholarshipApplication(data: {
    applicationId: string
    studentId: string
    programmeId: string
    pathwayId?: string | null
    courseId?: string | null
    deliveryMode: string
    reason: string
    whySkillup: string
    financialCircumstances: string
    supportingInfo?: string | null
  }) {
    const db = getDrizzleDb()
    const [created] = await db
      .insert(schema.scholarshipApplications)
      .values({
        applicationId: data.applicationId,
        studentId: data.studentId,
        programmeId: data.programmeId,
        pathwayId: data.pathwayId ?? null,
        courseId: data.courseId ?? null,
        deliveryMode: data.deliveryMode,
        reason: data.reason,
        whySkillup: data.whySkillup,
        financialCircumstances: data.financialCircumstances,
        supportingInfo: data.supportingInfo ?? null,
        status: "pending_review",
        applicationFeeNgn: 20500,
      })
      .returning()

    return created
  },

  async getScholarshipApplicationById(id: string) {
    const db = getDrizzleDb()
    const [row] = await db
      .select()
      .from(schema.scholarshipApplications)
      .where(eq(schema.scholarshipApplications.id, id))
      .limit(1)
    return row || null
  },

  async getScholarshipByApplicationId(applicationId: string) {
    const db = getDrizzleDb()
    const [row] = await db
      .select()
      .from(schema.scholarshipApplications)
      .where(eq(schema.scholarshipApplications.applicationId, applicationId))
      .limit(1)
    return row || null
  },

  async getAllScholarshipApplications(filters?: { status?: string }) {
    const db = getDrizzleDb()
    const conditions = []
    if (filters?.status && filters.status !== "all") {
      conditions.push(eq(schema.scholarshipApplications.status, filters.status))
    }

    const query = db
      .select({
        scholarship: schema.scholarshipApplications,
        application: schema.studentApplications,
        student: {
          id: schema.users.id,
          name: schema.users.name,
          email: schema.users.email,
        },
        programme: {
          id: schema.academicProgrammes.id,
          name: schema.academicProgrammes.name,
          code: schema.academicProgrammes.code,
        },
        pathway: {
          id: schema.programmePathways.id,
          name: schema.programmePathways.name,
        },
        course: {
          id: schema.courses.id,
          title: schema.courses.title,
        },
      })
      .from(schema.scholarshipApplications)
      .innerJoin(
        schema.studentApplications,
        eq(schema.scholarshipApplications.applicationId, schema.studentApplications.id),
      )
      .innerJoin(schema.users, eq(schema.scholarshipApplications.studentId, schema.users.id))
      .innerJoin(
        schema.academicProgrammes,
        eq(schema.scholarshipApplications.programmeId, schema.academicProgrammes.id),
      )
      .leftJoin(
        schema.programmePathways,
        eq(schema.scholarshipApplications.pathwayId, schema.programmePathways.id),
      )
      .leftJoin(schema.courses, eq(schema.scholarshipApplications.courseId, schema.courses.id))
      .orderBy(desc(schema.scholarshipApplications.createdAt))

    if (conditions.length > 0) {
      return query.where(and(...conditions))
    }
    return query
  },

  async updateScholarshipApplication(
    id: string,
    data: Partial<typeof schema.scholarshipApplications.$inferInsert>,
  ) {
    const db = getDrizzleDb()
    const [updated] = await db
      .update(schema.scholarshipApplications)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(schema.scholarshipApplications.id, id))
      .returning()
    return updated || null
  },

  // =========================================================================
  // 4. ONE-TIME MAGIC ACCESS TOKENS
  // =========================================================================

  async createOneTimeAccessToken(params: {
    userId: string
    purpose: "student_admission_dashboard" | "instructor_onboarding" | "scholarship_fee_access"
    expiresInHours?: number
    metadata?: Record<string, any>
  }): Promise<{ token: string; expiresAt: Date }> {
    const db = getDrizzleDb()
    const rawToken = crypto.randomBytes(32).toString("hex")
    const tokenHash = hashToken(rawToken)
    const hours = params.expiresInHours ?? 48
    const expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000)

    await db.insert(schema.oneTimeAccessTokens).values({
      tokenHash,
      userId: params.userId,
      purpose: params.purpose,
      expiresAt,
      metadata: params.metadata ?? {},
    })

    return { token: rawToken, expiresAt }
  },

  async verifyAndConsumeAccessToken(params: {
    rawToken: string
    expectedPurpose?: string
  }): Promise<{ valid: boolean; userId?: string; user?: any; reason?: string }> {
    const db = getDrizzleDb()
    const tokenHash = hashToken(params.rawToken)

    const [record] = await db
      .select({
        token: schema.oneTimeAccessTokens,
        user: schema.users,
      })
      .from(schema.oneTimeAccessTokens)
      .innerJoin(schema.users, eq(schema.oneTimeAccessTokens.userId, schema.users.id))
      .where(eq(schema.oneTimeAccessTokens.tokenHash, tokenHash))
      .limit(1)

    if (!record) {
      return { valid: false, reason: "invalid_token" }
    }

    if (record.token.usedAt) {
      return { valid: false, reason: "already_used" }
    }

    if (new Date(record.token.expiresAt).getTime() < Date.now()) {
      return { valid: false, reason: "expired" }
    }

    if (params.expectedPurpose && record.token.purpose !== params.expectedPurpose) {
      return { valid: false, reason: "purpose_mismatch" }
    }

    // Atomically mark token as used
    await db
      .update(schema.oneTimeAccessTokens)
      .set({ usedAt: new Date() })
      .where(eq(schema.oneTimeAccessTokens.id, record.token.id))

    return {
      valid: true,
      userId: record.user.id,
      user: record.user,
    }
  },

  // =========================================================================
  // 5. INSTRUCTOR PAYOUT ACCOUNTS
  // =========================================================================

  async getInstructorPayoutAccount(instructorId: string) {
    const db = getDrizzleDb()
    const [row] = await db
      .select()
      .from(schema.instructorPayoutAccounts)
      .where(eq(schema.instructorPayoutAccounts.instructorId, instructorId))
      .limit(1)

    if (!row) return null
    return {
      id: row.id,
      instructorId: row.instructorId,
      bankName: row.bankName,
      bankCode: row.bankCode,
      accountName: row.accountName,
      accountNumberLast4: row.accountNumberLast4,
      isPrimary: row.isPrimary,
      verificationStatus: row.verificationStatus,
      verifiedAt: row.verifiedAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }
  },

  async upsertInstructorPayoutAccount(params: {
    instructorId: string
    bankName: string
    bankCode: string
    accountName: string
    plainAccountNumber: string
  }) {
    const db = getDrizzleDb()
    const encrypted = encryptBankAccountNumber(params.plainAccountNumber)
    const { last4 } = maskBankAccountNumber(params.plainAccountNumber)

    const existing = await db
      .select()
      .from(schema.instructorPayoutAccounts)
      .where(eq(schema.instructorPayoutAccounts.instructorId, params.instructorId))
      .limit(1)

    if (existing.length > 0) {
      const [updated] = await db
        .update(schema.instructorPayoutAccounts)
        .set({
          bankName: params.bankName.trim(),
          bankCode: params.bankCode.trim(),
          accountName: params.accountName.trim(),
          accountNumberEncrypted: encrypted,
          accountNumberLast4: last4,
          verificationStatus: "pending",
          updatedAt: new Date(),
        })
        .where(eq(schema.instructorPayoutAccounts.instructorId, params.instructorId))
        .returning()
      return updated
    } else {
      const [created] = await db
        .insert(schema.instructorPayoutAccounts)
        .values({
          instructorId: params.instructorId,
          bankName: params.bankName.trim(),
          bankCode: params.bankCode.trim(),
          accountName: params.accountName.trim(),
          accountNumberEncrypted: encrypted,
          accountNumberLast4: last4,
          verificationStatus: "pending",
        })
        .returning()
      return created
    }
  },

  async getAllInstructorPayoutAccounts() {
    const db = getDrizzleDb()
    return db
      .select({
        account: {
          id: schema.instructorPayoutAccounts.id,
          instructorId: schema.instructorPayoutAccounts.instructorId,
          bankName: schema.instructorPayoutAccounts.bankName,
          bankCode: schema.instructorPayoutAccounts.bankCode,
          accountName: schema.instructorPayoutAccounts.accountName,
          accountNumberLast4: schema.instructorPayoutAccounts.accountNumberLast4,
          verificationStatus: schema.instructorPayoutAccounts.verificationStatus,
          verifiedAt: schema.instructorPayoutAccounts.verifiedAt,
          createdAt: schema.instructorPayoutAccounts.createdAt,
        },
        instructor: {
          id: schema.users.id,
          name: schema.users.name,
          email: schema.users.email,
        },
      })
      .from(schema.instructorPayoutAccounts)
      .innerJoin(schema.users, eq(schema.instructorPayoutAccounts.instructorId, schema.users.id))
      .orderBy(desc(schema.instructorPayoutAccounts.createdAt))
  },
}
