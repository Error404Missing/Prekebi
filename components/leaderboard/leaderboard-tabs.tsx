"use client"

import type { ReactNode } from "react"
import { Swords, User } from "lucide-react"
import { SwipePanels } from "@/components/motion/swipe-panels"

const TABS = [
  { label: "კლანები", icon: <Swords className="w-4 h-4 sm:w-5 sm:h-5" /> },
  { label: "მოთამაშეები", icon: <User className="w-4 h-4 sm:w-5 sm:h-5" /> },
]

const SLUGS = ["clans", "players"]

/**
 * Leaderboard panels with URL sync: /leaderboard shows clans,
 * /leaderboard?tab=players opens the players tab directly.
 * Uses the native history API so switching tabs never refetches the page.
 */
export function LeaderboardTabs({
  initialIndex = 0,
  children,
}: {
  initialIndex?: number
  children: ReactNode
}) {
  const syncUrl = (index: number) => {
    if (typeof window === "undefined") return

    const url = new URL(window.location.href)
    if (index === 0) {
      url.searchParams.delete("tab")
    } else {
      url.searchParams.set("tab", SLUGS[index] ?? SLUGS[0])
    }

    window.history.replaceState(window.history.state, "", url.toString())
  }

  return (
    <SwipePanels
      className="space-y-8 sm:space-y-14"
      initialIndex={initialIndex}
      tabs={TABS}
      onIndexChange={syncUrl}
    >
      {children}
    </SwipePanels>
  )
}
