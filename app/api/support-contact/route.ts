import { NextResponse } from "next/server"
import { getAdminSettings } from "@/lib/admin-settings"
import {
  resolveWhatsAppChannelUrl,
  resolveWhatsAppSupportNumber,
} from "@/lib/community-config"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const settings = await getAdminSettings()
    return NextResponse.json(
      {
        whatsappSupportNumber: resolveWhatsAppSupportNumber(settings.whatsappSupportNumber),
        whatsappChannelUrl: resolveWhatsAppChannelUrl(settings.whatsappChannelUrl),
        contactEmail: settings.contactEmail,
        supportEmail: settings.supportEmail,
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      },
    )
  } catch (error) {
    console.error("GET /api/support-contact failed:", error)
    return NextResponse.json({ error: "Failed to load support contact details" }, { status: 500 })
  }
}
