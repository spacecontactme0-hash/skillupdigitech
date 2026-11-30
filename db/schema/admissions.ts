import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core"
import { users, courses } from "./core"
import { academicProgrammes, programmePathways, cohorts } from "./academy-v2"

// ---------------------------------------------------------------------------
// 1. Course & Pathway Pricing & Delivery Configurations
// ---------------------------------------------------------------------------

export const coursePricingConfigs = pgTable(
  "course_pricing_configs",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    courseId: text("course_id").references(() => courses.id),
    pathwayId: text("pathway_id").references(() => programmePathways.id),
    standardPriceNgn: integer("standard_price_ngn").notNull().default(80000), // Reference price
    fullPaymentPriceNgn: integer("full_payment_price_ngn").notNull().default(50000), // Discounted promotional price
    instalmentTotalNgn: integer("instalment_total_ngn").notNull().default(60000), // Total when paying instalments
    depositPercentage: integer("deposit_percentage").notNull().default(50), // Initial deposit %
    balanceDueDays: integer("balance_due_days").notNull().default(30), // Days until remainder due
    allowedDeliveryModes: jsonb("allowed_delivery_modes").$type<string[]>().notNull().default(["online"]), // ['online', 'hybrid']
    isAcceptingApplications: boolean("is_accepting_applications").notNull().default(true),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    courseUniqueIdx: uniqueIndex("uniq_course_pricing_course_id").on(table.courseId),
    pathwayUniqueIdx: uniqueIndex("uniq_course_pricing_pathway_id").on(table.pathwayId),
  }),
)

// ---------------------------------------------------------------------------
// 2. Student Applications & Admissions Lifecycle
// ---------------------------------------------------------------------------

export const studentApplications = pgTable(
  "student_applications",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    applicationReference: text("application_reference").notNull().unique(), // e.g. "APP-2026-XXXX"
    studentId: text("student_id")
      .notNull()
      .references(() => users.id),
    programmeId: text("programme_id")
      .notNull()
      .references(() => academicProgrammes.id),
    pathwayId: text("pathway_id").references(() => programmePathways.id),
    courseId: text("course_id").references(() => courses.id),
    deliveryMode: text("delivery_mode").notNull(), // 'online', 'hybrid'
    paymentOption: text("payment_option").notNull(), // 'full_payment', 'instalment', 'scholarship'
    referencePriceNgn: integer("reference_price_ngn").notNull().default(0),
    payableAmountNgn: integer("payable_amount_ngn").notNull().default(0),
    amountPaidNgn: integer("amount_paid_ngn").notNull().default(0),
    outstandingBalanceNgn: integer("outstanding_balance_ngn").notNull().default(0),
    depositAmountNgn: integer("deposit_amount_ngn").notNull().default(0),
    status: text("status").notNull().default("submitted"), // submitted | payment_pending | partially_paid | scholarship_pending | scholarship_approved | scholarship_fee_pending | admitted | active | rejected | withdrawn
    cohortId: text("cohort_id").references(() => cohorts.id),
    cohortCommencementDate: timestamp("cohort_commencement_date"),
    admissionConfirmedAt: timestamp("admission_confirmed_at"),
    acknowledgedAt: timestamp("acknowledged_at"),
    metadata: jsonb("metadata").default({}),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    appRefIdx: uniqueIndex("uniq_student_app_ref").on(table.applicationReference),
    studentStatusIdx: index("idx_student_app_student_status").on(table.studentId, table.status),
    programmeIdx: index("idx_student_app_programme").on(table.programmeId),
    cohortIdx: index("idx_student_app_cohort").on(table.cohortId),
  }),
)

// ---------------------------------------------------------------------------
// 3. Scholarship Applications & Review
// ---------------------------------------------------------------------------

export const scholarshipApplications = pgTable(
  "scholarship_applications",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    applicationId: text("application_id")
      .notNull()
      .unique()
      .references(() => studentApplications.id),
    studentId: text("student_id")
      .notNull()
      .references(() => users.id),
    programmeId: text("programme_id")
      .notNull()
      .references(() => academicProgrammes.id),
    pathwayId: text("pathway_id").references(() => programmePathways.id),
    courseId: text("course_id").references(() => courses.id),
    deliveryMode: text("delivery_mode").notNull(),
    reason: text("reason").notNull(),
    whySkillup: text("why_skillup").notNull(),
    financialCircumstances: text("financial_circumstances").notNull(),
    supportingInfo: text("supporting_info"),
    status: text("status").notNull().default("pending_review"), // pending_review | under_review | approved | rejected | fee_pending | fee_paid | admitted
    internalNotes: text("internal_notes"),
    reviewedBy: text("reviewed_by").references(() => users.id),
    reviewedAt: timestamp("reviewed_at"),
    decisionDate: timestamp("decision_date"),
    rejectionReason: text("rejection_reason"),
    applicationFeeNgn: integer("application_fee_ngn").notNull().default(20500),
    feePaymentReference: text("fee_payment_reference"),
    feePaidAt: timestamp("fee_paid_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    appIdUniqueIdx: uniqueIndex("uniq_scholarship_application_id").on(table.applicationId),
    studentIdx: index("idx_scholarship_student").on(table.studentId),
    statusIdx: index("idx_scholarship_status").on(table.status),
  }),
)

// ---------------------------------------------------------------------------
// 4. One-Time Cryptographic Access Tokens (Magic Links)
// ---------------------------------------------------------------------------

export const oneTimeAccessTokens = pgTable(
  "one_time_access_tokens",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    tokenHash: text("token_hash").notNull().unique(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    purpose: text("purpose").notNull(), // 'student_admission_dashboard', 'instructor_onboarding', 'scholarship_fee_access'
    expiresAt: timestamp("expires_at").notNull(),
    usedAt: timestamp("used_at"),
    attempts: integer("attempts").notNull().default(0),
    metadata: jsonb("metadata").default({}),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    tokenHashIdx: uniqueIndex("uniq_one_time_tokens_hash").on(table.tokenHash),
    userPurposeIdx: index("idx_one_time_tokens_user_purpose").on(table.userId, table.purpose),
  }),
)

// ---------------------------------------------------------------------------
// 5. Instructor Payout Accounts
// ---------------------------------------------------------------------------

export const instructorPayoutAccounts = pgTable(
  "instructor_payout_accounts",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    instructorId: text("instructor_id")
      .notNull()
      .references(() => users.id),
    bankName: text("bank_name").notNull(),
    bankCode: text("bank_code").notNull(),
    accountName: text("account_name").notNull(),
    accountNumberEncrypted: text("account_number_encrypted").notNull(),
    accountNumberLast4: text("account_number_last4").notNull(),
    isPrimary: boolean("is_primary").notNull().default(true),
    verificationStatus: text("verification_status").notNull().default("pending"), // pending | verified | rejected
    verifiedBy: text("verified_by").references(() => users.id),
    verifiedAt: timestamp("verified_at"),
    internalNotes: text("internal_notes"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    instructorIdx: index("idx_instructor_payout_inst").on(table.instructorId),
  }),
)
