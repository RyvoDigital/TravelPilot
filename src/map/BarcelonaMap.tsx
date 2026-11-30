import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { animate, AnimatePresence, motion, useMotionValue, type MotionValue } from 'motion/react'
import { Bed } from '@phosphor-icons/react'
import type { Plan, StopId } from '../data/types'
import { HOTEL, STOPS } from '../data/stops'
import { legsPath, MAP, onLeg, routeLegs, toWorld, type Leg, type XY } from './geometry'
import { rem, SPRING, useReduced } from '../lib/useReduced'

interface Camera {
  s: number
  tx: number
  ty: number
}

interface Insets {
  top: number
  bottom: number
  left?: number
  right?: number
}

interface Props {
  plan: Plan
  /** Space to keep clear, in rem (header above, sheet below). */
  insets: Insets
  /** Route colour: the group plan is ocean, comparisons are slate. */
  tone?: 'plan' | 'compare'
  /** Minutes from midnight. Shows the group's live position. */
  now?: number
  /** Hide the route and stop numbers, to show the pool of places on its own. */
  placesOnly?: boolean
  /** Stops to keep in view. Defaults to the plan's own stops. */
  frame?: StopId[]
  /** Draw the route fast, for flicking through candidates. */
  quick?: boolean
  onStop?: (id: StopId) => void
  className?: string
  children?: ReactNode
}

const LABEL_SIDE: Record<StopId, 'left' | 'right' | 'top' | 'bottom'> = {
  gothic: 'bottom',
  boqueria: 'left',
  tapas: 'right',
  picasso: 'top',
  rooftop: 'right',
  sagrada: 'left',
  guell: 'left',
  beach: 'right',
}

const BaseMap = memo(function BaseMap() {
  return (
    <>
      {/* Shallows: soft bands that hug the coast */}
      <path d={MAP.coast} fill="none" stroke="var(--map-shallow-1)" strokeWidth={900} strokeLinejoin="round" />
      <path d={MAP.coast} fill="none" stroke="var(--map-shallow-2)" strokeWidth={420} strokeLinejoin="round" />
      <path d={MAP.breakwater} fill="none" stroke="var(--map-land)" strokeWidth={26} strokeLinecap="round" />
      {MAP.piers.map((d) => (
        <path key={d} d={d} fill="var(--map-land)" />
      ))}
      <path d={MAP.land} fill="var(--map-land)" />
      {MAP.beaches.map((d) => (
        <path key={d} d={d} fill="none" stroke="var(--map-sand)" strokeWidth={84} strokeLinecap="round" />
      ))}
      {MAP.parks.map((d) => (
        <path key={d} d={d} fill="var(--map-park)" />
      ))}
      <path d={MAP.ciutadella} fill="var(--map-park)" stroke="var(--map-park)" strokeWidth={50} strokeLinejoin="round" />
      <path d={MAP.blocks} fill="var(--map-block)" />
      <path d={MAP.yards} fill="var(--map-yard)" />
      <path d={MAP.uptown} fill="var(--map-block)" />
      <path d={MAP.gracia} fill="var(--map-old)" />
      <path d={MAP.pobleSec} fill="var(--map-block)" />
      <path d={MAP.oldTown} fill="var(--map-old)" />
      <path d={MAP.barceloneta} fill="var(--map-old)" />
      <path d={MAP.sagradaBlock} fill="var(--map-landmark)" stroke="var(--map-landmark)" strokeWidth={14} strokeLinejoin="round" />
      {MAP.avenues.map((a) => (
        <path key={a.d} d={a.d} fill="none" stroke="var(--map-land)" strokeWidth={a.w} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {MAP.lanes.map((a) => (
        <path key={a.d} d={a.d} fill="none" stroke="var(--map-land)" strokeWidth={a.w} strokeLinecap="round" />
      ))}
      <path d={MAP.rambla} fill="none" stroke="var(--map-park)" strokeWidth={9} strokeLinecap="round" strokeDasharray="1 26" />
      {MAP.squares.map((sq) => (
        <circle key={sq.x} cx={sq.x} cy={sq.y} r={sq.r} fill="var(--map-land)" />
      ))}
    </>
  )
})

const Labels = memo(function Labels() {
  return (
    <>
      {MAP.labels.map((l) => (
        <text
          key={`${l.text}${l.x}`}
          x={l.x}
          y={l.y}
          transform={l.rotate ? `rotate(${l.rotate} ${l.x} ${l.y})` : undefined}
          textAnchor="middle"
          dominantBaseline="middle"
          className={`map-label map-label-${l.tier}`}
        >
          {l.text}
        </text>
      ))}
    </>
  )
})

/** Where the group is at a given minute: at a stop, or part-way along a walk. */
function livePosition(plan: Plan, legs: Leg[], now: number): XY | null {
  if (!legs.length) return null
  for (let i = 0; i < plan.stops.length; i++) {
    const s = plan.stops[i]
    const leaveAt = i === 0 ? plan.dayStart : plan.stops[i - 1].end
    if (now < leaveAt) return legs[i].a
    if (now < leaveAt + s.walkBefore) return onLeg(legs[i], (now - leaveAt) / Math.max(1, s.walkBefore))
    if (now <= s.end) return legs[i].b
  }
  return legs[legs.length - 1].b
}

function RouteLayer({
  world,
  cam,
  tick,
  tone,
  reduced,
  quick,
}: {
  world: Leg[]
  cam: React.RefObject<Camera>
  tick: MotionValue<number>
  tone: 'plan' | 'compare'
  reduced: boolean
  quick: boolean
}) {
  const casing = useRef<SVGPathElement>(null)
  const stroke = useRef<SVGPathElement>(null)
  const progress = useMotionValue(reduced ? 1 : 0)

  const sync = useCallback(() => {
    const { s, tx, ty } = cam.current
    const d = legsPath(world, (p) => ({ x: p.x * s + tx, y: p.y * s + ty }))
    casing.current?.setAttribute('d', d)
    stroke.current?.setAttribute('d', d)
  }, [cam, world])

  useLayoutEffect(() => {
    sync()
    return tick.on('change', sync)
  }, [sync, tick])

  useEffect(() => {
    if (reduced) return
    // The route draws itself along the path.
    const controls = animate(progress, 1, quick ? { duration: 0.42, ease: [0.23, 1, 0.32, 1] } : { duration: 1.05, delay: 0.18, ease: [0.65, 0, 0.35, 1] })
    return () => controls.stop()
  }, [progress, reduced, quick])

  useLayoutEffect(() => {
    const apply = (v: number) => {
      const off = String(1 - v)
      casing.current?.setAttribute('stroke-dashoffset', off)
      stroke.current?.setAttribute('stroke-dashoffset', off)
      const vis = v > 0.002 ? '1' : '0'
      if (casing.current) casing.current.style.opacity = vis
      if (stroke.current) stroke.current.style.opacity = vis
    }
    apply(progress.get())
    return progress.on('change', apply)
  }, [progress])

  return (
    <motion.g initial={false} exit={{ opacity: 0 }} transition={{ duration: 0.28, ease: 'easeOut' }}>
      <path ref={casing} pathLength={1} strokeDasharray="1 1" fill="none" stroke="var(--map-route-casing)" strokeWidth={rem(0.5)} strokeLinecap="round" strokeLinejoin="round" />
      <path
        ref={stroke}
        pathLength={1}
        strokeDasharray="1 1"
        fill="none"
        stroke={tone === 'plan' ? 'var(--color-ocean-bright)' : 'var(--color-ink-2)'}
        strokeWidth={rem(0.25)}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </motion.g>
  )
}

export function BarcelonaMap({ plan, insets, tone = 'plan', now, placesOnly = false, frame, quick = false, onStop, className = '', children }: Props) {
  const reduced = useReduced()
  const root = useRef<HTMLDivElement>(null)
  const world = useRef<SVGGElement>(null)
  const labels = useRef<SVGGElement>(null)
  const pins = useRef<HTMLDivElement>(null)
  const markerEls = useRef(new Map<string, HTMLElement>())
  const cam = useRef<Camera>({ s: 0.3, tx: 0, ty: 0 })
  const ms = useMotionValue(0.3)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const tick = useMotionValue(0)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const fitted = useRef(false)

  const routeWorld = useMemo(() => routeLegs([HOTEL.pos, ...plan.order.map((id) => STOPS[id].pos)]), [plan.order])
  const routeKey = plan.order.join('>')
  const live = useMemo(() => (now === undefined ? null : livePosition(plan, routeWorld, now)), [plan, routeWorld, now])

  const markers = useMemo(() => {
    const m = new Map<string, XY>()
    m.set('hotel', toWorld(HOTEL.pos))
    for (const id of Object.keys(STOPS) as StopId[]) m.set(id, toWorld(STOPS[id].pos))
    return m
  }, [])

  const liveRef = useRef<XY | null>(live)
  liveRef.current = live

  // Write the camera to the DOM. No React renders while it moves.
  const paint = useCallback(() => {
    const c = cam.current
    world.current?.setAttribute('transform', `translate(${c.tx.toFixed(2)} ${c.ty.toFixed(2)}) scale(${c.s.toFixed(5)})`)
    if (labels.current) {
      labels.current.style.setProperty('--k', String(1 / c.s))
      labels.current.dataset.zoom = c.s < 0.17 ? 'far' : 'near'
    }
    if (pins.current) pins.current.dataset.zoom = c.s < 0.19 ? 'far' : 'near'
    markerEls.current.forEach((el, id) => {
      const p = id === 'live' ? liveRef.current : markers.get(id)
      if (!p) return
      el.style.transform = `translate3d(${(p.x * c.s + c.tx).toFixed(1)}px, ${(p.y * c.s + c.ty).toFixed(1)}px, 0)`
    })
  }, [markers])

  useLayoutEffect(() => {
    let raf = 0
    const schedule = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        cam.current = { s: ms.get(), tx: mx.get(), ty: my.get() }
        paint()
        tick.set(tick.get() + 1)
      })
    }
    const off = [ms.on('change', schedule), mx.on('change', schedule), my.on('change', schedule)]
    return () => {
      off.forEach((f) => f())
      cancelAnimationFrame(raf)
    }
  }, [ms, mx, my, paint, tick])

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Frame the route in the space left clear by the header and the sheet.
  useLayoutEffect(() => {
    if (!size) return
    const pts = [HOTEL.pos, ...(frame ?? plan.order).map((id) => STOPS[id].pos)].map(toWorld)
    const minX = Math.min(...pts.map((p) => p.x))
    const maxX = Math.max(...pts.map((p) => p.x))
    const minY = Math.min(...pts.map((p) => p.y))
    const maxY = Math.max(...pts.map((p) => p.y))
    const pad = rem(3.4)
    const left = rem(insets.left ?? 0) + pad
    const right = size.w - rem(insets.right ?? 0) - pad
    const top = rem(insets.top) + pad * 0.8
    const bottom = size.h - rem(insets.bottom) - pad * 0.7
    const availW = Math.max(40, right - left)
    const availH = Math.max(40, bottom - top)
    const fontPx = rem(1)
    const s = Math.min(availW / Math.max(1, maxX - minX), availH / Math.max(1, maxY - minY), 0.03 * fontPx)
    const tx = (left + right) / 2 - ((minX + maxX) / 2) * s
    const ty = (top + bottom) / 2 - ((minY + maxY) / 2) * s
    if (!fitted.current || reduced) {
      fitted.current = true
      ms.jump(s)
      mx.jump(tx)
      my.jump(ty)
      cam.current = { s, tx, ty }
      paint()
      tick.set(tick.get() + 1)
      return
    }
    const spring = { type: 'spring', duration: 1.1, bounce: 0 } as const
    const a = [animate(ms, s, spring), animate(mx, tx, spring), animate(my, ty, spring)]
    return () => a.forEach((c) => c.stop())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size, frame ? frame.join() : routeKey, insets.top, insets.bottom, insets.left, insets.right, reduced])

  useLayoutEffect(() => {
    paint()
  })

  const setMarker = (id: string) => (el: HTMLElement | null) => {
    if (el) markerEls.current.set(id, el)
    else markerEls.current.delete(id)
  }

  return (
    <div ref={root} className={`map-root absolute inset-0 isolate overflow-hidden ${className}`}>
      <svg className="absolute inset-0 h-full w-full" aria-hidden>
        <g ref={world}>
          <BaseMap />
          <g ref={labels} className="map-labels">
            <Labels />
          </g>
        </g>
      </svg>

      {children}

      <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        <AnimatePresence>
          {size && !placesOnly && <RouteLayer key={`${routeKey}${tone}`} world={routeWorld} cam={cam} tick={tick} tone={tone} reduced={reduced} quick={quick} />}
        </AnimatePresence>
      </svg>

      <div ref={pins} className="map-pins pointer-events-none absolute inset-0">
        <div ref={setMarker('hotel')} className="absolute left-0 top-0">
          <div className="glass-thin grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-ink-2">
            <Bed weight="fill" className="h-3.5 w-3.5" />
          </div>
        </div>

        <AnimatePresence>
          {plan.order.map((id, i) => {
            const stop = STOPS[id]
            const side = LABEL_SIDE[id]
            return (
              <div key={id} ref={setMarker(id)} className="absolute left-0 top-0" style={{ zIndex: 10 + i }}>
                <motion.button
                  type="button"
                  aria-label={`${i + 1}. ${stop.name}`}
                  onClick={() => onStop?.(id)}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.7, transition: { duration: 0.2 } }}
                  transition={{ ...SPRING, bounce: 0.3, delay: reduced || quick ? 0 : (placesOnly ? 0.15 : 0.3) + i * (placesOnly ? 0.07 : 0.11) }}
                  className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <span className="relative block h-10 w-10 rounded-full bg-cloud p-0.5 shadow-[0_0.375rem_0.875rem_-0.25rem_oklch(0.3_0.07_250/0.45)]">
                    <img src={stop.thumb} alt="" draggable={false} className="h-full w-full rounded-full object-cover" />
                    {!placesOnly && (
                      <span className="font-display tnum absolute -left-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-ink text-[0.6875rem] font-bold text-cloud ring-2 ring-cloud">
                        {i + 1}
                      </span>
                    )}
                  </span>
                  <span
                    data-far={stop.pos.v > 1 || stop.pos.v < -1 ? '' : undefined}
                    className={`map-pin-label glass-thin absolute whitespace-nowrap rounded-full px-2 py-0.5 text-2xs font-medium text-ink ${
                      side === 'left'
                        ? 'right-full top-1/2 mr-1.5 -translate-y-1/2'
                        : side === 'right'
                          ? 'left-full top-1/2 ml-1.5 -translate-y-1/2'
                          : side === 'top'
                            ? 'bottom-full left-1/2 mb-1.5 -translate-x-1/2'
                            : 'left-1/2 top-full mt-1.5 -translate-x-1/2'
                    }`}
                  >
                    {stop.short}
                  </span>
                </motion.button>
              </div>
            )
          })}
        </AnimatePresence>

        {live && (
          <div ref={setMarker('live')} className="absolute left-0 top-0 z-40 transition-transform duration-700 ease-(--ease-out)">
            <span className="absolute -ml-2 -mt-2 block h-4 w-4">
              <span className="absolute inset-0 rounded-full bg-ocean-bright/50" style={{ animation: 'pulse-ring 2.2s var(--ease-out) infinite' }} />
              <span className="absolute inset-0 rounded-full bg-ocean-bright ring-[0.1875rem] ring-cloud shadow-[0_0.125rem_0.5rem_oklch(0.3_0.1_250/0.5)]" />
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
