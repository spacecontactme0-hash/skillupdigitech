/**
 * Transactional Email Templates & Dispatchers for SkillUp Admissions
 *
 * Implements Brevo notifications for:
 * 1. Application Acknowledgement
 * 2. Admission Confirmation with One-Time Magic Link
 * 3. Scholarship Approval with ₦20,500 Fee Payment Link
 * 4. Scholarship Rejection
 * 5. Scholarship Fee Receipt & Onboarding
 * 6. Instructor Application Received & Approval with One-Time Magic Link
 */

import { getAdminSettings } from "@/lib/admin-settings"
import { sendTransactionalEmail } from "./service"
import { resolveAppUrl } from "./client"
import { renderWhatsAppCommunitySection } from "./templates/base"

async function getCommunitySection(contextNote: string) {
  try {
    const settings = await getAdminSettings()
    return renderWhatsAppCommunitySection({
      contextNote,
      whatsappSupportNumber: settings.whatsappSupportNumber,
      whatsappChannelUrl: settings.whatsappChannelUrl,
    })
  } catch {
    return renderWhatsAppCommunitySection({ contextNote })
  }
}

export async function sendApplicationAcknowledgedEmail(params: {
  to: string
  applicantName: string
  applicationReference: string
  programmeCategory: string
  selectedTitle: string
  deliveryMode: string
  paymentOption: string
  amountPaidNgn: number
  outstandingBalanceNgn: number
  currentStatus: string
  expectedNextSteps: string
  cohortCommencementDate?: string | null
}) {
  const appUrl = resolveAppUrl()
  const community = await getCommunitySection(
    "Join our WhatsApp group/channel and follow for updates while your admission or scholarship request is being reviewed.",
  )
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Application Received — SkillUp Digitech Academy</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFB; color: #150C33; margin: 0; padding: 0; }
        .wrapper { max-width: 600px; margin: 30px auto; background: #ffffff; border-radius: 16px; border: 1px solid #E8E3F5; overflow: hidden; }
        .header { background: #231651; padding: 32px 24px; text-align: center; }
        .logo-text { color: #D6FFF6; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; margin: 0; }
        .content { padding: 32px 24px; }
        .badge { display: inline-block; background: #D6FFF6; color: #0A5C4A; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 700; margin-bottom: 12px; }
        h1 { color: #231651; font-size: 24px; margin-top: 0; }
        p { color: #5B5274; font-size: 14px; line-height: 1.6; }
        .details-box { background: #F8FAFB; border: 1px solid #E8E3F5; border-radius: 12px; padding: 18px; margin: 20px 0; }
        .detail-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #ECE7F6; font-size: 13px; }
        .detail-row:last-child { border-bottom: none; }
        .detail-label { color: #7B7393; }
        .detail-value { color: #150C33; font-weight: 600; text-align: right; }
        .status-box { background: #F3EFFA; border-left: 4px solid #613399; padding: 14px; border-radius: 8px; margin: 20px 0; font-size: 13px; color: #231651; }
        .footer { background: #F8FAFB; padding: 20px; text-align: center; font-size: 11px; color: #8F87A7; border-top: 1px solid #E8E3F5; }
      </style>
    </head>
    <body>
      <div class="wrapper">
        <div class="header">
          <h2 class="logo-text">SKILLUP DIGITECH ACADEMY</h2>
        </div>
        <div class="content">
          <span class="badge">Application Received</span>
          <h1>Thank you, ${params.applicantName}!</h1>
          <p>We have successfully received your admission application for <strong>${params.selectedTitle}</strong> at SkillUp Digitech Academy.</p>
          
          <div class="details-box">
            <div class="detail-row">
              <span class="detail-label">Application Reference:</span>
              <span class="detail-value" style="font-family: monospace;">${params.applicationReference}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Programme Category:</span>
              <span class="detail-value">${params.programmeCategory}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Selected Track/Course:</span>
              <span class="detail-value">${params.selectedTitle}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Delivery Mode:</span>
              <span class="detail-value">${params.deliveryMode === "hybrid" ? "Hybrid (Enugu Learning Centre & Online)" : "100% Live Virtual Online"}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Payment Arrangement:</span>
              <span class="detail-value">${params.paymentOption}</span>
            </div>
            ${params.amountPaidNgn > 0 ? `
            <div class="detail-row">
              <span class="detail-label">Amount Cleared:</span>
              <span class="detail-value">₦${params.amountPaidNgn.toLocaleString()}</span>
            </div>` : ""}
            ${params.outstandingBalanceNgn > 0 ? `
            <div class="detail-row">
              <span class="detail-label">Outstanding Balance:</span>
              <span class="detail-value">₦${params.outstandingBalanceNgn.toLocaleString()}</span>
            </div>` : ""}
            <div class="detail-row">
              <span class="detail-label">Current Status:</span>
              <span class="detail-value">${params.currentStatus}</span>
            </div>
          </div>

          <div class="status-box">
            <strong>Next Steps:</strong> ${params.expectedNextSteps}
          </div>

          ${community.html}

          <p>Please keep this application reference handy for tracking your cohort enrollment.</p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} SkillUp Digitech Academy &bull; 14 Garden Avenue, GRA, Enugu, Nigeria.<br>
          This is an official transactional message regarding your application.
        </div>
      </div>
    </body>
    </html>
  `

  return sendTransactionalEmail({
    to: { email: params.to, name: params.applicantName },
    subject: `Application Received: ${params.selectedTitle} (${params.applicationReference})`,
    html: htmlContent,
  })
}

export async function sendAdmissionConfirmedEmail(params: {
  to: string
  studentName: string
  programmeName: string
  selectedTitle: string
  deliveryMode: string
  magicToken: string
  cohortStartDate?: string | null
}) {
  const appUrl = resolveAppUrl()
  const accessUrl = `${appUrl}/api/auth/magic-link?token=${params.magicToken}`
  const community = await getCommunitySection(
    "Join the SkillUp-Digitech WhatsApp group/channel and follow for cohort schedules, onboarding announcements, and support.",
  )

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Congratulations! Your Admission is Confirmed</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFB; color: #150C33; margin: 0; padding: 0; }
        .wrapper { max-width: 600px; margin: 30px auto; background: #ffffff; border-radius: 16px; border: 1px solid #E8E3F5; overflow: hidden; }
        .header { background: #231651; padding: 32px 24px; text-align: center; }
        .logo-text { color: #D6FFF6; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; margin: 0; }
        .content { padding: 32px 24px; }
        .badge { display: inline-block; background: #D6FFF6; color: #0A5C4A; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 700; margin-bottom: 12px; }
        h1 { color: #231651; font-size: 24px; margin-top: 0; }
        p { color: #5B5274; font-size: 14px; line-height: 1.6; }
        .cta-btn { display: inline-block; background: #231651; color: #ffffff !important; font-size: 15px; font-weight: 700; text-decoration: none; padding: 14px 28px; border-radius: 12px; margin: 20px 0; text-align: center; }
        .info-card { background: #F8FAFB; border: 1px solid #E8E3F5; border-radius: 12px; padding: 16px; margin: 16px 0; font-size: 13px; }
        .security-notice { font-size: 11px; color: #8F87A7; margin-top: 15px; border-top: 1px solid #E8E3F5; padding-top: 12px; }
        .footer { background: #F8FAFB; padding: 20px; text-align: center; font-size: 11px; color: #8F87A7; border-top: 1px solid #E8E3F5; }
      </style>
    </head>
    <body>
      <div class="wrapper">
        <div class="header">
          <h2 class="logo-text">SKILLUP DIGITECH ACADEMY</h2>
        </div>
        <div class="content">
          <span class="badge">Official Admission Confirmed</span>
          <h1>Welcome to SkillUp, ${params.studentName}!</h1>
          <p>We are thrilled to inform you that your admission to the <strong>${params.selectedTitle}</strong> (${params.programmeName}) has been officially confirmed.</p>
          
          <div class="info-card">
            <strong>Enrollment Details:</strong><br>
            &bull; Programme: ${params.programmeName}<br>
            &bull; Specialization: ${params.selectedTitle}<br>
            &bull; Learning Mode: ${params.deliveryMode === "hybrid" ? "Hybrid (Enugu Learning Centre & Online)" : "100% Online"}<br>
            ${params.cohortStartDate ? `&bull; Cohort Commencement: ${params.cohortStartDate}<br>` : ""}
            &bull; Complimentary Bonuses: Basic AI 101 &amp; Basic Digital Literacy Included Free
          </div>

          <p>You can now access your learning workspace directly. Click the secure button below to enter your student dashboard without typing your password:</p>

          <div style="text-align: center;">
            <a href="${accessUrl}" class="cta-btn">Access Student Dashboard &rarr;</a>
          </div>

          ${community.html}

          <div class="security-notice">
            <strong>Security Notice:</strong> This single-use access link is cryptographically tied to your student account and expires in 48 hours. If you did not apply for this programme, please contact admissions@skillup-digitech.com.ng immediately.
          </div>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} SkillUp Digitech Academy &bull; 14 Garden Avenue, GRA, Enugu, Nigeria.
        </div>
      </div>
    </body>
    </html>
  `

  return sendTransactionalEmail({
    to: { email: params.to, name: params.studentName },
    subject: `Admission Confirmed: Welcome to ${params.selectedTitle}!`,
    html: htmlContent,
  })
}

export async function sendScholarshipApprovedEmail(params: {
  to: string
  studentName: string
  selectedTitle: string
  applicationReference: string
  applicationFeeNgn: number
  feePaymentUrl: string
}) {
  const community = await getCommunitySection(
    "Join the SkillUp-Digitech WhatsApp group/channel and follow for updates while you complete your scholarship activation.",
  )
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Scholarship Approved — SkillUp Digitech Academy</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFB; color: #150C33; margin: 0; padding: 0; }
        .wrapper { max-width: 600px; margin: 30px auto; background: #ffffff; border-radius: 16px; border: 1px solid #E8E3F5; overflow: hidden; }
        .header { background: #231651; padding: 32px 24px; text-align: center; }
        .logo-text { color: #D6FFF6; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; margin: 0; }
        .content { padding: 32px 24px; }
        .badge { display: inline-block; background: #D6FFF6; color: #0A5C4A; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 700; margin-bottom: 12px; }
        h1 { color: #231651; font-size: 24px; margin-top: 0; }
        p { color: #5B5274; font-size: 14px; line-height: 1.6; }
        .cta-btn { display: inline-block; background: #0A5C4A; color: #ffffff !important; font-size: 15px; font-weight: 700; text-decoration: none; padding: 14px 28px; border-radius: 12px; margin: 20px 0; text-align: center; }
        .fee-card { background: #F8FAFB; border: 2px dashed #0A5C4A; border-radius: 12px; padding: 20px; text-align: center; margin: 20px 0; }
        .footer { background: #F8FAFB; padding: 20px; text-align: center; font-size: 11px; color: #8F87A7; border-top: 1px solid #E8E3F5; }
      </style>
    </head>
    <body>
      <div class="wrapper">
        <div class="header">
          <h2 class="logo-text">SKILLUP DIGITECH ACADEMY</h2>
        </div>
        <div class="content">
          <span class="badge">Scholarship Award Decision</span>
          <h1>Congratulations, ${params.studentName}!</h1>
          <p>We are delighted to inform you that your scholarship application for <strong>${params.selectedTitle}</strong> (Ref: ${params.applicationReference}) has been <strong>approved</strong> by the SkillUp Admissions Committee.</p>
          
          <div class="fee-card">
            <span style="font-size: 12px; font-weight: bold; color: #0A5C4A; text-transform: uppercase;">Scholarship Application Fee Due</span>
            <div style="font-size: 32px; font-weight: 800; color: #231651; margin: 8px 0;">₦${params.applicationFeeNgn.toLocaleString()}</div>
            <p style="font-size: 12px; margin: 0; color: #7B7393;">To accept your scholarship and secure your cohort placement, please settle the non-refundable application fee.</p>
          </div>

          <div style="text-align: center;">
            <a href="${params.feePaymentUrl}" class="cta-btn">Pay ₦${params.applicationFeeNgn.toLocaleString()} Application Fee &rarr;</a>
          </div>

          <p>Upon verification of your payment, your admission will be finalized and your learning dashboard credentials will be issued immediately.</p>
          ${community.html}
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} SkillUp Digitech Academy &bull; 14 Garden Avenue, GRA, Enugu, Nigeria.
        </div>
      </div>
    </body>
    </html>
  `

  return sendTransactionalEmail({
    to: { email: params.to, name: params.studentName },
    subject: `Scholarship Approved: ${params.selectedTitle} (Ref: ${params.applicationReference})`,
    html: htmlContent,
  })
}

export async function sendScholarshipRejectedEmail(params: {
  to: string
  studentName: string
  selectedTitle: string
  applicationReference: string
  rejectionReason?: string | null
}) {
  const appUrl = resolveAppUrl()
  const community = await getCommunitySection(
    "Join our WhatsApp group/channel and follow for updates while your admission or scholarship request is being reviewed.",
  )
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Scholarship Update — SkillUp Digitech Academy</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFB; color: #150C33; margin: 0; padding: 0; }
        .wrapper { max-width: 600px; margin: 30px auto; background: #ffffff; border-radius: 16px; border: 1px solid #E8E3F5; overflow: hidden; }
        .header { background: #231651; padding: 32px 24px; text-align: center; }
        .logo-text { color: #D6FFF6; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; margin: 0; }
        .content { padding: 32px 24px; }
        h1 { color: #231651; font-size: 22px; margin-top: 0; }
        p { color: #5B5274; font-size: 14px; line-height: 1.6; }
        .cta-btn { display: inline-block; background: #231651; color: #ffffff !important; font-size: 14px; font-weight: 700; text-decoration: none; padding: 12px 24px; border-radius: 10px; margin: 16px 0; }
        .footer { background: #F8FAFB; padding: 20px; text-align: center; font-size: 11px; color: #8F87A7; border-top: 1px solid #E8E3F5; }
      </style>
    </head>
    <body>
      <div class="wrapper">
        <div class="header">
          <h2 class="logo-text">SKILLUP DIGITECH ACADEMY</h2>
        </div>
        <div class="content">
          <h1>Scholarship Application Update</h1>
          <p>Dear ${params.studentName},</p>
          <p>Thank you for your interest in the <strong>${params.selectedTitle}</strong> and for applying for scholarship support (Ref: ${params.applicationReference}).</p>
          <p>After careful evaluation of available slots and financial criteria, we regret to inform you that we are unable to award a scholarship for this upcoming cohort.</p>
          ${params.rejectionReason ? `<p><strong>Feedback:</strong> ${params.rejectionReason}</p>` : ""}
          <p>You can still join the cohort using our flexible 50% instalment tuition option, which includes all course materials and the 2 complimentary foundation bonuses.</p>
          <div style="text-align: center;">
            <a href="${appUrl}/admissions/programmes" class="cta-btn">View Flexible Tuition Options &rarr;</a>
          </div>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} SkillUp Digitech Academy &bull; 14 Garden Avenue, GRA, Enugu, Nigeria.
        </div>
      </div>
    </body>
    </html>
  `

  return sendTransactionalEmail({
    to: { email: params.to, name: params.studentName },
    subject: `Scholarship Application Status: ${params.selectedTitle}`,
    html: htmlContent,
  })
}

export async function sendInstructorApprovedEmail(params: {
  to: string
  instructorName: string
  magicToken: string
}) {
  const appUrl = resolveAppUrl()
  const accessUrl = `${appUrl}/api/auth/magic-link?token=${params.magicToken}`
  const community = await getCommunitySection(
    "Join the SkillUp-Digitech WhatsApp group/channel and follow for faculty updates while your courses and onboarding are reviewed.",
  )

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Welcome to the Faculty — SkillUp Digitech Academy</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFB; color: #150C33; margin: 0; padding: 0; }
        .wrapper { max-width: 600px; margin: 30px auto; background: #ffffff; border-radius: 16px; border: 1px solid #E8E3F5; overflow: hidden; }
        .header { background: #231651; padding: 32px 24px; text-align: center; }
        .logo-text { color: #D6FFF6; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; margin: 0; }
        .content { padding: 32px 24px; }
        .badge { display: inline-block; background: #D6FFF6; color: #0A5C4A; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 700; margin-bottom: 12px; }
        h1 { color: #231651; font-size: 24px; margin-top: 0; }
        p { color: #5B5274; font-size: 14px; line-height: 1.6; }
        .cta-btn { display: inline-block; background: #231651; color: #ffffff !important; font-size: 15px; font-weight: 700; text-decoration: none; padding: 14px 28px; border-radius: 12px; margin: 20px 0; text-align: center; }
        .footer { background: #F8FAFB; padding: 20px; text-align: center; font-size: 11px; color: #8F87A7; border-top: 1px solid #E8E3F5; }
      </style>
    </head>
    <body>
      <div class="wrapper">
        <div class="header">
          <h2 class="logo-text">SKILLUP DIGITECH ACADEMY</h2>
        </div>
        <div class="content">
          <span class="badge">Faculty Account Approved</span>
          <h1>Welcome to the Faculty, ${params.instructorName}!</h1>
          <p>Your instructor account at SkillUp Digitech Academy has been officially approved by the Academic Directorate.</p>
          <p>You can now access your instructor workspace to manage course syllabi, lead virtual and physical cohort sessions, evaluate capstone rubrics, and configure your payment bank details.</p>

          <div style="text-align: center;">
            <a href="${accessUrl}" class="cta-btn">Access Instructor Dashboard &rarr;</a>
          </div>

          ${community.html}

          <p style="font-size: 12px; color: #7B7393;">This one-time link will securely authenticate your session. Please configure your instructor bank details under Settings once logged in.</p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} SkillUp Digitech Academy &bull; 14 Garden Avenue, GRA, Enugu, Nigeria.
        </div>
      </div>
    </body>
    </html>
  `

  return sendTransactionalEmail({
    to: { email: params.to, name: params.instructorName },
    subject: `Faculty Account Approved — Welcome to SkillUp Digitech Academy`,
    html: htmlContent,
  })
}
