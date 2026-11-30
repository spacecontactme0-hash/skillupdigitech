# SKILLUP DIGITECH ACADEMY — HOMEPAGE REDESIGN, STUDENT ADMISSION GATE, COURSE SELECTION, PAYMENTS, SCHOLARSHIPS & INSTRUCTOR ONBOARDING

## Comprehensive Architectural Audit Report

**Date:** 2026-11-30  
**Repository:** `v0-lms-with-mongo-db`  
**Target Environment:** Neon PostgreSQL + Drizzle ORM + Next.js App Router + Paystack + Brevo  
**Status:** Audit Completed — Implementation Technical Design Approved  

---

## 1. Executive Summary

This audit assesses the existing SkillUp Digitech Academy codebase to plan and execute the transformation of the student and instructor onboarding lifecycles, homepage programme discovery, admissions gating, course pricing engine, scholarship review pipeline, and secure email-based magic link access.

The application currently runs on an enterprise Neon PostgreSQL architecture managed by Drizzle ORM. The core domain already possesses solid foundational structures (academic programmes, pathways, cohorts, campuses, Paystack payment initialization/verification, and Brevo transactional notifications). However, student registration currently opens the learning dashboard immediately upon OTP verification, bypassing programme selection, delivery validation, payment confirmation, and admissions approval.

This report establishes the baseline inventory, maps the gaps, and defines the non-destructive implementation plan.

---

## 2. Baseline Architecture Inventory: What Exists & Can Be Reused

### 2.1 Academic Programmes, Pathways & Courses
- **`academic_programmes` table** (`db/schema/academy-v2.ts`): Stores `CAREER_READINESS` and `SKILL_ACQUISITION` with `allowed_delivery_modes` (`online`, `hybrid`).
- **`programme_pathways` table**: Stores career pathways:
  1. `AI_ENGINEER` (AI Engineer)
  2. `SOFTWARE_ENGINEER` (Software Engineer)
  3. `SOCIAL_MEDIA_MANAGEMENT` (Social Media Management)
- **`programme_courses` table**: Maps curriculum courses to pathways and programmes with `course_role` (`foundation`, `core`, `supporting`, `elective`), `display_order`, and `is_mandatory`.
- **`courses` table** (`db/schema/core.ts`): Stores 10 published courses:
  - 2 Free Foundation Courses: `BDL-101` (Basic Digital Literacy), `AI-101` (Basic AI 101).
  - 8 Specialization / Modular Courses: `FED-201` (Frontend Dev), `BED-201` (Backend Dev), `AIE-201` (AI Engineering), `AIA-201` (AI Automation), `DM-201` (Digital Marketing), `GD-201` (Graphic Design), `VE-201` (Video Editing), `SMM-201` (Social Media Management).
- **`cohorts` table**: Active cohorts (`SE-2026-Q1-HYB`, `SE-2026-Q1-ONL`, `AIE-2026-Q1-HYB`, `AIE-2026-Q1-ONL`, `SMM-2026-Q1-HYB`) with start/end dates, delivery mode, and capacity limits.
- **`programmesDb` client** (`lib/programmes-db.ts`): Reusable helper methods for `getProgrammes()`, `getPathways()`, `getProgrammeCourses()`, `getFoundationCourses()`, and `getCohorts()`.

### 2.2 Payment Gateway Infrastructure
- **`lib/paystack.ts`**: Complete server-side Paystack client with `initializePayment`, `verifyPayment`, and sub-unit (kobo) arithmetic.
- **`payments` and `payment_events` tables** (`db/schema/core.ts`): Idempotent payment recording, references (`PC-NGN-...`), webhook verification, and verification locks.
- **`lib/payments/verification.ts`**: Webhook signature verification and transaction status validation.

### 2.3 Transactional Email Infrastructure (Brevo Only)
- **`lib/email/`**: Complete typed Brevo client via `@getbrevo/brevo`.
- **`notification_dispatches` table** (`db/schema/core.ts`): Durable outbox pattern with idempotency key locking, attempt tracking, and retry leases.
- **Branded responsive templates**: `lib/email/templates/` with SkillUp visual standards.

### 2.4 Authentication & RBAC
- **Password hashing**: bcrypt with salt rounds.
- **OTP verification**: 6-digit numeric token with SHA-256/bcrypt hashing, 10-minute expiry, and Brevo delivery.
- **Session management**: HTTP-only secure JWT cookies (`token`), `proxy.ts` middleware route guard.
- **Role routing**: `lib/role-routing.ts` defining home paths for `student`, `instructor`, `admin`, `finance`, `partner`.

### 2.5 Rebrand V2 Identity & Design Tokens
- Russian Violet (`#231651`), Deep Night Plum (`#150C33`), Luminous Mint (`#D6FFF6`), Electric Violet (`#613399`).
- Canonical SVG brand motifs: `ConnectedThinkingMotif`, `GrowthPathMotif`, `DigitalGridMotif`, `MakerLanguageMotif`.

---

## 3. What Needs Modification

| Area | Current Implementation | Required Target Behavior |
| :--- | :--- | :--- |
| **Homepage Navigation & Discovery** (`app/(public)/page.tsx`, `components/skillup/dual-pathways-section.tsx`) | Dual pathways section switches between Career and Skill, but lacks desktop forward track arrow and mobile curriculum listing overflows on small viewports. | Remodel hero and discovery to guide prospective students to choose a programme; add functional desktop forward arrow on Career Track selector; fix mobile curriculum listing (390px, 360px) to wrap cleanly with 0 horizontal scroll. |
| **Registration Name Fields** (`app/(auth)/register/page.tsx`, `register-instructor/page.tsx`, `register-online/page.tsx`, `register-onsite/page.tsx`) | Single "Full Name" input text field. | Split into **First Name** and **Last Name** inputs; validate both; trim whitespace; combine on submission into canonical `name` representation (`${firstName} ${lastName}`); maintain full database compatibility. |
| **OTP Verification & Gating** (`app/api/auth/verify-otp/route.ts`, `lib/onboarding-flow.ts`, `app/verify-otp/page.tsx`) | Verifying OTP immediately redirects student to `/dashboard` or `/welcome/student`. | Verifying OTP confirms email only; redirects student into the **Programme Selection & Application Journey** (`/admissions/programmes`); learning dashboard access remains strictly locked. |
| **Student Dashboard Guard** (`app/dashboard/layout.tsx`, `proxy.ts`) | Only checks `user.role === 'student'`. Any verified user with student role can view the full dashboard and courses. | Check server-side admission state (`admitted` / `active`). If unadmitted, redirect to application/payment continuation page (`/admissions/status`). |
| **Instructor Dashboard Guard** (`app/instructor/layout.tsx`) | Only checks `user.role === 'instructor'`. Any verified instructor immediately accesses dashboard. | Enforce admin approval gate (`user.status === 'active'` and `instructorProfile.approvalStatus === 'approved'`). If pending, show polite pending approval review screen. |
| **Admin Payments Table** (`app/admin/payments/page.tsx`) | Basic columns for user, reference, amount, currency, status. | Add columns for student name, email, application reference, programme category, course/pathway, delivery mode, payment option, standard price, payable amount, amount paid, balance, status, transaction reference. Add filtering. |
| **Admin Course Management** (`app/admin/courses/page.tsx`, `app/admin/courses/[courseId]/edit/page.tsx`) | Edits basic title, category, description, and base price. | Add delivery mode toggles (online only, hybrid only, online & hybrid), standard reference price, full-payment discount price, instalment total, deposit percentage, curriculum module/topic editor, and instructor assignment selector. |

---

## 4. What Is Missing & Must Be Built

1. **Database Tables & Schemas**:
   - `student_applications`: Tracks application lifecycle, selected programme, pathway, course, delivery mode, payment option, pricing snapshot, paid amounts, balance, and status.
   - `scholarship_applications`: Tracks student scholarship reasons, financial disclosures, admin review notes, approval/rejection state, and ₦20,500 application fee payment.
   - `one_time_access_tokens`: Cryptographically secure, high-entropy tokens, stored as hashes, single-use, purpose-bound, expiring, and rate-limited.
   - `instructor_payout_accounts`: Stores bank name, bank code, account name, AES-256 encrypted account number, last 4 digits, and verification status.
   - `course_pricing_configs`: Standard/reference prices, full-payment promotional prices, instalment totals, and deposit percentages.
2. **Student Programme Selection & Application Experience (`/admissions/programmes`)**:
   - Step 1: Category Selection (Skill Acquisition vs Career Readiness).
   - Step 2: Course / Pathway Selection with curriculum breakdown (modules, topics, outcomes, timeline).
   - Step 3: Delivery Mode Selection (Online vs Hybrid, filtered by course/pathway eligibility).
   - Step 4: Payment Option & Pricing Component (Full Payment with dynamic discount, 50% Instalment with schedule, or Scholarship Application).
   - Step 5: Application Acknowledgement Modal & Brevo Email.
3. **Scholarship Application & ₦20,500 Fee Payment Workflow**:
   - Dedicated scholarship submission form.
   - Admin scholarship review dashboard (`/admin/scholarships`) with internal notes, approval, rejection.
   - Brevo notification on approval with secure payment link for ₦20,500 application fee.
   - Dedicated ₦20,500 fee payment page (`/admissions/scholarship-fee`) integrated with Paystack.
   - Automated admission transition on fee verification.
4. **Secure One-Time Magic Access Token Engine**:
   - Generation on admission (full payment, approved instalment threshold, or scholarship fee paid) and instructor approval.
   - Token redemption endpoint (`/api/auth/magic-link?token=...`): validates expiry, atomic single-use consumption, admission state check, issues HTTP-only session cookie, redirects to role dashboard.
5. **Remember Me Session Extension**:
   - Support in login API (`/api/auth/login`) with persistent cookie duration (30 days vs 24 hours).
6. **Instructor Bank Account Management**:
   - Tab in `/instructor/settings` allowing faculty to add/update bank account details with encryption at rest.

---

## 5. Journey Mapping: Current vs. Proposed

```mermaid
flowchart TD
    subgraph Current_Journey["Current Uncontrolled Student Journey"]
        C1[Homepage] --> C2[Register Form]
        C2 --> C3[Verify OTP]
        C3 --> C4[Direct Redirect into Learning Dashboard]
        C4 --> C5[Learning Dashboard Open Without Payment or Admission Gate]
    end

    subgraph Proposed_Journey["New Controlled SkillUp Admission Journey"]
        P1[Homepage Dual Discovery] --> P2[Register: First & Last Name]
        P2 --> P3[Verify OTP Email]
        P3 --> P4[Admissions Gate: Account Created But Dashboard Locked]
        P4 --> P5[Select Programme Category: Skill Acquisition vs Career Readiness]
        P5 --> P6[Explore Courses / Pathways & Curriculum Details]
        P6 --> P7[Select Valid Delivery Mode: Online vs Hybrid]
        P7 --> P8{Choose Payment Option}
        P8 -->|Full Payment| P9[Pay Discounted Tuition via Paystack]
        P8 -->|50% Instalment| P10[Pay 50% Deposit via Paystack]
        P8 -->|Scholarship| P11[Submit Scholarship Application for Admin Review]
        
        P9 --> P12[Payment Verified Server-Side]
        P10 --> P12
        P11 --> P13[Admin Reviews & Approves Scholarship]
        P13 --> P14[Student Pays ₦20,500 Scholarship Fee via Paystack]
        P14 --> P12

        P12 --> P15[Application Acknowledged via Brevo Email]
        P15 --> P16[Admission Requirements Evaluated]
        P16 --> P17[Admission Confirmation Email with One-Time Access Link]
        P17 --> P18[Click One-Time Link: Token Redeemed Atomically]
        P18 --> P19[Authenticated Learning Dashboard Unlocked]
    end
```

---

## 6. Financial Integrity & Security Guardrails

1. **Zero Browser-Trusted Amounts**: All prices, discount percentages, instalment deposits, and the ₦20,500 scholarship application fee are strictly resolved from server-side configuration. Client-supplied amounts are rejected.
2. **Server-Side Paystack Verification**: Only transactions verified via Paystack API or valid HMAC-SHA512 signed webhooks transition payments to `completed` or applications to `admitted`.
3. **Idempotent Transitions**: Webhook and verification endpoints use database locks and transaction boundaries to prevent duplicate payments, duplicate admissions, or duplicate commission payouts.
4. **Partner System Compatibility**:
   - Existing first-touch attribution and 60-day cookie remain intact.
   - Partner commission continues to be calculated strictly from cleared tuition payments.
   - The ₦20,500 scholarship application fee does NOT generate partner referral commission.
   - Instalment deposits generate proportional commission without falsely marking a student as 100% tuition-cleared for volume tier advancement until fully settled.
5. **Bank Detail Encryption**: Instructor bank account numbers are encrypted at rest with AES-256 and only last 4 digits are surfaced in client payloads.
6. **Magic Link Token Hardening**: High-entropy tokens (32 bytes / 256 bits of cryptographically secure randomness), stored as SHA-256 hashes, single-use, 48-hour expiration, invalid after redemption, rate-limited against brute-force attacks.

---

## 7. Database Migration Strategy

A clean Drizzle migration `0009_student_admissions_and_scholarships.sql` will be created with:
- Table `student_applications`
- Table `scholarship_applications`
- Table `one_time_access_tokens`
- Table `instructor_payout_accounts`
- Table `course_pricing_configs`
- Add optional foreign keys and indexes.
- **Strict rule**: Non-destructive. No dropping of existing columns or tables. Preserves all existing users, courses, cohorts, and payments.
