"use client"

import React, { useEffect, useState } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { BannedScreen } from "@/components/banned-screen"

export function AuthShieldClient({ children }: { children: React.ReactNode }) {
  const [bannedInfo, setBannedInfo] = useState<{ isBanned: boolean; reason?: string; until?: string } | null>(null)
  const supabase = createBrowserClient()

  useEffect(() => {
    async function checkBan() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data: profile } = await supabase
          .from("profiles")
          .select("is_banned, ban_reason, ban_until")
          .eq("id", user.id)
          .single()

        if (profile?.is_banned) {
          if (!profile.ban_until || new Date(profile.ban_until) > new Date()) {
            setBannedInfo({
              isBanned: true,
              reason: profile.ban_reason,
              until: profile.ban_until,
            })
          }
        }
      } catch (err) {
        console.warn("Client auth shield check Exception:", err)
      }
    }

    checkBan()
  }, [supabase])

  if (bannedInfo?.isBanned) {
    return <BannedScreen reason={bannedInfo.reason} until={bannedInfo.until} />
  }

  return <>{children}</>
}
