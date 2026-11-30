import { NextResponse } from "next/server"
import { z } from "zod"
import { authService } from "@/lib/auth"
import { getTokenFromRequest } from "@/lib/jwt"
import { admissionsDb } from "@/lib/admissions-db"

const bankAccountSchema = z.object({
  bankName: z.string().min(2, "Bank name is required"),
  bankCode: z.string().min(3, "Bank code is required"),
  accountName: z.string().min(3, "Account name is required"),
  accountNumber: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Account number must be a valid 10-digit NUBAN number"),
})

export async function GET(request: Request) {
  try {
    const token = getTokenFromRequest(request)
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await authService.getCurrentUser(token)
    if (!user || (user.role !== "instructor" && user.role !== "admin")) {
      return NextResponse.json({ error: "Forbidden: Instructor access required" }, { status: 403 })
    }

    const account = await admissionsDb.getInstructorPayoutAccount(user.id)

    return NextResponse.json({
      success: true,
      account,
    })
  } catch (error: any) {
    console.error("GET instructor bank account error:", error)
    return NextResponse.json(
      { error: "Failed to fetch bank account details" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const token = getTokenFromRequest(request)
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await authService.getCurrentUser(token)
    if (!user || user.role !== "instructor") {
      return NextResponse.json({ error: "Forbidden: Instructor access required" }, { status: 403 })
    }

    const body = await request.json()
    const parsed = bankAccountSchema.safeParse(body)

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "Invalid bank details"
      return NextResponse.json({ error: firstError }, { status: 400 })
    }

    const { bankName, bankCode, accountName, accountNumber } = parsed.data

    const updated = await admissionsDb.upsertInstructorPayoutAccount({
      instructorId: user.id,
      bankName,
      bankCode,
      accountName,
      plainAccountNumber: accountNumber,
    })

    return NextResponse.json({
      success: true,
      message: "Bank payout details saved securely with AES-256 encryption.",
      account: {
        bankName: updated.bankName,
        accountName: updated.accountName,
        accountNumberLast4: updated.accountNumberLast4,
        maskedAccountNumber: `•••• ${updated.accountNumberLast4}`,
        verificationStatus: updated.verificationStatus,
      },
    })
  } catch (error: any) {
    console.error("POST instructor bank account error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to update bank details" },
      { status: 500 }
    )
  }
}
