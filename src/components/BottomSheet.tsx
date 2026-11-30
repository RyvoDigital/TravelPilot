import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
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
}

const ORDER: Snap[] = ['peek', 'half', 'full']

/** A glass sheet that drags with the finger and settles at one of three heights. */
export function BottomSheet({ snap, onSnap, peek, half, topGap, header, children }: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const controls = useDragControls()
  const y = useMotionValue(2000)
  const [h, setH] = useState(0)
  const ready = useRef(false)
  const reduced = useReduced()

  useLayoutEffect(() => {
    const el = wrap.current
    if (!el) return
    const measure = () => setH(el.clientHeight)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const sheetH = Math.max(0, h - rem(topGap))
  const pos: Record<Snap, number> = { full: 0, half: Math.max(0, sheetH - rem(half)), peek: Math.max(0, sheetH - rem(peek)) }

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
  }, [snap, h, peek, half, topGap])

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
      <motion.section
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
