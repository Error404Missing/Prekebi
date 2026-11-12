/**
 * Remembers which way the last navigation went so the page transition
 * can slide from the right direction (next vs. back).
 */
export type NavDirection = "next" | "prev"

let pending: NavDirection | null = null

export function setNavDirection(direction: NavDirection | null) {
  pending = direction
}

export function takeNavDirection(): NavDirection | null {
  const direction = pending
  pending = null
  return direction
}
