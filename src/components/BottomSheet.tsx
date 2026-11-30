import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { animate, motion, useDragControls, useMotionValue } from 'motion/react'
import { rem, useReduced } from '../lib/useReduced'

export type Snap = 'peek' | 'half' | 'full'

interface Props {
  snap: Snap
  onSnap: (s: Snap) => void
  /** Visible height at each resting point, in rem. Full is measured from the top gap. */
  peek: number
  half: number
  topGap: number
  header: ReactNode
  children: ReactNode
  /**
   * Keep the scrolling content clear of the floating tab bar: it fades out just above
   * the bar at every sheet height, instead of sliding underneath it.
   */
  clearTabs?: boolean
  /** With clearTabs: size the half height so the content down to this element is fully visible above the tab bar. */
  halfTo?: HTMLElement | null
  /** Reports the half height actually used, in rem. */
  onHalf?: (rem: number) => void
}

const ORDER: Snap[] = ['peek', 'half', 'full']
/** Length of the fade above the tab bar, in rem. */
const FADE = 0.85

/** A glass sheet that drags with the finger and settles at one of three heights. */
export function BottomSheet({ snap, onSnap, peek, half, topGap, header, children, clearTabs = false, halfTo, onHalf }: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const section = useRef<HTMLElement>(null)
  const head = useRef<HTMLDivElement>(null)
  const probe = useRef<HTMLDivElement>(null)
  const [floor, setFloor] = useState(0)
  const [fit, setFit] = useState(0)
  const controls = useDragControls()
  const y = useMotionValue(2000)
  const [h, setH] = useState(0)
  const ready = useRef(false)
  const reduced = useReduced()

  useLayoutEffect(() => {
    const el = wrap.current
    if (!el) return
    const measure = () => {
      setH(el.clientHeight)
      setFloor(probe.current?.offsetHeight ?? 0)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // How tall the sheet must stand for the halfTo element to sit fully above the tab bar.
  useLayoutEffect(() => {
    const el = halfTo
    const sec = section.current
    if (!clearTabs || !el || !sec) return
    const measure = () => {
      if (!el.isConnected) return
      // Layout position inside the sheet, ignoring any transform an animation has applied.
      let bottom = el.offsetHeight
      let node: HTMLElement | null = el
      while (node && node !== sec) {
        bottom += node.offsetTop
        node = node.offsetParent as HTMLElement | null
      }
      // Room for the fade that sits between the content and the tab bar.
      setFit(Math.ceil(bottom + rem(FADE + 0.2) + floor))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    if (head.current) ro.observe(head.current)
    // Anything appearing above the element (a replan card, say) moves it, so watch the content too.
    const content = scroller.current?.firstElementChild
    if (content) ro.observe(content)
    return () => ro.disconnect()
  }, [clearTabs, halfTo, floor, h])

  const sheetH = Math.max(0, h - rem(topGap))
  const halfPx = clearTabs && halfTo && fit > rem(peek) ? Math.min(fit, sheetH) : rem(half)
  const pos: Record<Snap, number> = { full: 0, half: Math.max(0, sheetH - halfPx), peek: Math.max(0, sheetH - rem(peek)) }

  useEffect(() => {
    if (h) onHalf?.(Math.round((halfPx / rem(1)) * 4) / 4)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [halfPx, h])

  // Fade the content out above the tab bar. The cut follows the sheet as it moves.
  const mask = useCallback(() => {
    const el = scroller.current
    if (!el || !clearTabs || !h) return
    const cut = Math.max(0, h - floor - (rem(topGap) + y.get() + (head.current?.offsetHeight ?? 0)))
    const img = `linear-gradient(180deg, #000 ${Math.max(0, cut - rem(FADE)).toFixed(1)}px, transparent ${cut.toFixed(1)}px)`
    el.style.maskImage = img
    el.style.setProperty('-webkit-mask-image', img)
  }, [clearTabs, floor, h, topGap, y])

  useLayoutEffect(() => {
    mask()
    return y.on('change', mask)
  }, [mask, y])

  useEffect(() => {
    if (!h) return
    if (!ready.current) {
      ready.current = true
      y.jump(reduced ? pos[snap] : sheetH)
    }
    const c = animate(y, pos[snap], reduced ? { duration: 0 } : { type: 'spring', duration: 0.55, bounce: 0.14 })
    if (snap !== 'full') scroller.current?.scrollTo({ top: 0 })
    return () => c.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snap, h, peek, halfPx, topGap])

  const settle = (velocity: number) => {
    // Project where the sheet would coast to, then pick the nearest resting point.
    const projected = y.get() + velocity * 0.18
    let best: Snap = 'half'
    for (const s of ORDER) if (Math.abs(pos[s] - projected) < Math.abs(pos[best] - projected)) best = s
    if (best === snap) animate(y, pos[best], { type: 'spring', duration: 0.5, bounce: 0.14 })
    else onSnap(best)
  }

  return (
    <div ref={wrap} className="pointer-events-none absolute inset-0 z-20">
      {/* Measures where the top of the floating tab bar sits, plus a little air. */}
      <div ref={probe} aria-hidden className="absolute bottom-0 w-0" style={{ height: 'calc(max(var(--safe-bottom), 0.75rem) + 4.125rem)' }} />
      <motion.section
        ref={section}
        drag="y"
        dragControls={controls}
        dragListener={false}
        dragMomentum={false}
        dragElastic={0.06}
        dragConstraints={{ top: 0, bottom: pos.peek }}
        onDragEnd={(_, info) => settle(info.velocity.y)}
        style={{ y, height: sheetH || undefined, top: `${topGap}rem` }}
        className="glass pointer-events-auto absolute inset-x-0 flex flex-col rounded-t-[2rem]"
      >
        <div
          ref={head}
          onPointerDown={(e) => controls.start(e)}
          className="shrink-0 cursor-grab touch-none active:cursor-grabbing"
        >
          <button
            type="button"
            aria-label="Resize the plan sheet"
            onClick={() => onSnap(snap === 'full' ? 'half' : snap === 'half' ? 'full' : 'half')}
            className="mx-auto block px-6 pb-2 pt-2.5"
          >
            <span className="block h-[0.3125rem] w-9 rounded-full bg-ink/15" />
          </button>
          {header}
        </div>
        <div
          ref={scroller}
          onWheel={(e) => {
            if (snap !== 'full' && e.deltaY > 4) onSnap('full')
          }}
          onPointerDown={(e) => {
            if (snap !== 'full') controls.start(e)
          }}
          className={`no-scrollbar min-h-0 flex-1 overscroll-contain ${snap === 'full' ? 'overflow-y-auto' : 'touch-none overflow-hidden'}`}
        >
          {children}
        </div>
      </motion.section>
    </div>
  )
}
