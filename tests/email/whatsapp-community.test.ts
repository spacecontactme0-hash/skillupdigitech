import test from "node:test"
import assert from "node:assert/strict"

import {
  buildTelUrl,
  buildWhatsAppChatUrl,
  DEFAULT_WHATSAPP_CHANNEL_URL,
  DEFAULT_WHATSAPP_SUPPORT_NUMBER,
  toWhatsAppDigits,
} from "../../lib/community-config"
import { adminSettingsSchema } from "../../lib/validation"
import { getAdminSettings, updateAdminSettings } from "../../lib/admin-settings"
import { renderVerificationEmail } from "../../lib/email/templates/verification"
import { renderWelcomeEmail } from "../../lib/email/templates/welcome"
import {
  renderPartnerApplicationApprovedEmail,
  renderPartnerApplicationReceivedEmail,
} from "../../lib/email/templates/partner"

test("WhatsApp helpers normalize Nigerian 08159108862 and international numbers", () => {
  assert.equal(DEFAULT_WHATSAPP_SUPPORT_NUMBER, "08159108862")
  assert.equal(
    DEFAULT_WHATSAPP_CHANNEL_URL,
    "https://whatsapp.com/channel/0029VbEIQmJ5Ui2awXZZ9y0T",
  )
  assert.equal(toWhatsAppDigits("08159108862"), "2348159108862")
  assert.equal(toWhatsAppDigits("+234 815 910 8862"), "2348159108862")
  assert.equal(buildWhatsAppChatUrl("08159108862"), "https://wa.me/2348159108862")
  assert.equal(buildTelUrl("08159108862"), "tel:+2348159108862")
})

test("adminSettingsSchema provides WhatsApp defaults and supports admin edits", () => {
  const withDefaults = adminSettingsSchema.parse({
    siteName: "SkillUp",
    siteDescription: "Practical technology skills and engineering academy",
    contactEmail: "admissions@skillup-digitech.com.ng",
    supportEmail: "support@skillup-digitech.com.ng",
    emailNotifications: true,
    courseApproval: false,
    autoEnrollment: true,
    certificateGeneration: true,
    maintenanceMode: false,
  })

  assert.equal(withDefaults.whatsappSupportNumber, "08159108862")
  assert.equal(
    withDefaults.whatsappChannelUrl,
    "https://whatsapp.com/channel/0029VbEIQmJ5Ui2awXZZ9y0T",
  )

  const edited = adminSettingsSchema.parse({
    ...withDefaults,
    whatsappSupportNumber: "+2348099988877",
  })
  assert.equal(edited.whatsappSupportNumber, "+2348099988877")
})

test("Onboarding and review email templates include WhatsApp community channel and support chat", () => {
  const verifyEmail = renderVerificationEmail({
    name: "Ada",
    otp: "123456",
  })
  assert.ok(verifyEmail.html.includes(DEFAULT_WHATSAPP_CHANNEL_URL))
  assert.ok(verifyEmail.html.includes("https://wa.me/2348159108862"))
  assert.ok(verifyEmail.text.includes(DEFAULT_WHATSAPP_CHANNEL_URL))

  for (const role of ["student", "instructor", "partner"] as const) {
    const welcome = renderWelcomeEmail({
      name: "Jordan",
      role,
      whatsappSupportNumber: "08011122233",
    })
    assert.ok(welcome.html.includes(DEFAULT_WHATSAPP_CHANNEL_URL))
    assert.ok(welcome.html.includes("https://wa.me/2348011122233"))
    assert.ok(welcome.html.includes("08011122233"))
  }

  const partnerReceived = renderPartnerApplicationReceivedEmail({
    applicantName: "Partner Org",
    entityType: "organisation",
    partnerCategory: "school_academy",
    requestedModels: ["referral_affiliate"],
  })
  assert.ok(partnerReceived.html.includes(DEFAULT_WHATSAPP_CHANNEL_URL))
  assert.ok(partnerReceived.html.includes("while your partner application request is being reviewed"))
  assert.ok(partnerReceived.html.includes("https://wa.me/2348159108862"))

  const partnerApproved = renderPartnerApplicationApprovedEmail({
    applicantName: "Partner Org",
    partnerCode: "SKP-12345",
    referralLink: "https://skillup-digitech.com.ng/register?ref=SKP-12345",
  })
  assert.ok(partnerApproved.html.includes(DEFAULT_WHATSAPP_CHANNEL_URL))
  assert.ok(partnerApproved.html.includes("https://wa.me/2348159108862"))
})

test("GET /api/support-contact reflects admin updates to whatsappSupportNumber", async () => {
  const { GET: getSupportContact } = await import("../../app/api/support-contact/route")
  const initialSettings = await getAdminSettings()

  try {
    await updateAdminSettings({
      ...initialSettings,
      whatsappSupportNumber: "08159108862",
    })

    const res1 = await getSupportContact()
    assert.equal(res1.status, 200)
    const body1 = await res1.json()
    assert.equal(body1.whatsappSupportNumber, "08159108862")
    assert.equal(body1.whatsappChannelUrl, DEFAULT_WHATSAPP_CHANNEL_URL)

    await updateAdminSettings({
      ...initialSettings,
      whatsappSupportNumber: "08098765432",
    })

    const res2 = await getSupportContact()
    assert.equal(res2.status, 200)
    const body2 = await res2.json()
    assert.equal(body2.whatsappSupportNumber, "08098765432")
  } finally {
    await updateAdminSettings(initialSettings)
  }
})
