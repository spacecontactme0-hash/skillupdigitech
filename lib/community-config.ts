/**
 * Centralized WhatsApp Community & Support Contact Helpers
 * Isomorphic — safe in Client Components, Server Components, Route Handlers, and email templates.
 */

export const DEFAULT_WHATSAPP_SUPPORT_NUMBER = "08159108862"
export const DEFAULT_WHATSAPP_CHANNEL_URL =
  "https://whatsapp.com/channel/0029VbEIQmJ5Ui2awXZZ9y0T"

export type WhatsAppSupportConfig = {
  whatsappSupportNumber: string
  whatsappChannelUrl: string
}

/**
 * Normalizes a phone/WhatsApp number into international digits suitable for https://wa.me/<digits>.
 * Converts local Nigerian 08... / 09... / 07... 11-digit numbers to 234... automatically.
 */
export function toWhatsAppDigits(rawPhone?: string | null): string {
  const cleaned = (rawPhone || DEFAULT_WHATSAPP_SUPPORT_NUMBER).replace(/[^\d+]/g, "")
  if (!cleaned) {
    return toWhatsAppDigits(DEFAULT_WHATSAPP_SUPPORT_NUMBER)
  }

  if (cleaned.startsWith("+")) {
    return cleaned.slice(1)
  }

  if (cleaned.startsWith("0") && cleaned.length === 11) {
    return `234${cleaned.slice(1)}`
  }

  return cleaned
}

export function buildWhatsAppChatUrl(rawPhone?: string | null, prefillMessage?: string): string {
  const digits = toWhatsAppDigits(rawPhone)
  const base = `https://wa.me/${digits}`
  if (prefillMessage && prefillMessage.trim()) {
    return `${base}?text=${encodeURIComponent(prefillMessage.trim())}`
  }
  return base
}

export function buildTelUrl(rawPhone?: string | null): string {
  const digits = toWhatsAppDigits(rawPhone)
  return `tel:+${digits}`
}

export function resolveWhatsAppSupportNumber(rawPhone?: string | null): string {
  const trimmed = rawPhone?.trim()
  return trimmed && trimmed.length >= 7 ? trimmed : DEFAULT_WHATSAPP_SUPPORT_NUMBER
}

export function resolveWhatsAppChannelUrl(rawUrl?: string | null): string {
  const trimmed = rawUrl?.trim()
  return trimmed && /^https?:\/\//i.test(trimmed) ? trimmed : DEFAULT_WHATSAPP_CHANNEL_URL
}
