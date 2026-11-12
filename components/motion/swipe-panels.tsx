"use client"

import {
  Children,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type TouchEvent,
} from "react"
import { cn } from "@/lib/utils"
import { haptics } from "@/hooks/use-haptics"

type TabMeta = { label: string; icon?: ReactNode }

const SPRING = "cubic-bezier(0.34, 1.42, 0.5, 1)"
const COMMIT_THRESHOLD = 64

/**
 * Two (or more) panels in a horizontal track that follows the finger,
 * sitting behind a segmented control with a sliding pill.
 * The neighbouring panel is real content, so the peek is a true preview.
 */
export function SwipePanels({
  tabs,
  children,
  className,
  initialIndex = 0,
  onIndexChange,
}: {
  tabs: TabMeta[]
  children: ReactNode
  className?: string
  initialIndex?: number
  onIndexChange?: (index: number) => void
}) {
  const panels = Children.toArray(children)
  const count = Math.max(tabs.length, panels.length)

  const [index, setIndex] = useState(initialIndex)
  const [drag, setDrag] = useState(0)
  const [dragging, setDragging] = useState(false)
  const gesture = useRef({ x: 0, y: 0, active: false, axis: null as null | "x" | "y" })
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  // Keep in sync when the URL changes the initial tab (e.g. a deep link
  // navigated to while this component is already mounted).
  useEffect(() => {
    setIndex(Math.min(Math.max(initialIndex, 0), count - 1))
  }, [initialIndex, count])

  const applyIndex = (next: number) => {
    setDrag(0)
    setIndex(next)
    onIndexChange?.(next)
  }

  const goTo = (next: number) => {
    const clamped = Math.min(Math.max(next, 0), count - 1)
    if (clamped === index) return
    haptics.tap()
    applyIndex(clamped)
  }

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) return
    const touch = event.touches[0]
    const target = event.target as HTMLElement | null
    // Screen edges belong to the OS / global back gesture, and the segmented
    // control handles its own taps. Never drag from those.
    const nearEdge =
      touch.clientX <= 30 || touch.clientX >= window.innerWidth - 30
    const blocked = !!target?.closest(
      '[data-swipe-ignore], [role="dialog"], [role="tablist"], input, textarea, select',
    )
    gesture.current = {
      x: touch.clientX,
      y: touch.clientY,
      active: !blocked && !nearEdge,
      axis: null,
    }
  }

  const onTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    const state = gesture.current
    if (!state.active) return

    const touch = event.touches[0]
    if (!touch) return

    const dx = touch.clientX - state.x
    const dy = touch.clientY - state.y

    if (!state.axis) {
      if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return
      state.axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? "x" : "y"
      if (state.axis === "x") setDragging(true)
    }

    if (state.axis !== "x") return

    const atStart = index === 0 && dx > 0
    const atEnd = index === count - 1 && dx < 0
    setDrag(atStart || atEnd ? dx * 0.28 : dx)
  }

  const onTouchEnd = () => {
    const state = gesture.current
    const wasHorizontal = state.active && state.axis === "x"
    gesture.current = { ...state, active: false, axis: null }

    if (!wasHorizontal) {
      setDrag(0)
      setDragging(false)
      return
    }

    setDragging(false)

    if (drag <= -COMMIT_THRESHOLD && index < count - 1) {
      haptics.select()
      applyIndex(index + 1)
    } else if (drag >= COMMIT_THRESHOLD && index > 0) {
      haptics.select()
      applyIndex(index - 1)
    } else {
      setDrag(0)
    }
  }

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (event.key === "ArrowRight") {
      event.preventDefault()
      goTo(i + 1)
      tabRefs.current[Math.min(i + 1, count - 1)]?.focus()
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      goTo(i - 1)
      tabRefs.current[Math.max(i - 1, 0)]?.focus()
    } else if (event.key === "Home") {
      event.preventDefault()
      goTo(0)
      tabRefs.current[0]?.focus()
    } else if (event.key === "End") {
      event.preventDefault()
      goTo(count - 1)
      tabRefs.current[count - 1]?.focus()
    }
  }

  const step = 100 / count

  return (
    <div className={cn("w-full", className)}>
      {/* Segmented control with sliding pill */}
      <div
        role="tablist"
        aria-label="გადართვა"
        className="relative grid bg-white/5 border border-white/10 p-1.5 h-14 sm:h-20 rounded-[1.5rem] sm:rounded-[2rem] w-full max-w-xl mx-auto mb-8 sm:mb-12"
        style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute top-1.5 bottom-1.5 left-1.5 rounded-[1.25rem] sm:rounded-[1.5rem] bg-amber-500 shadow-[0_8px_24px_-10px_rgba(245,158,11,0.9)]"
          style={{
            width: `calc((100% - 0.75rem) / ${count})`,
            transform: `translateX(${index * 100}%)`,
            transition: `transform 420ms ${SPRING}`,
          }}
        />
        {tabs.map((tab, i) => (
          <button
            key={tab.label}
            ref={(el) => {
              tabRefs.current[i] = el
            }}
            type="button"
            role="tab"
            id={`swipe-tab-${i}`}
            aria-selected={i === index}
            aria-controls={`swipe-panel-${i}`}
            tabIndex={i === index ? 0 : -1}
            onClick={() => goTo(i)}
            onKeyDown={(event) => onTabKeyDown(event, i)}
            className={cn(
              "relative z-10 flex items-center justify-center gap-2 rounded-[1.25rem] sm:rounded-[1.5rem] text-sm sm:text-lg font-black uppercase italic tracking-widest transition-colors duration-300",
              i === index ? "text-black" : "text-white/60 active:text-white",
            )}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Finger-following track */}
      <div
        className="overflow-hidden"
        style={{ touchAction: "pan-y" }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
      >
        <div
          className="flex items-start"
          style={{
            width: `${count * 100}%`,
            transform: `translate3d(calc(${-index * step}% + ${drag}px), 0, 0)`,
            transition: dragging ? "none" : `transform 380ms ${SPRING}`,
            willChange: "transform",
          }}
        >
          {panels.map((panel, i) => (
            <div
              key={i}
              role="tabpanel"
              id={`swipe-panel-${i}`}
              aria-labelledby={`swipe-tab-${i}`}
              aria-hidden={i !== index}
              className={cn("min-w-0 py-4", i !== index && "pointer-events-none")}
              style={{ width: `${step}%` }}
            >
              {panel}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
