import { useEffect, useState } from 'react'

export type LayoutMode = 'framed' | 'bare'

export const simulatedIos = () => new URLSearchParams(window.location.search).get('ios') === '1'

const PHONE_H = 852
const FRAME_CHROME = 26 // bezel, top and bottom
const STAGE_MARGIN = 44

function compute(): { mode: LayoutMode; scale: number } {
  const params = new URLSearchParams(window.location.search)
  const forced = params.get('frame')
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    // iOS Safari home-screen apps
    (navigator as unknown as { standalone?: boolean }).standalone === true
  const phoneSized = window.innerWidth < 820
  const framed = !simulatedIos() && (forced === '1' || (forced !== '0' && !standalone && !phoneSized))
  if (!framed) return { mode: 'bare', scale: 1 }
  // Fit the phone to the height, and the phone plus both rails to the width.
  const byHeight = (window.innerHeight - STAGE_MARGIN) / (PHONE_H + FRAME_CHROME)
  const byWidth = window.innerWidth / (75 * 16)
  const scale = Math.max(0.5, Math.min(1.35, byHeight, byWidth))
  return { mode: 'framed', scale }
}

/**
 * Wide viewport: phone frame plus presenter rail, with the root font size scaled so the
 * phone fits the screen height. Phone-sized viewport or installed app: just the app.
 */
export function useLayoutMode(): LayoutMode {
  const [state, setState] = useState(compute)

  useEffect(() => {
    const update = () => setState(compute())
    window.addEventListener('resize', update)
    const mq = window.matchMedia('(display-mode: standalone)')
    mq.addEventListener('change', update)
    return () => {
      window.removeEventListener('resize', update)
      mq.removeEventListener('change', update)
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.style.fontSize = state.mode === 'framed' ? `${16 * state.scale}px` : ''
    root.dataset.mode = state.mode
    // ?ios=1 imitates an installed iPhone (status bar and home indicator insets), for checking layouts on a laptop.
    if (simulatedIos()) root.dataset.ios = 'sim'
  }, [state])

  return state.mode
}
