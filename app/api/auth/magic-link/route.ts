import { NextResponse } from "next/server"
import { admissionsDb } from "@/lib/admissions-db"
import { generateToken } from "@/lib/auth"
import { resolveAppUrl } from "@/lib/email/client"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const token = searchParams.get("token")
  const appUrl = resolveAppUrl()

  if (!token) {
    return NextResponse.redirect(`${appUrl}/login?error=missing_token`)
  }

  try {
    const result = await admissionsDb.verifyAndConsumeAccessToken({
      rawToken: token,
    })

    if (!result.valid || !result.user) {
      let errorParam = "invalid_token"
      if (result.reason === "already_used") errorParam = "token_already_used"
      if (result.reason === "expired") errorParam = "token_expired"
      return NextResponse.redirect(`${appUrl}/login?error=${errorParam}`)
    }

    const user = result.user

    // Verify admission or role gate
    let destination = "/dashboard"
    if (user.role === "student") {
      const admissionCheck = await admissionsDb.checkStudentAdmissionStatus(user.id)
      if (!admissionCheck.isAdmitted) {
        destination = "/admissions/status"
      } else {
        destination = "/dashboard"
      }
    } else if (user.role === "instructor") {
      destination = "/instructor"
    } else if (user.role === "admin") {
      destination = "/admin"
    } else if (user.role === "partner") {
      destination = "/partner"
    }

    // Issue secure JWT session token
    const jwtToken = generateToken(user as any)

    const response = NextResponse.redirect(`${appUrl}${destination}`)
    response.cookies.set("token", jwtToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days session
    })

    return response
  } catch (err) {
    console.error("Magic link processing error:", err)
    return NextResponse.redirect(`${appUrl}/login?error=server_error`)
  }
}
