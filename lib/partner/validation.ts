import { z } from "zod"
import { PARTNER_CATEGORIES, PARTNER_ENTITY_TYPES, PARTNERSHIP_MODELS } from "./constants"

export const partnerApplicationSchema = z
  .object({
    applicantName: z.string().trim().min(2, "Full name must be at least 2 characters").max(120),
    firstName: z.string().trim().min(2, "First name must be at least 2 characters").max(60).optional(),
    lastName: z.string().trim().min(2, "Last name must be at least 2 characters").max(60).optional(),
    email: z.string().trim().email("Please enter a valid email address").transform((v) => v.toLowerCase()),
    phone: z.string().trim().min(7, "Please enter a valid phone number").max(30),
    entityType: z.enum(PARTNER_ENTITY_TYPES),
    organisationName: z.string().trim().max(160).optional().default(""),
    partnerCategory: z.enum(PARTNER_CATEGORIES),
    requestedModels: z.array(z.enum(PARTNERSHIP_MODELS)).min(1, "Select at least one partnership model"),
    city: z.string().trim().min(2, "City is required").max(80),
    state: z.string().trim().min(2, "State is required").max(80),
    audienceDescription: z
      .string()
      .trim()
      .min(10, "Please describe the audience or community you reach")
      .max(1500),
    marketingChannels: z
      .array(z.string().trim().min(2).max(80))
      .min(1, "Select or enter at least one marketing channel"),
    reason: z.string().trim().min(10, "Please explain why you want to partner with SkillUp").max(1500),
    experience: z.string().trim().max(1500).optional().default(""),
    venueDetails: z
      .object({
        venueAddress: z.string().trim().max(240).optional().default(""),
        seatingCapacity: z.coerce.number().int().min(0).max(2000).optional(),
        hasPowerBackup: z.boolean().optional().default(false),
        hasReliableInternet: z.boolean().optional().default(false),
        contactPerson: z.string().trim().max(120).optional().default(""),
      })
      .nullable()
      .optional(),
    termsAccepted: z.boolean().refine((v) => v === true, {
      message: "You must accept the SkillUp Partnership Terms to submit your application.",
    }),
  })
  .superRefine((data, ctx) => {
    if (data.entityType === "organisation" && !data.organisationName?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Organisation or business name is required for organisational partners.",
        path: ["organisationName"],
      })
    }

    if (data.requestedModels.includes("venue")) {
      if (!data.venueDetails?.venueAddress?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Venue address is required when applying as a Venue Partner.",
          path: ["venueDetails", "venueAddress"],
        })
      }
    }
  })

export type PartnerApplicationInput = z.infer<typeof partnerApplicationSchema>

export const partnerApplicationReviewSchema = z
  .object({
    action: z.enum(["mark_under_review", "request_info", "approve", "reject", "suspend"]),
    internalNotes: z.string().trim().max(2000).optional(),
    feedbackRequest: z.string().trim().max(1500).optional(),
    rejectionReason: z.string().trim().max(1500).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.action === "request_info" && !data.feedbackRequest?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please specify what additional information is required from the applicant.",
        path: ["feedbackRequest"],
      })
    }
    if ((data.action === "reject" || data.action === "suspend") && !data.rejectionReason?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please provide a clear reason for rejecting or suspending this application.",
        path: ["rejectionReason"],
      })
    }
  })

export type PartnerApplicationReviewInput = z.infer<typeof partnerApplicationReviewSchema>
