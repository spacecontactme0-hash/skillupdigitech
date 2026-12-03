"use client"

import { ExternalLink, MessageCircle, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useSupportContact } from "@/hooks/use-support-contact"
import { buildWhatsAppChatUrl } from "@/lib/community-config"
import { cn } from "@/lib/utils"

interface WhatsAppCommunityCardProps {
  title?: string
  description?: string
  compact?: boolean
  tone?: "light" | "dark"
  className?: string
}

export function WhatsAppCommunityCard({
  title = "Join Our Community on WhatsApp",
  description = "Follow the SkillUp-Digitech channel on WhatsApp for cohort updates, announcements, and onboarding news — or chat with support if you need help.",
  compact = false,
  tone = "light",
  className,
}: WhatsAppCommunityCardProps) {
  const { whatsappSupportNumber, whatsappChannelUrl } = useSupportContact()
  const supportChatUrl = buildWhatsAppChatUrl(
    whatsappSupportNumber,
    "Hello SkillUp Support, I need help with my SkillUp Digitech Academy onboarding.",
  )

  const isDark = tone === "dark"

  return (
    <div
      className={cn(
        "rounded-2xl border text-left",
        isDark
          ? "border-[#D6FFF6]/25 bg-white/5 text-white"
          : "border-[#0A5C4A]/20 bg-[#D6FFF6]/35 text-[#150C33]",
        compact ? "p-4 space-y-3" : "p-5 space-y-3.5",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
            isDark ? "bg-[#D6FFF6] text-[#150C33]" : "bg-[#0A5C4A] text-white",
          )}
        >
          <Users className="h-4 w-4" />
        </span>
        <div className="min-w-0 space-y-1">
          <p className={cn("font-display font-bold", compact ? "text-xs sm:text-sm" : "text-sm")}>
            {title}
          </p>
          <p className={cn("leading-relaxed", compact ? "text-[11px] sm:text-xs" : "text-xs", isDark ? "text-white/75" : "text-[#5B5274]")}>
            {description}
          </p>
        </div>
      </div>

      <div className={cn("flex flex-col gap-2 sm:flex-row sm:flex-wrap")}>
        <Button
          type="button"
          size="sm"
          asChild
          className={cn(
            "rounded-xl font-semibold",
            isDark
              ? "bg-[#D6FFF6] text-[#150C33] hover:bg-[#bcf9eb]"
              : "bg-[#0A5C4A] text-white hover:bg-[#084a3b]",
          )}
        >
          <a href={whatsappChannelUrl} target="_blank" rel="noreferrer">
            <Users className="h-3.5 w-3.5" />
            Join Our Community
            <ExternalLink className="h-3 w-3" />
          </a>
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          asChild
          className={cn(
            "rounded-xl font-semibold",
            isDark
              ? "border-white/25 bg-transparent text-white hover:bg-white/10"
              : "border-[#231651]/25 bg-white text-[#231651] hover:bg-[#F3EFFA]",
          )}
        >
          <a href={supportChatUrl} target="_blank" rel="noreferrer">
            <MessageCircle className="h-3.5 w-3.5" />
            Need help? Chat with support ({whatsappSupportNumber})
          </a>
        </Button>
      </div>
    </div>
  )
}
