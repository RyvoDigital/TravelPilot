import { useReducedMotion } from 'motion/react'

/** Springs used across the app, so motion has one voice. */
export const SPRING = { type: 'spring', duration: 0.5, bounce: 0.12 } as const
export const SPRING_SOFT = { type: 'spring', duration: 0.7, bounce: 0.08 } as const
export const SPRING_SNAP = { type: 'spring', duration: 0.32, bounce: 0.1 } as const
export const EASE_OUT = [0.23, 1, 0.32, 1] as const

export function useReduced(): boolean {
  return useReducedMotion() ?? false
}

/** Current rem size in px. Motion values are in px, layout is in rem. */
export const rem = (n: number) => n * parseFloat(getComputedStyle(document.documentElement).fontSize || '16')
