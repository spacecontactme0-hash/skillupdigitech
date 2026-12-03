import type { TrainingLocation } from "@/lib/types"

export const ONSITE_TRAINING = {
  formTitle: "SkillUp Career Readiness — Enugu Main Learning Centre",
  formDescription:
    "Hybrid practical technology training at 14 Garden Avenue, GRA, Enugu with 100% dual-source power, enterprise fibre, and mandatory BYOL.",
  locations: {
    enugu: {
      label: "Enugu Main Learning Centre (14 Garden Ave, GRA)",
      startsOn: "Next Scheduled Cohort",
    },
    abuja: {
      label: "Online Remote Cohort",
      startsOn: "Rolling Cohort Schedule",
    },
  },
  durationDays: 90,
  hours: 180,
  registrationFeeNgn: 150000,
  paymentLink:
    process.env.NEXT_PUBLIC_ONSITE_TRAINING_PAYMENT_URL ||
    "/contact?subject=Enugu%20Cohort%20Admissions",
  paymentProviderHint: "Paystack (Full or Installment Plans)",
  supportPhone: "08159108862",
} as const

export const ONLINE_TRAINING = {
  formTitle: "SkillUp Skill Acquisition — Online Registration",
  formDescription:
    "Self-paced modular digital technology courses with 2 free foundation courses (Basic AI 101 & Basic Digital Literacy).",
} as const

export function getTrainingLocationLabel(location: TrainingLocation): string {
  return ONSITE_TRAINING.locations[location]?.label || ONSITE_TRAINING.locations.enugu.label
}

export function getTrainingLocationStartDate(location: TrainingLocation): string {
  return ONSITE_TRAINING.locations[location]?.startsOn || ONSITE_TRAINING.locations.enugu.startsOn
}
