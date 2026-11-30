import { NextResponse } from "next/server"
import { authService } from "@/lib/auth"
import { getTokenFromRequest } from "@/lib/jwt"
import { admissionsDb } from "@/lib/admissions-db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const courseId = searchParams.get("courseId")
    const pathwayId = searchParams.get("pathwayId")

    if (courseId) {
      const config = await admissionsDb.getCoursePricing(courseId)
      return NextResponse.json({ success: true, config })
    }

    if (pathwayId) {
      const config = await admissionsDb.getPathwayPricing(pathwayId)
      return NextResponse.json({ success: true, config })
    }

    const configs = await admissionsDb.getAllPricingConfigs()
    return NextResponse.json({ success: true, configs })
  } catch (error: any) {
    console.error("GET admissions pricing error:", error)
    return NextResponse.json(
      { error: "Failed to fetch pricing configuration" },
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
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 })
    }

    const body = await request.json()
    const {
      courseId,
      pathwayId,
      standardPriceNgn,
      fullPaymentPriceNgn,
      instalmentTotalNgn,
      depositPercentage,
      balanceDueDays,
      allowedDeliveryModes,
      isAcceptingApplications,
    } = body

    if (!courseId && !pathwayId) {
      return NextResponse.json(
        { error: "Either courseId or pathwayId is required" },
        { status: 400 }
      )
    }

    const data = {
      standardPriceNgn: Number(standardPriceNgn || 0),
      fullPaymentPriceNgn: Number(fullPaymentPriceNgn || 0),
      instalmentTotalNgn: Number(instalmentTotalNgn || 0),
      depositPercentage: Number(depositPercentage ?? 50),
      balanceDueDays: Number(balanceDueDays ?? 30),
      allowedDeliveryModes: Array.isArray(allowedDeliveryModes) ? allowedDeliveryModes : ["online"],
      isAcceptingApplications: isAcceptingApplications ?? true,
    }

    let result = null
    if (courseId) {
      result = await admissionsDb.upsertCoursePricing(courseId, data)
    } else if (pathwayId) {
      result = await admissionsDb.upsertPathwayPricing(pathwayId, data)
    }

    return NextResponse.json({
      success: true,
      message: "Pricing configuration updated successfully",
      config: result,
    })
  } catch (error: any) {
    console.error("POST admissions pricing error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to update pricing configuration" },
      { status: 500 }
    )
  }
}
