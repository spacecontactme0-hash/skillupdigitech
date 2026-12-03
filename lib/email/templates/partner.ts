/**
 * Partner Onboarding & Application Brevo Email Templates
 * SkillUp Digitech Academy (skillup-digitech.com.ng)
 */

import { getBrevoConfig } from "../client"
import { renderEmailLayout, renderPrimaryButton, renderWhatsAppCommunitySection } from "./base"

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export function renderPartnerApplicationReceivedEmail(params: {
  applicantName: string
  entityType: string
  partnerCategory: string
  requestedModels: string[]
  whatsappSupportNumber?: string
  whatsappChannelUrl?: string
}) {
  const { appUrl, senderName } = getBrevoConfig()
  const safeName = escapeHtml(params.applicantName)
  const modelsText = params.requestedModels.map((m) => escapeHtml(m)).join(", ")
  const community = renderWhatsAppCommunitySection({
    contextNote:
      "Join the SkillUp-Digitech WhatsApp group/channel and follow for updates while your partner application request is being reviewed.",
    whatsappSupportNumber: params.whatsappSupportNumber,
    whatsappChannelUrl: params.whatsappChannelUrl,
  })

  const contentHtml = `
    <p style="margin-top: 0;">Hi ${safeName},</p>
    <p>Thank you for applying to become an official partner of <strong>${escapeHtml(senderName)}</strong>.</p>
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px 20px; margin: 20px 0;">
      <p style="margin: 0 0 8px 0; font-size: 13px; color: #475569;"><strong>Application Summary</strong></p>
      <p style="margin: 0 0 6px 0; font-size: 14px;"><strong>Entity Type:</strong> ${escapeHtml(params.entityType)}</p>
      <p style="margin: 0 0 6px 0; font-size: 14px;"><strong>Category:</strong> ${escapeHtml(params.partnerCategory)}</p>
      <p style="margin: 0; font-size: 14px;"><strong>Selected Model(s):</strong> ${modelsText}</p>
    </div>
    <p>Please note that partner applications are reviewed manually by our partnerships team—submitting an application does not automatically activate a partner account.</p>
    <p>We will notify you by email once your application is reviewed or if additional details are needed.</p>
    ${community.html}
    ${renderPrimaryButton("Explore SkillUp Programmes", `${appUrl}/partners`)}
  `

  const html = renderEmailLayout({
    title: "Partner Application Received",
    subtitle: "Your SkillUp Digitech partner application is now in our review queue.",
    badge: "Application Submitted",
    badgeColor: "primary",
    preheader: "We received your SkillUp Digitech partner application.",
    contentHtml,
  })

  const text = `Hi ${params.applicantName},\n\nThank you for applying to partner with ${senderName}.\nEntity Type: ${params.entityType}\nCategory: ${params.partnerCategory}\nModel(s): ${params.requestedModels.join(", ")}\n\nApplications are reviewed manually by our team. We will notify you once a decision is made.\n\n${community.text}\n\n${appUrl}/partners`

  return {
    subject: `${senderName} — Partner Application Received`,
    html,
    text,
  }
}

export function renderPartnerApplicationApprovedEmail(params: {
  applicantName: string
  partnerCode: string
  referralLink: string
  setupPasswordUrl?: string
  whatsappSupportNumber?: string
  whatsappChannelUrl?: string
}) {
  const { appUrl, senderName } = getBrevoConfig()
  const safeName = escapeHtml(params.applicantName)
  const safeCode = escapeHtml(params.partnerCode)
  const safeLink = escapeHtml(params.referralLink)
  const community = renderWhatsAppCommunitySection({
    contextNote:
      "Join the SkillUp-Digitech WhatsApp group/channel and follow for partner updates while your KYC onboarding is reviewed.",
    whatsappSupportNumber: params.whatsappSupportNumber,
    whatsappChannelUrl: params.whatsappChannelUrl,
  })

  const ctaUrl = params.setupPasswordUrl || `${appUrl}/login?redirect=/partner`
  const ctaLabel = params.setupPasswordUrl ? "Set Password & Open Partner Portal" : "Sign In to Partner Portal"

  const contentHtml = `
    <p style="margin-top: 0;">Hi ${safeName},</p>
    <p>Congratulations! Your application to join the <strong>${escapeHtml(senderName)} Partner Programme</strong> has been <strong>approved</strong>.</p>
    <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 18px 20px; margin: 20px 0;">
      <p style="margin: 0 0 8px 0; font-size: 13px; color: #166534; font-weight: 700; text-transform: uppercase;">Your Partner Credentials</p>
      <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>Partner Code:</strong> <code style="background: #ffffff; padding: 2px 6px; border-radius: 4px; border: 1px solid #bbf7d0;">${safeCode}</code></p>
      <p style="margin: 0; font-size: 14px;"><strong>Default Referral Link:</strong><br><span style="word-break: break-all; color: #1e40af;">${safeLink}</span></p>
    </div>
    <p><strong>Important Next Steps:</strong></p>
    <ol style="padding-left: 20px; margin: 12px 0;">
      <li style="margin-bottom: 6px;">${params.setupPasswordUrl ? "Set your account password using the secure 1-hour button below." : "Sign in with your existing partner credentials."}</li>
      <li style="margin-bottom: 6px;">Complete your mandatory partner orientation checklist and KYC verification inside <strong>/partner/onboarding</strong>.</li>
      <li>Once activation gates are complete, share your referral link to earn across our monthly marginal brackets (10% / 12.5% / 15%).</li>
    </ol>
    ${community.html}
    ${renderPrimaryButton(ctaLabel, ctaUrl)}
  `

  const html = renderEmailLayout({
    title: "Your Partner Application Is Approved",
    subtitle: "Welcome to SkillUp Digitech Academy Partnerships.",
    badge: "Partner Approved",
    badgeColor: "success",
    preheader: `Approved! Your SkillUp partner code is ${params.partnerCode}.`,
    contentHtml,
  })

  const text = `Hi ${params.applicantName},\n\nYour SkillUp Digitech Partner application has been approved!\nPartner Code: ${params.partnerCode}\nDefault Referral Link: ${params.referralLink}\n\nNext step: ${ctaUrl}\n\nComplete your onboarding and KYC steps inside the Partner Portal to activate your referral links.\n\n${community.text}`

  return {
    subject: `Approved: Welcome to ${senderName} Partner Portal (${params.partnerCode})`,
    html,
    text,
  }
}

export function renderPartnerApplicationStatusEmail(params: {
  applicantName: string
  status: "additional_info_required" | "rejected" | "suspended"
  message: string
}) {
  const { appUrl, senderName } = getBrevoConfig()
  const safeName = escapeHtml(params.applicantName)
  const safeMessage = escapeHtml(params.message)

  const meta = {
    additional_info_required: {
      subject: `${senderName} — Additional Information Required for Partner Application`,
      title: "Additional Information Requested",
      badge: "Action Requested",
      badgeColor: "warning" as const,
      lead: "Our partnerships team reviewed your application and needs a few additional details before making a decision:",
    },
    rejected: {
      subject: `${senderName} — Update on Your Partner Application`,
      title: "Partner Application Update",
      badge: "Not Approved",
      badgeColor: "danger" as const,
      lead: "Thank you for your interest in partnering with SkillUp Digitech Academy. Unfortunately, we are unable to approve your application at this time:",
    },
    suspended: {
      subject: `${senderName} — Partner Account Status Notice`,
      title: "Partner Account Suspended",
      badge: "Account Suspended",
      badgeColor: "danger" as const,
      lead: "Your SkillUp Digitech partner status has been suspended following an administrative review:",
    },
  }[params.status]

  const contentHtml = `
    <p style="margin-top: 0;">Hi ${safeName},</p>
    <p>${meta.lead}</p>
    <div style="background-color: #f8fafc; border-left: 4px solid #613399; padding: 14px 18px; margin: 18px 0;">
      <p style="margin: 0; font-size: 14px; color: #1e293b;">${safeMessage}</p>
    </div>
    <p>If you have questions or would like to submit clarifications, please contact our partnerships desk.</p>
    ${renderPrimaryButton("Contact SkillUp Support", `${appUrl}/contact`)}
  `

  const html = renderEmailLayout({
    title: meta.title,
    badge: meta.badge,
    badgeColor: meta.badgeColor,
    contentHtml,
  })

  const text = `Hi ${params.applicantName},\n\n${meta.lead}\n\n${params.message}\n\nContact support: ${appUrl}/contact`

  return {
    subject: meta.subject,
    html,
    text,
  }
}

export function renderAdminPartnerApplicationAlertEmail(params: {
  applicationId: string
  applicantName: string
  applicantEmail: string
  entityType: string
  partnerCategory: string
  requestedModels: string[]
  city: string
  state: string
}) {
  const { appUrl, senderName } = getBrevoConfig()
  const reviewUrl = `${appUrl}/admin/partners/applications`

  const contentHtml = `
    <p style="margin-top: 0;">A new partner application has been submitted on <strong>${escapeHtml(senderName)}</strong> and is awaiting administrative review.</p>
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px 20px; margin: 20px 0;">
      <p style="margin: 0 0 6px 0; font-size: 14px;"><strong>Applicant:</strong> ${escapeHtml(params.applicantName)} (${escapeHtml(params.applicantEmail)})</p>
      <p style="margin: 0 0 6px 0; font-size: 14px;"><strong>Entity &amp; Category:</strong> ${escapeHtml(params.entityType)} &bull; ${escapeHtml(params.partnerCategory)}</p>
      <p style="margin: 0 0 6px 0; font-size: 14px;"><strong>Models:</strong> ${params.requestedModels.map((m) => escapeHtml(m)).join(", ")}</p>
      <p style="margin: 0; font-size: 14px;"><strong>Location:</strong> ${escapeHtml(params.city)}, ${escapeHtml(params.state)}</p>
    </div>
    ${renderPrimaryButton("Review Partner Applications", reviewUrl)}
  `

  const html = renderEmailLayout({
    title: "New Partner Application Submitted",
    badge: "Admin Review Required",
    badgeColor: "warning",
    preheader: `New partner application from ${params.applicantName}.`,
    contentHtml,
  })

  const text = `New partner application submitted.\nApplicant: ${params.applicantName} (${params.applicantEmail})\nEntity: ${params.entityType} | Category: ${params.partnerCategory}\nModels: ${params.requestedModels.join(", ")}\nLocation: ${params.city}, ${params.state}\nReview: ${reviewUrl}`

  return {
    subject: `[Action Required] New Partner Application — ${params.applicantName}`,
    html,
    text,
  }
}
