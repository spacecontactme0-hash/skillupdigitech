# SkillUp Digitech Academy — Partner Sign-Up & Dashboard Access Flow

This document details the exact end-to-end architecture and operational workflow for how partners register, how partner accounts are provisioned and authenticated, and how partners navigate into and activate their Partner Dashboard in the SkillUp Digitech Academy LMS.

---

## 1. Executive Summary & Architecture Overview

SkillUp Digitech Academy operates a vetted, high-trust partner ecosystem spanning **Referral Partners**, **Venue Partners**, and **Institutional Partners**. 

To protect academy integrity, prevent fraudulent attributions, and adhere to regulatory and financial governance:
- **No Self-Service Auto-Approval:** Partners cannot create an active partner account instantly without review. All prospective partners must submit an application that undergoes manual administrative review.
- **Strict Role Isolation:** Partner accounts use `role: "partner"` in PostgreSQL (`users` table). Users registered as students cannot be converted into partners under the same email; partners must maintain a dedicated email address.
- **Transactional Account Provisioning:** When an administrator approves an application in the Admin Portal, the LMS transactionally provisions the user account, allocates a unique partner code (`SKP-XXXXXX`), generates a default referral link, initializes mandatory orientation steps, and issues a secure password setup link via Brevo transactional email.
- **Two-Tier Onboarding Gates:** Dashboard access is immediate upon login, but referral links remain inactive until the partner completes Steps 1–5 of orientation. Commission payouts require KYC verification and settlement bank account setup.

---

## 2. Database Entities & Relationship Model

The partner subsystem in Neon PostgreSQL (managed via Drizzle ORM) utilizes the following tables:

| Entity / Table | Purpose & Schema Role | Key Fields |
|---|---|---|
| `partnerApplications` | Stores raw prospective partner applications submitted from the public site. | `id`, `applicantName`, `email`, `phone`, `entityType`, `partnerCategory`, `requestedModels`, `status` (`submitted`, `under_review`, `additional_info_required`, `approved`, `rejected`), `termsAcceptedAt` |
| `users` | Core platform authentication record (`role: "partner"`). | `id`, `email`, `password` (bcrypt hash), `name`, `role` (`partner`), `status` (`active`), `emailVerified` (true), `otpHash`, `otpExpiresAt` |
| `partnerProfiles` | Core business entity for approved partners. | `id`, `userId`, `applicationId`, `partnerCode` (`SKP-XXXXXX`), `status` (`onboarding`, `active`, `suspended`), `kycStatus` (`not_submitted`, `pending_review`, `verified`), `approvedModels`, `agreementExpiresAt` |
| `partnerReferralLinks` | Unique trackable URLs assigned to the partner. | `id`, `partnerId`, `referralCode`, `targetPath` (`/register`), `isDefault`, `isActive`, `clicksCount` |
| `partnerOnboardingSteps` | Canonical orientation and compliance steps. | `stepKey`, `title`, `gateType` (`link_activation`, `payout_eligibility`, `optional`), `displayOrder`, `isActive` |
| `partnerOnboardingProgress` | Records which orientation steps each partner has completed. | `id`, `partnerId`, `stepKey`, `completedAt`, `metadata` |
| `partnerKycSubmissions` | Legal identification documents uploaded for compliance. | `id`, `partnerId`, `documentType` (`NIN`, `CAC`, `passport`, `drivers_license`), `documentNumber`, `status` (`pending_review`, `verified`) |
| `partnerPayoutAccounts` | Settlement bank account details for Paystack transfers. | `id`, `partnerId`, `bankName`, `bankCode`, `accountNumber`, `accountName`, `isVerified`, `isPrimary` |

---

## 3. The Complete 6-Step Partner Sign-Up & Access Flow

```
[ Prospective Partner ]
        │
        ▼ (1) Visits /partners/apply
   Fills Application Form (Entity, Channels, Governance Terms)
        │
        ▼
   POST /api/partners/apply ──► partnerApplications (status: "submitted")
        │
        ▼ (Brevo Email Alert)
[ Academy Administrator ]
        │
        ▼ (2) Reviews at /admin/partners/applications
   Clicks "Approve Application"
        │
        ▼
   reviewPartnerApplication() [Database Transaction]
   ├── 1. Inserts users record (role: "partner", status: "active")
   ├── 2. Allocates unique Partner Code (SKP-XXXXXX)
   ├── 3. Inserts partnerProfiles (status: "onboarding")
   ├── 4. Inserts default partnerReferralLinks (/register?ref=SKP-XXXXXX)
   ├── 5. Generates 60-minute password setup token
   └── 6. Dispatches Brevo Approval & Onboarding Email
        │
        ▼ (Brevo Email Received)
[ Partner Inbox ]
        │
        ▼ (3) Clicks /reset-password?token=...&email=...
   Sets Secure Account Password
        │
        ▼ (4) Navigates to /login
   Logs in with Email & Password ──► Receives Secure HTTP-Only JWT Cookie
        │
        ▼
   Role-Based Routing redirects to /partner
        │
        ▼ (5) Enters Partner Dashboard (/partner)
   proxy.ts Middleware & PartnerLayout verify session & partner role
        │
        ▼ (6) Completes Onboarding & KYC (/partner/onboarding)
   ├── Completes Orientation Steps 1–5 ──► Account Status becomes "active" (Referral Links Active)
   └── Submits KYC (Step 6) & Bank Account (Step 7) ──► Eligible for Commission Payouts
```

---

### Step 1: Public Discovery & Application Submission

1. **Discovery:** The prospective partner visits the public partnership portal at [`/partners`](file:///c:/Users/USER/Desktop/v0-lms-with-mongo-db/app/(public)/partners/page.tsx) or clicks *"Partner With Us"* in the main website navigation.
2. **Form Navigation:** Clicks *"Apply to Become a Partner"*, which opens the application page at [`/partners/apply`](file:///c:/Users/USER/Desktop/v0-lms-with-mongo-db/app/(public)/partners/apply/page.tsx).
3. **Application Inputs:**
   - **Entity Type:** `Individual` or `Organisation`.
   - **Personal / Org Details:** First Name, Last Name, Organization Name (if applicable), Email Address, Phone Number, City, and State.
   - **Partner Category:** Selection from approved categories (`influencer_creator`, `school`, `church_religious`, `ngo`, `corporate_hr`, `venue_community_hub`, `education_consultant`, etc.).
   - **Partnership Model(s):** Multiple choice among:
     - `Referral Partner` (10%–15% monthly marginal commission).
     - `Venue Partner` (10% facility share on hybrid/physical cohorts).
     - `Institutional Partner` (Dedicated 20+ learner cohorts with group pricing).
   - **Audience & Reach:** Expected learner audience, marketing channels (WhatsApp, Instagram, Campus, Events, etc.).
   - **Venue Details (if Venue Model selected):** Address, capacity, solar/generator power guarantee, Wi-Fi speed.
   - **Governance Agreement:** Mandatory checkbox accepting SkillUp partner terms (strict zero cash collection policy, brand guidelines, student code of conduct).
4. **Submission (`POST /api/partners/apply`):**
   - Validated against `partnerApplicationSchema` via Zod.
   - Saved to `partnerApplications` with `status: "submitted"`.
   - Brevo dispatches two non-blocking emails:
     - An **Acknowledgement Email** to the applicant confirming receipt.
     - An **Administrative Alert Email** notifying the SkillUp leadership team of a pending application.
   - The user sees a confirmation receipt on the screen with their Application ID.

---

### Step 2: Administrative Review & Account Provisioning

1. **Admin Portal:** An administrator accesses [`/admin/partners/applications`](file:///c:/Users/USER/Desktop/v0-lms-with-mongo-db/app/admin/partners/applications/page.tsx).
2. **Application Inspection:** The admin reviews the applicant's channel reach, experience, and venue capability.
3. **Approval Execution (`POST /api/admin/partners/applications/[id]/review`):**
   - The admin clicks **"Approve Application"**.
   - The backend runs `reviewPartnerApplication()` inside an atomic PostgreSQL database transaction:
     - **Email Conflict Check:** Verifies no existing user has this email under a different role (e.g. if registered as a student, approval is rejected to maintain role boundaries).
     - **User Account Creation:** If no user exists, creates a record in `users`:
       - `role: "partner"`
       - `status: "active"`
       - `emailVerified: true`
       - Temporary random password placeholder.
       - Cryptographically generated `setupResetToken` valid for 60 minutes.
     - **Partner Code Allocation:** Uniquely allocates a partner referral code (e.g., `SKP-8K2N9X`).
     - **Partner Profile Provisioning:** Inserts a record into `partnerProfiles`:
       - `status: "onboarding"`
       - `kycStatus: "not_submitted"`
       - `approvedModels`: Requested partnership models.
       - `agreementExpiresAt`: Set to 365 days from approval.
     - **Default Referral Link Provisioning:** Automatically creates a record in `partnerReferralLinks`:
       - `referralCode`: `SKP-8K2N9X`
       - `targetPath`: `/register`
       - Full URL: `https://academy.skillupdigitech.com/register?ref=SKP-8K2N9X`
     - **Onboarding Checklist Initialization:** Inserts the 8 standard orientation steps into `partnerOnboardingSteps`.
     - **Application Status Update:** Updates `partnerApplications.status = "approved"`.
     - **Audit Log Recorded:** Logs `partner_application_approved` in the audit ledger.
4. **Approval Email Dispatch:**
   - Brevo dispatches `notifyPartnerApplicationApproved` containing:
     - The welcome message and assigned **Partner Code**.
     - The default **Referral Link**.
     - A secure **Password Setup Link**:  
       `https://academy.skillupdigitech.com/reset-password?token=<SETUP_TOKEN>&email=<NORMALIZED_EMAIL>`

---

### Step 3: Password Setup & Credential Activation

1. **Email Arrival:** The approved partner opens their welcome email from SkillUp Digitech Academy.
2. **Setup Link:** The partner clicks the password setup button, taking them to [`/reset-password`](file:///c:/Users/USER/Desktop/v0-lms-with-mongo-db/app/reset-password/page.tsx).
3. **Password Creation:**
   - The partner sets a strong password (minimum 8 characters).
   - Submits form to `POST /api/auth/reset-password`.
   - The server validates the token against `users.otpHash`, verifies `otpExpiresAt`, hashes the new password with bcrypt (salt rounds = 10), clears the token, and marks the account ready.
4. **Token Expiration Fallback:** If the partner takes longer than 60 minutes to click the link, they navigate to [`/forgot-password`](file:///c:/Users/USER/Desktop/v0-lms-with-mongo-db/app/forgot-password/page.tsx), enter their partner email, and immediately receive a fresh 60-minute password reset token.

---

### Step 4: Authentication & Role-Based Routing

1. **Partner Login:** The partner navigates to [`/login`](file:///c:/Users/USER/Desktop/v0-lms-with-mongo-db/app/login/page.tsx) (or is directed there with `?redirect=/partner`).
2. **Credentials Verification:** Submits email and password to `POST /api/auth/login`.
3. **Session Token Issued:**
   - Server verifies credentials.
   - Generates a signed JWT session containing `userId`, `email`, and `role: "partner"`.
   - Sets a secure, HTTP-only cookie named `token` (`SameSite=Lax`, `Path=/`).
4. **Automatic Role Redirection:**
   - `lib/role-routing.ts` resolves `getRoleHomePath("partner")` &rarr; `"/partner"`.
   - The partner's browser transitions to `/partner`.

---

### Step 5: Dashboard Access & Security Guards

1. **Middleware Level (`proxy.ts`):**
   - Intercepts requests matching `/partner/*`.
   - Checks the incoming request cookies for a valid `token`.
   - If missing or invalid, redirects to `/login?redirect=/partner`.
2. **Layout Level (`app/partner/layout.tsx`):**
   - Calls `GET /api/auth/me`.
   - Confirms user identity and asserts that `user.role === "partner"`.
   - If the logged-in user belongs to another role (e.g. `student` or `instructor`), they are prevented from seeing partner assets and routed to their respective dashboard.
   - Renders the unified `RoleDashboardShell` with the full partner navigation structure.

---

### Step 6: Partner Onboarding Checklist & Account Activation

Upon entering the dashboard, the partner's status is initially `"onboarding"`. A status alert on the dashboard displays:
> *"Complete Onboarding to Activate Your Referral Links — 0/5 mandatory activation steps completed."*

The partner clicks **"Finish Onboarding"** to visit [`/partner/onboarding`](file:///c:/Users/USER/Desktop/v0-lms-with-mongo-db/app/partner/onboarding/page.tsx):

```
┌────────────────────────────────────────────────────────────────────────┐
│                        PARTNER ONBOARDING GATES                        │
├────────────────────────────────────────────────────────────────────────┤
│ LINK ACTIVATION GATES (Must complete all 5 to activate tracking):       │
│  [✓] 1. Welcome to SkillUp Digitech Partnerships                       │
│  [✓] 2. Skill Acquisition vs. Career Readiness Programmes Overview     │
│  [✓] 3. Confirm Partnership Governance & Conduct Rules                 │
│  [✓] 4. 60-Day First-Touch Attribution & Referral Link Rules           │
│  [✓] 5. Proportional Instalments & Monthly Marginal Brackets          │
│                                                                        │
│  STATUS: When 1-5 are marked done -> partnerProfiles.status = "active" │
│  RESULT: Referral links start tracking attributions!                  │
├────────────────────────────────────────────────────────────────────────┤
│ PAYOUT ELIGIBILITY GATES (Required before withdrawal of commissions): │
│  [ ] 6. Submit Partner KYC (NIN, Driver's License, Voter's Card, CAC)  │
│  [ ] 7. Nominated Settlement Bank Account Setup (Paystack account)     │
│                                                                        │
│  [ ] 8. Explore Marketing Kit (Ready flyers & WhatsApp copy) [Optional]│
└────────────────────────────────────────────────────────────────────────┘
```

1. **Activating Referral Links (Steps 1–5):**
   - The partner reads and acknowledges the compliance guides.
   - Clicks *"Mark as Completed"* for each step (`POST /api/partner/onboarding`).
   - Upon completing Step 5, the backend automatically updates `partnerProfiles.status = "active"`.
   - The partner's links at [`/partner/links`](file:///c:/Users/USER/Desktop/v0-lms-with-mongo-db/app/partner/links/page.tsx) are now fully operational.
2. **Enabling Commission Payouts (Steps 6 & 7):**
   - **KYC Submission:** Partner uploads their verification document (NIN, International Passport, or Corporate CAC). Handled via `POST /api/partner/kyc`. Admin verifies it in `/admin/partners/kyc`.
   - **Bank Account Setup:** Partner enters their Nigerian bank account number and bank name at [`/partner/payouts`](file:///c:/Users/USER/Desktop/v0-lms-with-mongo-db/app/partner/payouts/page.tsx). Handled via `POST /api/partner/payout-account`.
   - Once verified, the partner can request withdrawals on any cleared commissions exceeding the minimum threshold of **₦10,000**.

---

## 4. Partner Dashboard Navigation Map

Once logged in, partners have access to the following 8 dedicated views under `/partner`:

| URL Route | View Title | Capabilities & Key Actions |
|---|---|---|
| `/partner` | **Overview** | KPI cards (Total Earned, Cleared Balance, Pending Balance, Qualifying Students), monthly marginal bracket progress bar, 30-day earnings chart, and quick referral link copy. |
| `/partner/onboarding` | **Onboarding & KYC** | Interactive 8-step orientation progress tracker, legal terms verification, and KYC document upload interface. |
| `/partner/links` | **Referral Links** | Manage custom campaign links, QR codes, UTM parameters, target landing paths (`/register`, `/admissions/programmes`), and click analytics. |
| `/partner/students` | **Referred Students** | Real-time roster of referred students, payment status (Full / Part Payment / Cleared), and attribution timestamps. |
| `/partner/earnings` | **Earnings & Ledger** | Chronological commission ledger, proportional instalment splits, venue facility shares, and 14-day dispute submission tool. |
| `/partner/brackets` | **Monthly Brackets** | Marginal commission tier visualization (10% &rarr; 12.5% &rarr; 15%), student milestone targets, and historical monthly records. |
| `/partner/payouts` | **Payouts & Bank** | Nominated settlement bank account management, minimum ₦10,000 withdrawal requests, and historical payout status. |
| `/partner/resources` | **Marketing Kit** | Downloadable social media flyers, WhatsApp status templates, programme curriculum brochures, and brand messaging guidelines. |

---

## 5. Security & Commercial Governance Rules

1. **First-Touch 60-Day Attribution (`skillup_ref` Cookie):**
   - When a student clicks a partner's link, an encrypted `skillup_ref` cookie is placed for 60 days.
   - If the student registers within 60 days, the student is permanently attributed to that partner in `users.referredByPartnerId`.
2. **Proportional Instalment Commissions:**
   - 50% part payments earn 50% of the commission immediately.
   - The remaining commission is credited when the student pays their remaining balance.
3. **Monthly Marginal Commission Brackets:**
   - **Students 1–10:** 10.0%
   - **Students 11–30:** 12.5%
   - **Students 31+:** 15.0%
   - Evaluated on gross cleared tuition on a calendar-month basis.
4. **Zero Cash Collection Policy:**
   - Partners are strictly prohibited from receiving cash or personal bank transfers from students.
   - All tuition must be paid directly to SkillUp Digitech Academy via Paystack. Violation leads to immediate partner termination.
5. **Session Security:**
   - Authentication tokens are stored in secure HTTP-only cookies (`token`).
   - Partner tokens are never stored in `localStorage` or `sessionStorage`.

---

## 6. Summary Checklist for Partners

| Step | Action Required | URL | Outcome |
|:---:|---|---|---|
| **1** | Submit Partner Application | `/partners/apply` | Application queued with status `submitted`. |
| **2** | Await Admin Review | *Internal* | Application reviewed by SkillUp Admin. |
| **3** | Receive Approval Email | *Email Inbox* | Email arrives with Partner Code & setup link. |
| **4** | Set Password | `/reset-password?token=...` | Password set; account activated. |
| **5** | Log In | `/login` | Authenticated session created; routed to `/partner`. |
| **6** | Complete Orientation (1–5) | `/partner/onboarding` | Status changes to `active`; referral links live. |
| **7** | Complete KYC & Bank (6–7) | `/partner/onboarding` | Unlocks commission withdrawals (&ge; ₦10,000). |
