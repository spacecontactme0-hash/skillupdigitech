# SkillUp Digitech Academy — Administrator Course & Admissions Management Guide

This operational manual documents administrator controls across course curriculum, dynamic pricing configurations, student applications, scholarships, and payment tracking.

---

## 1. Course Pricing & Delivery Mode Configuration

### Route: `/admin/courses/[courseId]/edit`
Administrators can configure the pricing structure and intake modes for any course:

1. **Standard Reference Tuition (₦):**
   - The official baseline cost of the course.
   - Example: ₦120,000 for Frontend Web Development.
2. **Full-Payment Discounted Price (₦):**
   - Discounted tuition applied when learners pay in full upfront.
   - Defaults to a 10% discount (e.g., ₦108,000).
3. **Instalment Total (₦):**
   - The total tuition applied over instalment schedules (defaults to standard price).
4. **Deposit Percentage (%):**
   - Initial minimum deposit percentage required to unlock active admission standing (default: 50%).
5. **Allowed Delivery Modes:**
   - **100% Online Only:** Course is delivered strictly via live virtual classrooms and video labs.
   - **Hybrid Only:** Course requires in-person presence at the Enugu Main Learning Centre with accompanying digital lab access.
   - **Both Online & Hybrid:** Learners can choose their preferred arrangement during onboarding.
6. **Application Intake Toggle:**
   - Enable or disable new student applications for this course without unpublishing the curriculum preview.

---

## 2. Student Applications Management

### Route: `/admin/applications`
Central ledger of all student admissions intake across SkillUp programmes:

1. **Intake Metrics:**
   - Total Applications
   - Fully Admitted Students
   - Active Instalment Students (Partially Paid)
   - Pending Payment
   - Scholarship Track Applicants
2. **Filters & Searches:**
   - Search by student name, email, or application reference (`SKU-APP-YYYY-XXXXXX`).
   - Filter by Admission Status (`admitted`, `partially_paid`, `payment_pending`, `scholarship_pending`, `scholarship_approved`, `rejected`).
   - Filter by Payment Option (`full`, `instalment`, `scholarship`).
3. **Operational Actions:**
   - **Direct Admit:** Authorize an applicant for immediate active admission (e.g. for sponsored students or offline bank payments).
   - **Cohort Assignment:** Assign applicants to specific scheduled cohorts.

---

## 3. Scholarship Evaluation & Review Board

### Route: `/admin/scholarships`
Operational command center for evaluating candidate scholarship submissions:

1. **Candidate Review Queue:**
   - View student motivation, background, why they chose SkillUp, and stated financial need.
2. **Actions:**
   - **Approve:**
     - Moves scholarship status to `approved` and student application to `scholarship_approved`.
     - Automatically dispatches a Brevo transactional notification containing a payment link to the subsidized ₦20,500 commitment fee.
   - **Reject:**
     - Moves status to `rejected` and sends a notification with options for standard tuition enrolment.
3. **Audit Trail:**
   - All reviews record the reviewing admin's ID, decision timestamp, and evaluative notes.

---

## 4. Payment Monitoring & Balance Tracking

### Route: `/admin/payments`
Unified financial oversight of Paystack transactions:

1. **Enriched Columns:**
   - **Reference:** Gateway reference code and linked student application reference.
   - **Student / Customer:** Candidate name and verified email address.
   - **Track / Courses:** Enrolled pathway or course titles.
   - **Delivery & Plan:** Online vs. Hybrid badge and payment arrangement (Full, Instalment, Scholarship).
   - **Amount Paid:** Net cleared amount received.
   - **Outstanding Balance:** Live balance due with badge indicators for pending instalments.
   - **Status & Date:** Real-time transaction state and clearance timestamp.
2. **Reconciliation & Refunds:**
   - View automated partner referral commission allocations.
   - Issue refunds through Paystack API integration with automated ledger reversals.
