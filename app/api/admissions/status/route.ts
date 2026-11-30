import { NextResponse } from "next/server"
import { authService } from "@/lib/auth"
import { getTokenFromRequest } from "@/lib/jwt"
import { admissionsDb } from "@/lib/admissions-db"
import { getDrizzleDb } from "@/db/client"
import * as schema from "@/db/schema"
import { eq } from "drizzle-orm"

export async function GET(request: Request) {
  try {
    const token = getTokenFromRequest(request)
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await authService.getCurrentUser(token)
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const admissionInfo = await admissionsDb.checkStudentAdmissionStatus(user.id)

    let courseOrPathwayDetails = null
    if (admissionInfo.application) {
      const db = getDrizzleDb()
      if (admissionInfo.application.pathwayId) {
        const [pathway] = await db
          .select({
            id: schema.programmePathways.id,
            name: schema.programmePathways.name,
            code: schema.programmePathways.code,
            description: schema.programmePathways.description,
          })
          .from(schema.programmePathways)
          .where(eq(schema.programmePathways.id, admissionInfo.application.pathwayId))
          .limit(1)
        courseOrPathwayDetails = { type: "pathway", data: pathway }
      } else if (admissionInfo.application.courseId) {
        const [course] = await db
          .select({
            id: schema.courses.id,
            title: schema.courses.title,
            code: schema.courses.code,
            description: schema.courses.description,
            thumbnail: schema.courses.thumbnail,
          })
          .from(schema.courses)
          .where(eq(schema.courses.id, admissionInfo.application.courseId))
          .limit(1)
        courseOrPathwayDetails = { type: "course", data: course }
      }
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      ...admissionInfo,
      courseOrPathwayDetails,
    })
  } catch (error) {
    console.error("Admissions status check error:", error)
    return NextResponse.json(
      { error: "Failed to retrieve admissions status" },
      { status: 500 }
    )
  }
}
