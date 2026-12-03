/**
 * Durable Brevo Partner Notification Workflows
 * Executes outside DB transactions via notification_dispatches outbox.
 */

import { getAdminSettings } from "@/lib/admin-settings"
import { getDB } from "@/lib/db"
import { claimNotificationDispatch, markNotificationFailed, markNotificationSent } from "./idempotency"
import { emailLogger } from "./logger"
import { sendTransactionalEmail } from "./service"
import {
  renderAdminPartnerApplicationAlertEmail,
  renderPartnerApplicationApprovedEmail,
  renderPartnerApplicationReceivedEmail,
  renderPartnerApplicationStatusEmail,
} from "./templates/partner"

async function dispatchIdempotentPartnerEmail(params: {
  idempotencyKey: string
  notificationType: string
  toEmail: string
  toName?: string
  subject: string
  html: string
  text: string
  tags: string[]
  metadata?: Record<string, unknown>
}) {
  const claim = await claimNotificationDispatch({
    idempotencyKey: params.idempotencyKey,
    notificationType: params.notificationType,
    recipientEmail: params.toEmail,
    metadata: params.metadata,
  })

  if (!claim.claimed) {
    return { success: true, skipped: true }
  }

  try {
    const result = await sendTransactionalEmail({
      to: { email: params.toEmail, name: params.toName },
      subject: params.subject,
      html: params.html,
      text: params.text,
      tags: params.tags,
    })

    if (result.success) {
      await markNotificationSent(params.idempotencyKey, {
        claimToken: claim.claimToken,
        providerMessageId: result.messageId,
        metadata: { simulated: result.simulated },
      })
    } else {
      await markNotificationFailed(params.idempotencyKey, result.error || "Brevo dispatch failed", {
        claimToken: claim.claimToken,
        currentAttempts: claim.record?.attempts,
      })
    }
    return result
  } catch (err: any) {
    await markNotificationFailed(params.idempotencyKey, String(err?.message || err), {
      claimToken: claim.claimToken,
      currentAttempts: claim.record?.attempts,
    })
    emailLogger.error("Partner email dispatch failed", err, { notificationType: params.notificationType })
    return { success: false, error: String(err?.message || err) }
  }
}

async function collectAdminAlertEmails(): Promise<string[]> {
  const recipients = new Set<string>()
  try {
    const db = getDB()
    if (typeof db.getAllUsers === "function") {
      const users = await db.getAllUsers()
      for (const user of users || []) {
        if (user?.role === "admin" && user?.status !== "suspended" && user?.email) {
          recipients.add(String(user.email).trim().toLowerCase())
        }
      }
    }
  } catch (err) {
    emailLogger.warn("Failed to collect admin recipients for partner alert", { error: String(err) })
  }

  try {
    const settings = await getAdminSettings()
    if (settings?.supportEmail) {
      recipients.add(settings.supportEmail.trim().toLowerCase())
    }
  } catch {}

  return Array.from(recipients)
}

export async function notifyPartnerApplicationSubmitted(input: {
  applicationId: string
  applicantName: string
  applicantEmail: string
  entityType: string
  partnerCategory: string
  requestedModels: string[]
  city: string
  state: string
}) {
  let communitySettings: { whatsappSupportNumber?: string; whatsappChannelUrl?: string } = {}
  try {
    const settings = await getAdminSettings()
    communitySettings = {
      whatsappSupportNumber: settings.whatsappSupportNumber,
      whatsappChannelUrl: settings.whatsappChannelUrl,
    }
  } catch {}

  const applicantMsg = renderPartnerApplicationReceivedEmail({
    applicantName: input.applicantName,
    entityType: input.entityType,
    partnerCategory: input.partnerCategory,
    requestedModels: input.requestedModels,
    ...communitySettings,
  })

  await dispatchIdempotentPartnerEmail({
    idempotencyKey: `partner_app_received:${input.applicationId}`,
    notificationType: "partner_application_received",
    toEmail: input.applicantEmail,
    toName: input.applicantName,
    ...applicantMsg,
    tags: ["partner", "application-received"],
    metadata: { applicationId: input.applicationId },
  })

  const admins = await collectAdminAlertEmails()
  if (admins.length > 0) {
    const alertMsg = renderAdminPartnerApplicationAlertEmail(input)
    await Promise.allSettled(
      admins.map((adminEmail) =>
        dispatchIdempotentPartnerEmail({
          idempotencyKey: `admin_partner_app:${input.applicationId}:${adminEmail}`,
          notificationType: "admin_partner_application_alert",
          toEmail: adminEmail,
          ...alertMsg,
          tags: ["partner", "admin-alert"],
          metadata: { applicationId: input.applicationId },
        }),
      ),
    )
  }
}

export async function notifyPartnerApplicationApproved(input: {
  applicationId: string
  partnerId: string
  applicantName: string
  applicantEmail: string
  partnerCode: string
  referralLink: string
  setupPasswordUrl?: string
}) {
  let communitySettings: { whatsappSupportNumber?: string; whatsappChannelUrl?: string } = {}
  try {
    const settings = await getAdminSettings()
    communitySettings = {
      whatsappSupportNumber: settings.whatsappSupportNumber,
      whatsappChannelUrl: settings.whatsappChannelUrl,
    }
  } catch {}

  const msg = renderPartnerApplicationApprovedEmail({
    applicantName: input.applicantName,
    partnerCode: input.partnerCode,
    referralLink: input.referralLink,
    setupPasswordUrl: input.setupPasswordUrl,
    ...communitySettings,
  })

  // Never store setupPasswordUrl or token in notification metadata
  return dispatchIdempotentPartnerEmail({
    idempotencyKey: `partner_approved:${input.partnerId}:${input.applicationId}`,
    notificationType: "partner_application_approved",
    toEmail: input.applicantEmail,
    toName: input.applicantName,
    ...msg,
    tags: ["partner", "application-approved"],
    metadata: { partnerId: input.partnerId, applicationId: input.applicationId, partnerCode: input.partnerCode },
  })
}

export async function notifyPartnerApplicationStatusChange(input: {
  applicationId: string
  applicantName: string
  applicantEmail: string
  status: "additional_info_required" | "rejected" | "suspended"
  message: string
  revision: string
}) {
  const msg = renderPartnerApplicationStatusEmail({
    applicantName: input.applicantName,
    status: input.status,
    message: input.message,
  })

  return dispatchIdempotentPartnerEmail({
    idempotencyKey: `partner_app_status:${input.applicationId}:${input.status}:${input.revision}`,
    notificationType: "partner_application_status",
    toEmail: input.applicantEmail,
    toName: input.applicantName,
    ...msg,
    tags: ["partner", `application-${input.status}`],
    metadata: { applicationId: input.applicationId, status: input.status },
  })
}
