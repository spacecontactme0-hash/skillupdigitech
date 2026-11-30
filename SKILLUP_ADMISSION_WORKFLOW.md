# SkillUp Digitech Academy — Student Admission Workflow & Onboarding Journey

This guide documents the step-by-step admissions workflow for students at SkillUp Digitech Academy, from public exploration to learning dashboard launch.

---

## 1. Homepage & Exploration Phase

1. **Category Distinction:**
   - **Career Readiness / Career Development:** Aimed at comprehensive career transitions (AI Engineering, Full-Stack Software Engineering, Social Media Management & Digital Marketing). These structured pathways consist of multiple curated courses, live weekly labs, capstone projects, and career mentorship.
   - **Skill Acquisition / Skill Development:** Aimed at specific, practical digital skills (e.g., Python Basics, Frontend React, Digital Marketing, Graphic Design, Video Editing). These individual courses provide immediate, targeted competency.
2. **Interactive Career Track Selector:**
   - Desktop forward navigation arrow button on the front/left side allows prospective learners to cycle through specializations.
   - Live pricing previews show the standard reference price, the 10% full-payment discount price, and the 50% deposit for instalment plans.
3. **Calls to Action:**
   - Prospective students click "Enrol in Pathway" or "Apply for Admission", which directs them to account creation or the discovery flow.

---

## 2. Account Registration & Email Verification

1. **Standardized Registration:**
   - The signup form requires:
     - **First Name** (e.g., "Nelson")
     - **Last Name** (e.g., "Nwatu")
     - **Email Address**
     - **Password**
     - **Student Category** (Adult Learner or Minor/Teen)
   - Leading and trailing whitespace is trimmed, and names are combined into the canonical full name `Nelson Nwatu`.
2. **Email Verification via OTP:**
   - Upon form submission, a 6-digit cryptographic verification code is dispatched via Brevo transactional email (`@getbrevo/brevo`).
   - The user inputs the code on `/verify-otp`.
   - **Key Behavioral Rule:** Upon successful verification, the student is **NOT** directed to the student learning dashboard (`/dashboard`). Instead, they are routed directly to `/admissions/programmes` to select their academic programme.

---

## 3. Programme & Specialization Selection (`/admissions/programmes`)

The interactive discovery portal guides the student through three distinct steps:

### Step 1: Category Selection
The student chooses between:
- **Career Readiness Pathways**
- **Individual Skill Acquisition Courses**

### Step 2: Track & Delivery Mode
- The student selects their specific pathway or course.
- Detailed curriculum modules, learning objectives, duration (weeks/months), and syllabus topics are displayed.
- The student selects their delivery arrangement:
  - **100% Live Virtual Online**
  - **Hybrid (Enugu Main Learning Centre & Online)**
  - Delivery options are validated against server-configured allowed delivery modes (`allowedDeliveryModes`).

### Step 3: Payment Option or Scholarship
The student selects their financial arrangement:
1. **Option 1: Full Payment (Discounted)**
   - Enjoy 10% tuition reduction.
   - Pay via Paystack popup/redirect.
   - Instant full admission upon payment confirmation.
2. **Option 2: 50% Instalment Plan**
   - Pay 50% deposit now.
   - Remaining 50% balance due within 30 days.
   - Instant active admission granted upon deposit confirmation, with full course access.
3. **Option 3: Scholarship Application**
   - 100% tuition coverage for qualified candidates.
   - The student completes a short motivation questionnaire:
     - Reason for applying & academic background.
     - Why SkillUp Digitech Academy?
     - Financial circumstances statement.
   - Application is submitted to the Admissions Board for review.

---

## 4. Payment & Admission Confirmation

1. **Paystack Checkout:**
   - For paid options, Paystack transaction is initialized with server-verified prices.
   - Student completes payment via card, bank transfer, or USSD.
2. **Transaction Verification (`/api/admissions/verify-payment`):**
   - Paystack transaction reference is verified server-side.
   - `student_applications` table is updated:
     - Status: `admitted` (Full) or `partially_paid` (50% Instalment).
     - Amounts cleared and outstanding balance recorded.
   - Enrolments are automatically created in `programme_enrolments` and `enrollments` for all core courses and complimentary bonuses (Basic AI 101, Basic Digital Literacy).
   - Partner referral commission is credited if the student was referred by an active partner.
3. **Admission Confirmed Notification:**
   - A Brevo transactional confirmation email is dispatched containing:
     - Student name & application reference.
     - Enrolled programme and delivery mode.
     - Payment details and receipt.
     - **Single-Use Magic Link** (`/api/auth/magic-link?token=...`) for instant 1-click dashboard entry.

---

## 5. Learning Dashboard Access

1. **Accessing via Magic Link:**
   - The student clicks the button in their admission confirmation email.
   - The magic link endpoint validates the token, marks it as used, sets a secure HTTP-only session cookie, and directs the student straight to `/dashboard`.
2. **Accessing via Standard Login:**
   - Students can log in at `/login` using their email and password.
   - Dashboard layout (`app/dashboard/layout.tsx`) verifies that their admission is active.
   - If admitted or in good standing on an instalment plan, they enter their dashboard with full access to their courses, timetable, and labs.
