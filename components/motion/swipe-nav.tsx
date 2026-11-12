"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { CalendarDays, ChevronLeft, Gift, Home, Users } from "lucide-react"
import { haptics } from "@/hooks/use-haptics"
import { setNavDirection } from "@/components/motion/nav-direction"

// Order of the four primary tabs in the bottom dock (with peek styling).
const TABS = [
  { href: "/", label: "მთავარი", icon: Home, tint: "rgba(59,130,246,0.38)", iconColor: "text-blue-300" },
  { href: "/schedule", label: "განრიგი", icon: CalendarDays, tint: "rgba(56,189,248,0.34)", iconColor: "text-sky-300" },
  { href: "/teams", label: "გუნდები", icon: Users, tint: "rgba(16,185,129,0.34)", iconColor: "text-emerald-300" },
  { href: "/case-opening", label: "კეისები", icon: Gift, tint: "rgba(245,158,11,0.38)", iconColor: "text-amber-300" },
]

const EDGE_ZONE = 30 // px from a screen edge that belongs to the OS
const BACK_THRESHOLD = 78 // drag distance that commits a back swipe
const TAB_THRESHOLD = 62 // drag distance that commits a tab swipe
const MAX_PEEK_RATIO = 0.6 // never drag the page more than 60% of the screen
const SPRING = "cubic-bezier(0.34, 1.42, 0.5, 1)"

function tabIndexFor(pathname: string) {
  return TABS.findIndex((tab) =>
    tab.href === "/" ? pathname === "/" : pathname === tab.href || pathname.startsWith(`${tab.href}/`),
  )
}

/** Don't hijack swipes that belong to a horizontal carousel / scroll area. */
function insideHorizontalScroller(node: HTMLElement) {
  let el: HTMLElement | null = node
  let depth = 0
  while (el && depth < 6) {
    const overflowX = window.getComputedStyle(el).overflowX
    if (
      (overflowX === "auto" || overflowX === "scroll") &&
      el.scrollWidth > el.clientWidth + 4
    ) {
      return true
    }
    el = el.parentElement
    depth += 1
  }
  return false
}

const IGNORE_SELECTOR =
  '[data-swipe-ignore], [role="dialog"], [role="alertdialog"], input, textarea, select, [contenteditable="true"], [data-no-swipe]'

type Gesture = {
  active: boolean
  x: number
  y: number
  startedAt: number
  dx: number
  axis: null | "x" | "y"
  edgeLeft: boolean
  edgeRight: boolean
  ignore: boolean
}

const idleGesture = (): Gesture => ({
  active: false,
  x: 0,
  y: 0,
  startedAt: 0,
  dx: 0,
  axis: null,
  edgeLeft: false,
  edgeRight: false,
  ignore: false,
})

type Peek = { dx: number; index: number; side: "left" | "right" }

export function SwipeNav() {
  const router = useRouter()
  const pathname = usePathname()
  const pathnameRef = useRef(pathname)
  const gesture = useRef<Gesture>(idleGesture())
  const lastSystemBackAt = useRef(0)
  const resetTimer = useRef<number | null>(null)
  const [backProgress, setBackProgress] = useState(0)
  const [peek, setPeek] = useState<Peek | null>(null)

  pathnameRef.current = pathname

  useEffect(() => {
    const isMobile = () => window.matchMedia("(max-width: 1279px)").matches

    // The page wrapper that follows the finger.
    const shell = () => document.querySelector<HTMLElement>("[data-page-shell]")

    const dragShell = (x: number) => {
      const el = shell()
      if (!el) return
      el.classList.remove("page-in", "page-in-next", "page-in-prev")
      el.style.willChange = "transform"
      el.style.transition = "none"
      el.style.transform = `translate3d(${x}px, 0, 0)`
    }

    const releaseShell = () => {
      const el = shell()
      if (!el) return
      el.style.transition = `transform 320ms ${SPRING}`
      el.style.transform = "translate3d(0, 0, 0)"

      if (resetTimer.current) window.clearTimeout(resetTimer.current)
      resetTimer.current = window.setTimeout(() => {
        el.style.transition = ""
        el.style.transform = ""
        el.style.willChange = ""
      }, 340)
    }

    const onTouchStart = (event: TouchEvent) => {
      if (!isMobile() || event.touches.length !== 1) {
        gesture.current = idleGesture()
        return
      }

      const touch = event.touches[0]
      const target = event.target as HTMLElement | null
      if (!target) return

      const blocked =
        !!target.closest?.(IGNORE_SELECTOR) || insideHorizontalScroller(target)

      setPeek(null)
      gesture.current = {
        active: true,
        x: touch.clientX,
        y: touch.clientY,
        startedAt: Date.now(),
        dx: 0,
        axis: null,
        edgeLeft: touch.clientX <= EDGE_ZONE,
        edgeRight: touch.clientX >= window.innerWidth - EDGE_ZONE,
        ignore: blocked,
      }
    }

    const onTouchMove = (event: TouchEvent) => {
      const state = gesture.current
      if (!state.active) return

      const touch = event.touches[0]
      if (!touch) return

      state.dx = touch.clientX - state.x
      const dy = touch.clientY - state.y

      if (!state.axis) {
        if (Math.abs(state.dx) < 9 && Math.abs(dy) < 9) return
        // A mostly-vertical drag belongs to scrolling, never to navigation.
        state.axis = Math.abs(state.dx) > Math.abs(dy) * 1.25 ? "x" : "y"
        if (state.axis === "y") setBackProgress(0)
      }

      if (state.axis !== "x") return

      // 1. Left-edge drag → back gesture (edge indicator only)
      if (state.edgeLeft && state.dx > 0 && !state.ignore) {
        setBackProgress(Math.min(state.dx / BACK_THRESHOLD, 1))
        return
      }

      if (state.ignore || state.edgeRight) return

      // 2. Horizontal drag → the page follows the finger and peeks at the next tab
      const index = tabIndexFor(pathnameRef.current)
      if (index === -1) return

      const targetIndex = state.dx < 0 ? index + 1 : index - 1
      const neighbour = TABS[targetIndex]

      if (!neighbour) {
        // edge of the tab bar: rubber-band, no peek
        dragShell(state.dx * 0.18)
        setPeek(null)
        return
      }

      const limit = window.innerWidth * MAX_PEEK_RATIO
      const dragged = Math.sign(state.dx) * Math.min(Math.abs(state.dx), limit)
      dragShell(dragged)
      setPeek({
        dx: Math.round(dragged),
        index: targetIndex,
        side: dragged < 0 ? "right" : "left",
      })
    }

    const finish = () => {
      const state = gesture.current
      gesture.current = idleGesture()
      setBackProgress(0)

      const hadPeek = state.axis === "x" && !state.ignore && !state.edgeLeft && !state.edgeRight
      if (hadPeek) {
        releaseShell()
        setPeek(null)
      }

      if (!state.active || state.ignore || state.axis !== "x") return

      const dx = state.dx

      // Left-edge drag → native-style back
      if (state.edgeLeft && dx > 0) {
        if (dx < BACK_THRESHOLD) return

        haptics.select()
        const startedFrom = pathnameRef.current

        // The OS gesture (iOS Safari, Android gesture nav) may already be
        // navigating back. Give it a beat; only navigate ourselves if it didn't.
        window.setTimeout(() => {
          if (Date.now() - lastSystemBackAt.current < 450) return
          if (pathnameRef.current !== startedFrom) return

          setNavDirection("prev")
          if (window.history.length > 1) router.back()
          else router.push("/")
        }, 120)
        return
      }

      if (Math.abs(dx) < TAB_THRESHOLD) return
      if (state.edgeRight) return

      const index = tabIndexFor(pathnameRef.current)
      if (index === -1) return

      if (dx < 0 && index < TABS.length - 1) {
        haptics.select()
        setNavDirection("next")
        router.push(TABS[index + 1].href)
      } else if (dx > 0 && index > 0) {
        haptics.select()
        setNavDirection("prev")
        router.push(TABS[index - 1].href)
      }
    }

    const onTouchEnd = () => finish()

    const onTouchCancel = () => {
      const state = gesture.current
      if (state.axis === "x" && !state.ignore) releaseShell()
      gesture.current = idleGesture()
      setBackProgress(0)
      setPeek(null)
    }

    // Browser/system back should also slide in from the left.
    const onPopState = () => {
      lastSystemBackAt.current = Date.now()
      setNavDirection("prev")
    }

    window.addEventListener("touchstart", onTouchStart, { passive: true })
    window.addEventListener("touchmove", onTouchMove, { passive: true })
    window.addEventListener("touchend", onTouchEnd, { passive: true })
    window.addEventListener("touchcancel", onTouchCancel, { passive: true })
    window.addEventListener("popstate", onPopState)

    return () => {
      window.removeEventListener("touchstart", onTouchStart)
      window.removeEventListener("touchmove", onTouchMove)
      window.removeEventListener("touchend", onTouchEnd)
      window.removeEventListener("touchcancel", onTouchCancel)
      window.removeEventListener("popstate", onPopState)
      if (resetTimer.current) window.clearTimeout(resetTimer.current)
      const el = shell()
      if (el) {
        el.style.transition = ""
        el.style.transform = ""
        el.style.willChange = ""
      }
    }
  }, [router])

  const meta = peek ? TABS[peek.index] : null
  const peekWidth = peek ? Math.abs(peek.dx) : 0

  return (
    <>
      {/* The neighbouring screen peeking out from under the page */}
      {peek && meta && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-y-0 z-[5] overflow-hidden xl:hidden"
          style={{
            width: peekWidth,
            left: peek.side === "left" ? 0 : undefined,
            right: peek.side === "right" ? 0 : undefined,
            background: `linear-gradient(${peek.side === "left" ? "270deg" : "90deg"}, ${meta.tint}, rgba(5,7,13,0.98) 72%)`,
            boxShadow:
              peek.side === "left"
                ? "inset -1px 0 0 rgba(255,255,255,0.14)"
                : "inset 1px 0 0 rgba(255,255,255,0.14)",
          }}
        >
          <div
            className={`flex h-full items-center gap-3 ${
              peek.side === "left" ? "pl-5 justify-start" : "pr-5 justify-end"
            }`}
          >
            <div
              className={`w-14 h-14 shrink-0 rounded-2xl ios-glass border border-white/15 flex items-center justify-center ${meta.iconColor}`}
              style={{ opacity: Math.min(1, peekWidth / 64) }}
            >
              <meta.icon className="w-6 h-6" />
            </div>
            {peekWidth > 108 && (
              <span className="text-[11px] font-black uppercase italic tracking-widest text-white/80 whitespace-nowrap">
                {meta.label}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Left-edge indicator for the back gesture */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-y-0 left-0 z-[70] flex items-center xl:hidden"
        style={{
          opacity: backProgress > 0 ? 1 : 0,
          transition: backProgress > 0 ? "none" : "opacity 180ms ease-out",
        }}
      >
        <div
          className="h-44 w-[5px] origin-left rounded-r-full bg-white/25 shadow-[0_0_18px_rgba(59,130,246,0.6)]"
          style={{
            transform: `scaleY(${0.3 + backProgress * 0.7})`,
            transition: backProgress > 0 ? "none" : `transform 220ms ${SPRING}`,
          }}
        />
        <ChevronLeft
          className="w-7 h-7 -ml-1.5 text-white/90"
          style={{
            transform: `translateX(${(1 - backProgress) * -16}px)`,
            opacity: Math.max(0, backProgress * 1.15 - 0.15),
          }}
        />
      </div>
    </>
  )
}
