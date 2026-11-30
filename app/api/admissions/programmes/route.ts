import { NextResponse } from "next/server"
import { programmesDb } from "@/lib/programmes-db"
import { admissionsDb } from "@/lib/admissions-db"
import { getDB } from "@/lib/db"

export async function GET() {
  try {
    const [programmes, rawCourses, allPricing] = await Promise.all([
      programmesDb.getProgrammes(),
      getDB().getAllCourses(),
      admissionsDb.getAllPricingConfigs(),
    ])

    // Index pricing by courseId and pathwayId
    const coursePricingMap = new Map<string, any>()
    const pathwayPricingMap = new Map<string, any>()
    for (const p of allPricing) {
      if (p.courseId) coursePricingMap.set(p.courseId, p)
      if (p.pathwayId) pathwayPricingMap.set(p.pathwayId, p)
    }

    // Enrich programmes with pathways and courses
    const enrichedProgrammes = await Promise.all(
      programmes.map(async (prog) => {
        const pathways = await programmesDb.getPathways(prog.id)
        const enrichedPathways = await Promise.all(
          pathways.map(async (pw) => {
            const pwCourses = await programmesDb.getProgrammeCourses(prog.id, pw.id)
            const pricing = pathwayPricingMap.get(pw.id) || {
              standardPriceNgn: 220000,
              fullPaymentPriceNgn: 150000,
              instalmentTotalNgn: 160000,
              depositPercentage: 50,
              balanceDueDays: 30,
              allowedDeliveryModes: ["online", "hybrid"],
            }
            return {
              id: pw.id,
              code: pw.code,
              name: pw.name,
              description: pw.description,
              targetOutcomes: pw.targetOutcomes,
              pricing,
              courses: pwCourses,
            }
          }),
        )

        const progCourses = await programmesDb.getProgrammeCourses(prog.id)
        return {
          id: prog.id,
          code: prog.code,
          name: prog.name,
          type: prog.type,
          description: prog.description,
          allowedDeliveryModes: prog.allowedDeliveryModes,
          pathways: enrichedPathways,
          directCourses: progCourses.filter((c) => !c.pathwayId),
        }
      }),
    )

    // Enrich individual courses for Skill Acquisition
    const enrichedCourses = rawCourses.map((c) => {
      const pricing = coursePricingMap.get(c.id) || {
        standardPriceNgn: c.isFoundationCourse ? 0 : 80000,
        fullPaymentPriceNgn: c.isFoundationCourse ? 0 : 50000,
        instalmentTotalNgn: c.isFoundationCourse ? 0 : 60000,
        depositPercentage: 50,
        balanceDueDays: 30,
        allowedDeliveryModes: ["online"],
      }

      return {
        id: c.id,
        code: c.code,
        title: c.title,
        slug: c.slug,
        category: c.category,
        level: c.level,
        description: c.description,
        overview: c.overview,
        thumbnail: c.thumbnail,
        totalDuration: c.totalDuration,
        isFoundationCourse: c.isFoundationCourse,
        modules: (c.modules || []).map((m) => ({
          id: m.id,
          title: m.title,
          order: m.order,
          lessons: (m.lessons || []).map((l) => ({
            id: l.id,
            title: l.title,
            type: l.type,
            duration: l.duration,
            isFree: l.isFree,
            content: l.content,
          })),
        })),
        pricing,
      }
    })

    return NextResponse.json({
      success: true,
      programmes: enrichedProgrammes,
      courses: enrichedCourses,
    })
  } catch (error) {
    console.error("Failed to load admissions programmes:", error)
    return NextResponse.json(
      { error: "Failed to load programme data." },
      { status: 500 },
    )
  }
}
