# SkillUp Digitech Academy — Dashboard Access Security, Admission Gates & Encryption

This document outlines the security architecture protecting student and instructor workspaces, session management, and sensitive financial records.

---

## 1. Student Dashboard Admission Gate

### Threat Model & Vulnerability Addressed:
Previously, verifying an email OTP automatically routed student users to `/dashboard` or auto-enrolled them in learning materials before payment or admissions approval.

### Enforced Protection Architecture:
1. **Server Guard (`/api/admissions/status`):**
   - Resolves student session from HttpOnly cookie.
   - Evaluates admission standing via `admissionsDb.checkStudentAdmissionStatus(studentId)`:
     - `admitted` (Full tuition paid or scholarship fee paid) -> **Access Allowed**.
     - `partially_paid` (50% instalment deposit cleared within 30-day grace period) -> **Access Allowed**.
     - `legacy_enrolled` (Pre-existing enrolled students from earlier cohorts) -> **Access Allowed**.
     - `payment_pending`, `scholarship_pending`, `scholarship_approved`, `no_application` -> **Access Blocked**.
2. **Client Route Guard (`app/dashboard/layout.tsx`):**
   - Intercepts student access before dashboard rendering.
   - If not in admitted standing, immediately redirects the browser to `/admissions/status`.
   - Unadmitted students are presented with their current intake status (e.g. pending payment with Paystack continuation button, or scholarship under review message).

---

## 2. Instructor Onboarding & Faculty Gate

1. **Role Gated Layout (`app/instructor/layout.tsx`):**
   - Checks `user.status` and `(user.instructorProfile as any)?.approvalStatus`.
   - When an instructor signs up and verifies email, their status is `pending`.
   - Unapproved instructors attempting to access `/instructor` see an official onboarding notice:
     - *"Instructor Profile Received & Under Review"*
     - Informs them that the Academic Director evaluates faculty submissions within 2-3 business days.
   - Unlocks automatically once marked as `approved` by an Administrator.

---

## 3. Cryptographic One-Time Access Tokens (Magic Links)

1. **Architecture:**
   - Single-use access tokens are generated using 32 cryptographically secure random bytes (`crypto.randomBytes(32)`).
   - Stored in `one_time_access_tokens` as SHA-256 hashes (`tokenHash`).
   - Plaintext tokens are included exclusively in the recipient's Brevo transactional email (`/api/auth/magic-link?token=...`).
2. **Atomic Invalidation:**
   - When visited, the endpoint computes the SHA-256 hash and queries the database.
   - Validates that `used_at IS NULL` and `expires_at > NOW()`.
   - Atomically executes `UPDATE one_time_access_tokens SET used_at = NOW() WHERE token_hash = ...`.
   - Re-use attempts fail immediately, redirecting to `/login?error=token_already_used`.
3. **Session Cookie Issuance:**
   - Once validated, an HttpOnly, SameSite=Lax, Secure session cookie is issued for 7 days, and the user is redirected into their workspace without typing a password.

---

## 4. Remember Me Persistent Sessions

1. **Duration Matrix:**
   - **Standard Session:** `24 hours` (`86,400` seconds).
   - **Remember Me Session:** `30 days` (`2,592,000` seconds).
2. **Security Controls:**
   - Set as `httpOnly: true` (inaccessible to client JavaScript, preventing XSS token harvesting).
   - `sameSite: "lax"` (mitigating CSRF).
   - `secure: true` in production environments (HTTPS transmission only).
   - Tokens are NEVER stored in localStorage, sessionStorage, or client Zustand stores.

---

## 5. Bank Account Encryption Vault (AES-256-GCM)

1. **Field Encryption:**
   - In `instructor_payout_accounts`, the instructor's 10-digit NUBAN account number is encrypted using AES-256-GCM with a secret encryption key derived from environment variables.
   - The column `account_number_encrypted` stores the ciphertext and authentication tag.
   - The column `account_number_last4` stores only the last 4 digits (e.g. `4521`).
2. **Zero Plaintext Leakage:**
   - The API `GET /api/instructor/bank-account` returns only `maskedAccountNumber` (`•••• 4521`).
   - Plaintext numbers are never transmitted back to the client or written to log files.
