"use client"

import { useEffect, useState } from "react"
import {
  DEFAULT_WHATSAPP_CHANNEL_URL,
  DEFAULT_WHATSAPP_SUPPORT_NUMBER,
  resolveWhatsAppChannelUrl,
  resolveWhatsAppSupportNumber,
  type WhatsAppSupportConfig,
} from "@/lib/community-config"

const DEFAULT_CONFIG: WhatsAppSupportConfig = {
  whatsappSupportNumber: DEFAULT_WHATSAPP_SUPPORT_NUMBER,
  whatsappChannelUrl: DEFAULT_WHATSAPP_CHANNEL_URL,
}

export function useSupportContact() {
  const [config, setConfig] = useState<WhatsAppSupportConfig>(DEFAULT_CONFIG)

  useEffect(() => {
    let cancelled = false

    fetch("/api/support-contact", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return
        setConfig({
          whatsappSupportNumber: resolveWhatsAppSupportNumber(data.whatsappSupportNumber),
          whatsappChannelUrl: resolveWhatsAppChannelUrl(data.whatsappChannelUrl),
        })
      })
      .catch(() => {
        // Keep safe defaults if request fails
      })

    return () => {
      cancelled = true
    }
  }, [])

  return config
}
