# SkillUp Digitech Academy — Dynamic Pricing Engine & Payment Rules

This document specifies the exact business rules, calculation methods, database structures, and gateway constraints governing course pricing, discounts, instalments, and partner commissions.

---

## 1. Dynamic Pricing Architecture

Every course and career pathway maintains server-side pricing rules in the `course_pricing_configs` table in Neon PostgreSQL.

### Core Pricing Fields:
- **`standard_price_ngn`:** The baseline reference tuition for the course or pathway.
- **`full_payment_price_ngn`:** The discounted tuition available when a student pays 100% upfront (typically 10% lower than standard).
- **`instalment_total_ngn`:** The total tuition when paying via instalments (equal to standard reference price).
- **`deposit_percentage`:** The percentage of the instalment total required as the initial deposit (standard: 50%).
- **`balance_due_days`:** The grace period granted to clear the outstanding balance (standard: 30 days).
- **`allowed_delivery_modes`:** Array specifying valid delivery modes (`["online"]`, `["hybrid"]`, or `["online", "hybrid"]`).

### Default Pricing Seed:

| Specialization | Type | Standard Tuition | Full Payment (10% Off) | 50% Deposit | Allowed Delivery |
|---|---|---|---|---|---|
| **AI Engineering Pathway** | Career Readiness | ₦350,000 | ₦315,000 | ₦175,000 | Online, Hybrid |
| **Full-Stack Software Engineering** | Career Readiness | ₦300,000 | ₦270,000 | ₦150,000 | Online, Hybrid |
| **Social Media & Digital Marketing** | Career Readiness | ₦200,000 | ₦180,000 | ₦100,000 | Online, Hybrid |
| **Frontend Web Development** | Skill Acquisition | ₦120,000 | ₦108,000 | ₦60,000 | Online |
| **Backend API Development** | Skill Acquisition | ₦120,000 | ₦108,000 | ₦60,000 | Online |
| **AI Automation & Workflows** | Skill Acquisition | ₦150,000 | ₦135,000 | ₦75,000 | Online |
| **Social Media Content Strategy** | Skill Acquisition | ₦80,000 | ₦72,000 | ₦40,000 | Online |
| **Video Editing & Motion Graphics** | Skill Acquisition | ₦95,000 | ₦85,500 | ₦47,500 | Online |
| **Graphic Design & Brand Identity** | Skill Acquisition | ₦75,000 | ₦67,500 | ₦37,500 | Online |
| **Digital Marketing & Growth** | Skill Acquisition | ₦90,000 | ₦81,000 | ₦45,000 | Online |

---

## 2. Payment Options & Admission State Engine

### Option 1: Full Upfront Payment (Discounted)
- **Payable Amount:** `fullPaymentPriceNgn` (10% discount).
- **Amount Paid:** `fullPaymentPriceNgn`.
- **Outstanding Balance:** `₦0`.
- **Admission Status:** `admitted` (Immediate Full Admission).
- **Course Provisioning:** Core courses and bonus courses immediately unlocked.

### Option 2: 50% Instalment Plan
- **Deposit Amount:** `Math.round(instalmentTotalNgn * (depositPercentage / 100))`.
- **Outstanding Balance:** `instalmentTotalNgn - depositAmount`.
- **Due Date:** `30 days` from deposit payment date.
- **Admission Status:** `partially_paid` (Active Admission in Good Standing).
- **Dashboard Privilege:** Students on an instalment plan receive full dashboard and learning access during the 30-day grace period.
- **Balance Clearance:** Students can settle their outstanding balance via `/admissions/status` or the dashboard payment tab. Once the balance is paid, status advances to `admitted`.

---

## 3. Financial Integrity & Zero-Trust Verification

1. **Server-Side Price Resolution:**
   - When an application is created (`POST /api/admissions/apply`), prices are queried from `course_pricing_configs`.
   - Client-supplied prices are completely ignored.
2. **Paystack Subunit Conversion:**
   - NGN amounts are converted to Kobo (`amount * 100`) when sending to Paystack.
   - Upon verification (`/transaction/verify`), gateway received amount is verified to match expected Kobo.
3. **Idempotent Webhooks & Duplicate Prevention:**
   - Transactions are checked against the `payments` table by unique `reference`.
   - Repeated callbacks or page refreshes return existing state without duplicate debit recording or double-enrolment.

---

## 4. Partner Referral Attribution Rules

1. **Clearing Tuition Payments:**
   - Cleared tuition payments (whether full payment or 50% instalment deposit) trigger partner commission processing via `processPartnerCommissionForPayment(paymentId)`.
   - Partner attribution operates on a **60-day first-touch referral window** with lifetime binding upon email verification.
   - Marginal brackets apply based on calendar-month qualifying student count:
     - Bracket 1 (1–10 students): 10%
     - Bracket 2 (11–30 students): 12.5%
     - Bracket 3 (31+ students): 15%
   - For 50% instalment deposits, commission is paid proportionally on the cleared deposit without incrementing the qualifying student count until 100% tuition is cleared.
2. **Strict Scholarship Fee Exclusion:**
   - **MANDATORY RULE:** The ₦20,500 scholarship application fee is an administrative processing fee, NOT tuition.
   - It is strictly **excluded** from partner commission calculation.
