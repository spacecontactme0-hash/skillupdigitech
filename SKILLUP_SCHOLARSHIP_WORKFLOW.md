# SkillUp Digitech Academy — Scholarship Application, Review & Subsidized Fee Workflow

This document details the complete end-to-end scholarship intake, evaluation, approval, fee settlement, and dashboard onboarding process.

---

## 1. Principles & Objectives

SkillUp Digitech Academy offers tuition scholarships to empower talented, ambitious youth and career changers across Africa.

### Core Policy Directives:
1. **Tuition Waiver:** Approved scholarship candidates receive a **100% waiver of standard pathway tuition** (e.g. ₦350,000 for AI Engineering or ₦300,000 for Full-Stack Software Engineering).
2. **Subsidized Seat Commitment Fee:** To confirm active attendance, reserve cohort lab capacity, and provide course workbooks and cloud resources, every approved scholarship recipient pays a standardized **₦20,500 commitment and administrative processing fee**.
3. **Strict Partner Commission Isolation:** The ₦20,500 fee is strictly an administrative processing fee and does NOT constitute tuition. It is mathematically excluded from partner commission attribution.
4. **Admission Separation:** Applying for a scholarship does NOT automatically grant learning dashboard access. The candidate must be reviewed and approved by the Admissions Board, and complete the ₦20,500 commitment fee before their learning workspace is generated.

---

## 2. Scholarship Lifecycle States

```mermaid
stateDiagram-v2
    [*] --> Submitted: Candidate completes scholarship questionnaire
    Submitted --> UnderReview: Admissions Board begins evaluation
    UnderReview --> Approved: Board approves 100% tuition award
    UnderReview --> Rejected: Application declined
    Approved --> FeePaid: Student pays ₦20,500 commitment fee
    FeePaid --> Admitted: Admission confirmed & dashboard unlocked
    Admitted --> [*]
```

### State Definitions:
- `pending_review`: Initial status upon application submission.
- `approved`: Admissions Board has reviewed and accepted the candidate. Student application status moves to `scholarship_approved`. Brevo approval notification dispatched with fee link.
- `fee_paid`: Candidate has completed payment of the ₦20,500 fee via Paystack.
- `admitted`: Final confirmed status. Programme enrolments provisioned, single-use magic link dispatched, and learning dashboard unlocked.
- `rejected`: Application was not approved. Notification dispatched with options for standard self-funded enrolment.

---

## 3. Student Application Experience

1. **Programme Selection (`/admissions/programmes`):**
   - The student chooses a Career Readiness Pathway or Skill Acquisition course.
   - Selects delivery mode (Online or Hybrid).
   - Under Payment Options, selects **Apply for Scholarship**.
2. **Questionnaire:**
   - **Motivation & Background:** Candidate explains their current educational or career background and technical curiosity.
   - **Why SkillUp Digitech Academy:** Candidate explains why they chose SkillUp and how they will contribute to the cohort.
   - **Financial Circumstances:** Candidate outlines their financial standing and why this scholarship is essential.
3. **Application Acknowledgement:**
   - Stored in `scholarship_applications` table.
   - Brevo email dispatched confirming receipt with estimated 2-3 business days review timeline.
   - Candidate viewing `/admissions/status` sees a polite status banner: *"Scholarship Application Under Review"*.

---

## 4. Administrative Evaluation (`/admin/scholarships`)

1. **Admissions Board Queue:**
   - Admin navigates to `/admin/scholarships`.
   - Filter by status (`pending_review`, `approved`, `fee_paid`, `rejected`).
   - Search by candidate name, email, or application reference.
2. **Review Dialog:**
   - Admin views the candidate's complete questionnaire responses.
   - Admin enters optional review feedback or evaluative notes.
3. **Decisions:**
   - **Approve:** Updates status to `approved`. Dispatches Brevo transactional email containing a secure link to `/admissions/scholarship-fee`.
   - **Reject:** Updates status to `rejected`. Dispatches polite rejection email.

---

## 5. Subsidized ₦20,500 Fee Payment & Magic Link Onboarding

1. **Payment Portal (`/admissions/scholarship-fee`):**
   - Candidate verifies their approved scholarship award.
   - Displays clear breakdown:
     - Tuition Award: 100% Scholarship (₦300,000+ covered).
     - Processing & Seat Commitment Fee: ₦20,500.
   - Clicking "Pay ₦20,500 via Paystack" initializes checkout via `/api/admissions/scholarship-fee/initialize`.
2. **Payment Verification (`/api/admissions/scholarship-fee/verify`):**
   - Verifies ₦20,500 transaction with Paystack.
   - Updates `scholarship_applications.status = 'fee_paid'`.
   - Updates `student_applications.status = 'admitted'`.
   - Creates active records in `programme_enrolments` and `enrollments` for all curriculum courses and bonus units.
   - Generates single-use cryptographic access token.
   - Dispatches official Brevo admission confirmation email with magic access button.
3. **Instant Dashboard Access:**
   - Candidate is redirected to `/admissions/scholarship-fee/verify` success screen.
   - Clicking "Launch Student Dashboard" authenticates the session and takes them into `/dashboard`.
