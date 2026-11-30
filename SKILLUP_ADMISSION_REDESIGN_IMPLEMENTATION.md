# SkillUp Digitech Academy — Admissions Redesign & Intake Architecture Implementation

**Version:** 2.0  
**Status:** Implemented & Verified  
**Database Backend:** Neon PostgreSQL (Drizzle ORM)  
**Payment Gateway:** Paystack  
**Transactional Provider:** Brevo  
**Session Management:** Secure HTTP-only JWT & Single-Use Magic Link Tokens  

---

## 1. Executive Summary

This document serves as the master technical record of the complete SkillUp Digitech Academy redesign and admissions restructuring. The implementation accomplishes:

1. **Separation of Account Creation from Dashboard Access:** Creating an account and verifying an email code (OTP) no longer automatically launches the student learning workspace. Students are gated until they explore programmes, select their delivery arrangement (Online or Hybrid), select a payment arrangement (Full Payment, 50% Instalment, or Scholarship), and fulfill admission criteria.
2. **Homepage & Programme Discovery Redesign:**
   - Clear distinction between **Career Readiness / Career Development** (multi-course structured pathways) and **Skill Acquisition / Skill Development** (focused individual skills).
   - Desktop navigation forward arrow control on the front/left side of the career track selector to cycle through specializations.
   - Transparent pricing previews showcasing standard reference price, 10% full-payment discount, and 50% deposit for instalments.
   - 100% responsive design eliminating mobile title clipping and horizontal scrollbars.
3. **Registration Forms Standardization:** Full Name inputs replaced across Student signup, Instructor signup, and Partner registration with dedicated First Name and Last Name inputs, combined canonically into trimmed display names.
4. **Dynamic Course & Pathway Pricing Engine:** Server-side pricing configurations (`course_pricing_configs`) establishing standard tuition, full-payment discount (10%), instalment totals, 50% initial deposit, and allowed delivery arrangements (`online`, `hybrid`, `both`).
5. **Paystack Payment & Admission Lifecycle:** Verification endpoint validating gateway transactions, clearing tuition, recording admissions in `student_applications`, creating enrollments in `programme_enrolments` and `enrollments`, and dispatching Brevo confirmation emails.
6. **Scholarship Workflow & Subsidized ₦20,500 Fee:** Comprehensive scholarship questionnaire, administrative review ledger, approval notification with fee payment link, and strict isolation preventing referral commission calculation on the ₦20,500 application fee.
7. **Single-Use Magic Link Dashboard Access:** Cryptographically hashed (SHA-256) one-time access tokens delivered in Brevo confirmation emails, granting instant session onboarding that expires upon consumption or 48 hours.
8. **Remember Me Persistent Sessions:** 30-day extended cookie lifetimes for users opting in, with 24-hour default standard sessions.
9. **Instructor Approval Gate & AES-256 Bank Account Vault:** Faculty applicants are politely gated upon registration until approved by the Academic Director. Masked bank payout details are encrypted at rest with AES-256 for secure honoraria disbursement.
10. **Admin Control Center:** Upgraded payments ledger with application references and balance tracking, dedicated scholarship evaluation board, student intake registry, and course pricing editors.

---

## 2. Database Schema Architecture

The admissions overhaul was applied via Drizzle migration `db/migrations/0009_bitter_millenium_guard.sql` to Neon PostgreSQL.

### 2.1 Course Pricing Configurations (`course_pricing_configs`)
Stores dynamic pricing and allowed delivery modes per course or career pathway:
- `id` (text, PK)
- `course_id` (text, FK `courses.id`, nullable)
- `pathway_id` (text, FK `programme_pathways.id`, nullable)
- `standard_price_ngn` (integer)
- `full_payment_price_ngn` (integer)
- `instalment_total_ngn` (integer)
- `deposit_percentage` (integer, default 50)
- `balance_due_days` (integer, default 30)
- `allowed_delivery_modes` (jsonb, `["online"]`, `["hybrid"]`, or `["online", "hybrid"]`)
- `is_accepting_applications` (boolean, default true)

### 2.2 Student Applications (`student_applications`)
Tracks every student application throughout its lifecycle:
- `id` (text, PK)
- `application_reference` (text, unique, format `SKU-APP-YYYY-XXXXXX`)
- `student_id` (text, FK `users.id`)
- `programme_id` (text, FK `academic_programmes.id`)
- `pathway_id` (text, FK `programme_pathways.id`, nullable)
- `course_id` (text, FK `courses.id`, nullable)
- `delivery_mode` (text, `online` | `hybrid`)
- `payment_option` (text, `full` | `instalment` | `scholarship`)
- `reference_price_ngn` (integer)
- `payable_amount_ngn` (integer)
- `deposit_amount_ngn` (integer)
- `amount_paid_ngn` (integer)
- `outstanding_balance_ngn` (integer)
- `status` (text: `payment_pending`, `partially_paid`, `admitted`, `scholarship_pending`, `scholarship_approved`, `rejected`, `cancelled`)
- `cohort_id` (text, FK `cohorts.id`, nullable)
- `admitted_at` (timestamp, nullable)
- `metadata` (jsonb)

### 2.3 Scholarship Applications (`scholarship_applications`)
Stores student motivation, aptitude, and financial need statements:
- `id` (text, PK)
- `application_id` (text, FK `student_applications.id`)
- `student_id` (text, FK `users.id`)
- `programme_id` (text, FK `academic_programmes.id`)
- `pathway_id` (text, nullable)
- `course_id` (text, nullable)
- `delivery_mode` (text)
- `reason` (text, background & motivation)
- `why_skillup` (text, why this academy)
- `financial_circumstances` (text, statement of need)
- `supporting_info` (text, nullable)
- `status` (text: `pending_review`, `approved`, `fee_paid`, `rejected`)
- `application_fee_ngn` (integer, fixed 20500)
- `reviewed_by` (text, FK `users.id`, nullable)
- `reviewed_at` (timestamp, nullable)
- `review_notes` (text, nullable)
- `fee_paid_at` (timestamp, nullable)
- `fee_payment_reference` (text, nullable)

### 2.4 One-Time Access Tokens (`one_time_access_tokens`)
Cryptographic single-use magic tokens for instant authentication:
- `id` (text, PK)
- `token_hash` (text, unique, SHA-256)
- `user_id` (text, FK `users.id`)
- `purpose` (text: `student_admission_dashboard`, `instructor_onboarding`, `scholarship_fee_access`)
- `expires_at` (timestamp, 48-hour lifetime)
- `used_at` (timestamp, null until consumed)
- `metadata` (jsonb)

### 2.5 Instructor Payout Accounts (`instructor_payout_accounts`)
AES-256 encrypted bank repository for faculty honoraria:
- `id` (text, PK)
- `instructor_id` (text, unique, FK `users.id`)
- `bank_name` (text)
- `bank_code` (text)
- `account_name` (text)
- `account_number_encrypted` (text, AES-256-GCM ciphertext)
- `account_number_last4` (text, e.g. "4521")
- `verification_status` (text: `pending`, `verified`, `rejected`)
- `verified_at` (timestamp, nullable)

---

## 3. End-to-End User Journey

```mermaid
flowchart TD
    A["Homepage: Explore Career Readiness vs. Skill Acquisition"] --> B["Account Registration (First Name, Last Name, Email, Password)"]
    B --> C["Email OTP Verification (Brevo Transactional Code)"]
    C --> D["Programme & Track Discovery (/admissions/programmes)"]
    D --> E["Select Delivery Mode: Online vs. Hybrid (Enugu Lab)"]
    E --> F{"Choose Payment Arrangement"}
    F -->|"Full Payment (10% Discount)"| G["Paystack Checkout (Full Tuition)"]
    F -->|"50% Instalment Plan"| H["Paystack Checkout (50% Deposit)"]
    F -->|"Scholarship Application"| I["Complete Scholarship Questionnaire"]
    G --> J["Payment Verification & Instant Admission"]
    H --> J
    I --> K["Admin Board Review (/admin/scholarships)"]
    K -->|"Approved"| L["Receive ₦20,500 Fee Payment Link"]
    L --> M["Paystack ₦20,500 Subsidized Fee"]
    M --> J
    J --> N["Brevo Admission Confirmed Email with Magic Link"]
    N --> O["Consume Magic Link (/api/auth/magic-link)"]
    O --> P["Unlocked Student Dashboard (/dashboard)"]
```

---

## 4. API Specification

| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/admissions/programmes` | Returns live catalog of programmes, pathways, courses, and pricing | Public / Student |
| `POST` | `/api/admissions/apply` | Validates selection, initializes Paystack or submits scholarship | Student Session |
| `GET` | `/api/admissions/status` | Returns student admission status, active application, and details | Student Session |
| `POST` | `/api/admissions/verify-payment` | Verifies Paystack reference, admits student, sends magic link email | Public / Student |
| `POST` | `/api/admissions/scholarship-fee/initialize` | Initializes Paystack checkout for ₦20,500 fee | Student Session |
| `POST` | `/api/admissions/scholarship-fee/verify` | Verifies ₦20,500 payment, activates scholarship admission | Public / Student |
| `GET` | `/api/auth/magic-link` | Verifies and consumes single-use token, issues session cookie | Public |
| `POST` | `/api/auth/login` | Login with credentials and optional 30-day Remember Me | Public |
| `GET` | `/api/instructor/bank-account` | Retrieves masked bank payout account (`•••• 1234`) | Instructor Session |
| `POST` | `/api/instructor/bank-account` | Validates NUBAN, encrypts with AES-256, stores account | Instructor Session |
| `GET` | `/api/admin/scholarships` | Lists all scholarship applications with reasons and status | Admin Session |
| `PATCH` | `/api/admin/scholarships` | Approves or rejects scholarship, dispatches Brevo email | Admin Session |
| `GET` | `/api/admin/applications` | Lists student applications with status and payment filters | Admin Session |
| `PATCH` | `/api/admin/applications` | Updates application cohort or grants direct admission | Admin Session |
| `GET` | `/api/admissions/pricing` | Fetches dynamic pricing for a course or pathway | Public / Admin |
| `POST` | `/api/admissions/pricing` | Upserts pricing and delivery configuration | Admin Session |

---

## 5. Security & Verification Guarantees

1. **Client Amount Tampering Zero Trust:** All tuition amounts, deposit figures, and scholarship fees are resolved server-side from PostgreSQL via `admissionsDb`. No client-supplied amounts are accepted or forwarded to Paystack.
2. **Dashboard Layout Interception:** `app/dashboard/layout.tsx` verifies that students have `isAdmitted === true`. Unadmitted users are automatically routed to `/admissions/status`.
3. **Single-Use Magic Link Invalidation:** Tokens stored in `one_time_access_tokens` are hashed via SHA-256. Upon access, tokens are atomically marked with `used_at = NOW()`. Subsequent attempts are rejected with clear user feedback.
4. **Partner Commission Shielding:** Tuition transactions automatically trigger partner commission calculations according to 60-day first-touch attribution and marginal tiers. The ₦20,500 scholarship application fee is explicitly excluded from commission processing.
5. **PII and Financial Encryption:** Plaintext account numbers are never stored in databases, logs, or API payloads; AES-256-GCM ciphertext is used with last-4 masking.
