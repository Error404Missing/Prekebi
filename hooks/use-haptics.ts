/**
 * Tiny haptic feedback helper.
 * Android (Chrome/WebView) supports navigator.vibrate, iOS Safari ignores it silently,
 * so the call is always safe and never throws.
 */
export function hapticTap(pattern: number | number[] = 8) {
  if (typeof window === "undefined") return
  const nav = window.navigator as Navigator & { vibrate?: (p: number | number[]) => boolean }
  if (typeof nav.vibrate !== "function") return
  try {
    nav.vibrate(pattern)
  } catch {
    /* haptics unavailable — ignore */
  }
}

export const haptics = {
  tap: () => hapticTap(8),
  select: () => hapticTap([6, 30, 6]),
  success: () => hapticTap([10, 40, 18]),
  warn: () => hapticTap([24, 60, 24]),
}
