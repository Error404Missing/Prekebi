"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import { takeNavDirection } from "@/components/motion/nav-direction"

/**
 * Animates page content on route change, like a native app push.
 * Only opacity + a small translate are animated, and the final keyframe
 * resets the transform, so `position: fixed` children are unaffected
 * once the transition settles.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const direction = takeNavDirection()

    el.classList.remove("page-in", "page-in-next", "page-in-prev")
    // force reflow so the animation can restart on the same element
    void el.offsetWidth
    el.classList.add(
      direction === "next" ? "page-in-next" : direction === "prev" ? "page-in-prev" : "page-in",
    )
  }, [pathname])

  return (
    <div ref={ref} data-page-shell className="page-in">
      {children}
    </div>
  )
}
