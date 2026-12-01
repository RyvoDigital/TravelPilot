import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { animate, motion, useDragControls, useMotionValue, useTransform } from 'motion/react'
import { rem, useReduced } from '../lib/useReduced'
import { TRIP, weekday } from '../data/trip'

const SETTLE = { type: 'spring', duration: 0.45, bounce: 0.32 } as const

interface SliderProps {
  label: string
  min: number
  max: number
  step: number
  value: number
  onChange: (v: number) => void
  /** What the knob shows. Defaults to three grip lines. */
  knob?: (v: number) => ReactNode
  /** Values to mark under the track. */
  marks?: number[]
  markLabel?: (v: number) => string
  valueText?: (v: number) => string
  /** Not yet set by the person: drawn hollow until they touch it. */
  ghost?: boolean
}

/**
 * A slider made to be dragged: the knob follows the finger, swells while held, ticks
 * through its steps and settles with a small spring when let go. Tapping the track
 * jumps the knob there and carries straight on into a drag.
 */
export function Slider({ label, min, max, step, value, onChange, knob, marks, markLabel, valueText, ghost = false }: SliderProps) {
  const track = useRef<HTMLDivElement>(null)
  const controls = useDragControls()
  const x = useMotionValue(0)
  const [w, setW] = useState(0)
  const [held, setHeld] = useState(false)
  const last = useRef(value)
  const reduced = useReduced()
  const T = rem(2.5)
  const usable = Math.max(1, w - T)
  const posOf = (v: number) => ((v - min) / (max - min)) * usable
  const valueAt = (px: number) => {
    const raw = min + (Math.max(0, Math.min(usable, px)) / usable) * (max - min)
    return Math.max(min, Math.min(max, Math.round(raw / step) * step))
  }
  const fill = useTransform(x, (v) => v + T / 2)

  useLayoutEffect(() => {
    const el = track.current
    if (!el) return
    const measure = () => setW(el.clientWidth)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Follow the value when it is changed from outside (another control, a reset).
  useEffect(() => {
    last.current = value
    if (held || !w) return
    const c = animate(x, posOf(value), reduced ? { duration: 0 } : SETTLE)
    return () => c.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, w, held])

  const report = (px: number) => {
    const v = valueAt(px)
    if (v !== last.current) {
      last.current = v
      onChange(v)
    }
  }

  return (
    <div className="select-none">
      <div
        ref={track}
        className="relative h-10 cursor-pointer touch-pan-y"
        onPointerDown={(e) => {
          const rect = track.current!.getBoundingClientRect()
          const px = e.clientX - rect.left - T / 2
          x.set(Math.max(0, Math.min(usable, px)))
          report(px)
          controls.start(e)
        }}
      >
        <div className="absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 rounded-full bg-ink/8 shadow-[inset_0_1px_2px_oklch(0.19_0.03_255/0.12)]" />
        <motion.div
          className={`absolute left-0 top-1/2 h-2.5 -translate-y-1/2 rounded-full ${ghost ? 'bg-ink/15' : 'bg-ink'}`}
          style={{ width: fill }}
        />
        {marks?.map((m) => (
          <span
            key={m}
            className="absolute top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cloud/70"
            style={{ left: posOf(m) + T / 2 }}
          />
        ))}
        <motion.div
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-valuetext={valueText?.(value)}
          drag="x"
          dragControls={controls}
          dragConstraints={{ left: 0, right: usable }}
          dragElastic={0.06}
          dragMomentum={false}
          onDragStart={() => setHeld(true)}
          onDrag={() => report(x.get())}
          onDragEnd={() => {
            setHeld(false)
            animate(x, posOf(last.current), reduced ? { duration: 0 } : SETTLE)
          }}
          onPointerDown={(e) => {
            e.stopPropagation()
            setHeld(true)
          }}
          onPointerUp={() => setHeld(false)}
          onPointerCancel={() => setHeld(false)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') onChange(Math.min(max, value + step))
            if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') onChange(Math.max(min, value - step))
          }}
          animate={{ scale: held ? 1.14 : 1 }}
          transition={{ type: 'spring', duration: 0.3, bounce: 0.35 }}
          style={{ x, width: T, height: T }}
          className={`absolute left-0 top-1/2 -mt-5 grid cursor-grab touch-none place-items-center rounded-full active:cursor-grabbing ${
            ghost
              ? 'bg-cloud text-ink shadow-[0_0_0_0.125rem_var(--color-ink-4),0_0.5rem_1rem_-0.375rem_oklch(0.3_0.07_250/0.4)]'
              : 'bg-ink text-cloud shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_0_0_0.1875rem_var(--color-cloud),0_0.625rem_1.25rem_-0.375rem_oklch(0.19_0.03_255/0.6)]'
          }`}
        >
          {knob ? (
            knob(value)
          ) : (
            <span className="flex gap-[0.1875rem]" aria-hidden>
              {[0, 1, 2].map((i) => (
                <span key={i} className="h-3 w-[0.125rem] rounded-full bg-current opacity-70" />
              ))}
            </span>
          )}
        </motion.div>
      </div>
      {marks && markLabel && (
        <div className="relative mt-0.5 h-4">
          {marks.map((m) => (
            <span
              key={m}
              className={`tnum absolute -translate-x-1/2 text-2xs transition-colors duration-200 ${m === value ? 'font-semibold text-ink' : 'text-ink-3'}`}
              style={{ left: posOf(m) + T / 2 }}
            >
              {markLabel(m)}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

interface DateStripProps {
  start: number
  nights: number
  onChange: (range: { start: number; nights: number }) => void
  ghost?: boolean
}

const { firstDay, lastDay, minNights, maxNights } = TRIP.limits
const DAYS = Array.from({ length: lastDay - firstDay + 1 }, (_, i) => firstDay + i)

/**
 * A strip of days you drag across to set the trip. Press on the first night, drag to the
 * day you leave. A tap moves the whole stay to start on that day.
 */
export function DateStrip({ start, nights, onChange, ghost = false }: DateStripProps) {
  const strip = useRef<HTMLDivElement>(null)
  const anchor = useRef<number | null>(null)
  const moved = useRef(false)
  const [held, setHeld] = useState(false)
  const reduced = useReduced()
  const end = start + nights
  const col = 100 / DAYS.length

  const dayAt = (clientX: number) => {
    const rect = strip.current!.getBoundingClientRect()
    const i = Math.floor(((clientX - rect.left) / rect.width) * DAYS.length)
    return DAYS[Math.max(0, Math.min(DAYS.length - 1, i))]
  }
  const clampN = (n: number) => Math.max(minNights, Math.min(maxNights, n))

  return (
    <div
      ref={strip}
      role="group"
      aria-label={`Trip dates, ${weekday(start)} ${start} to ${weekday(end)} ${end} ${TRIP.month}`}
      className="relative h-[4.25rem] cursor-pointer touch-pan-y select-none"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        anchor.current = dayAt(e.clientX)
        moved.current = false
        setHeld(true)
      }}
      onPointerMove={(e) => {
        const a = anchor.current
        if (a === null) return
        const d = dayAt(e.clientX)
        if (d === a && !moved.current) return
        moved.current = true
        // Dragging right paints from the first night; dragging left paints back from the last day.
        if (d >= a) onChange({ start: a, nights: clampN(d - a) })
        else {
          const n = clampN(a - d)
          onChange({ start: a - n, nights: n })
        }
      }}
      onPointerUp={(e) => {
        if (anchor.current !== null && !moved.current) onChange({ start: dayAt(e.clientX), nights })
        anchor.current = null
        setHeld(false)
      }}
      onPointerCancel={() => {
        anchor.current = null
        setHeld(false)
      }}
    >
      {/* The stay: a soft band with a solid cap on the first and last day */}
      <motion.div
        aria-hidden
        initial={false}
        animate={{ left: `${(start - firstDay) * col}%`, width: `${(nights + 1) * col}%`, scaleY: held ? 1.08 : 1 }}
        transition={reduced ? { duration: 0 } : { type: 'spring', duration: 0.4, bounce: 0.28 }}
        className={`absolute bottom-0 h-10 rounded-full ${ghost ? 'border border-dashed border-ink-4 bg-ink/4' : 'bg-ocean-soft shadow-[inset_0_0_0_1px_oklch(0.47_0.14_255/0.12)]'}`}
      />
      {[start, end].map((d, i) => (
        <motion.div
          key={i}
          aria-hidden
          initial={false}
          animate={{ left: `${(d - firstDay) * col}%`, scale: held ? 1.1 : 1 }}
          transition={reduced ? { duration: 0 } : { type: 'spring', duration: 0.4, bounce: 0.3 }}
          style={{ width: `${col}%` }}
          className="absolute bottom-0 grid h-10 place-items-center"
        >
          <span
            className={`block h-10 w-full max-w-10 rounded-full ${
              ghost
                ? 'bg-cloud shadow-[0_0_0_0.09rem_var(--color-ink-4)]'
                : 'bg-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_0.5rem_1rem_-0.375rem_oklch(0.19_0.03_255/0.55)]'
            }`}
          />
        </motion.div>
      ))}
      <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${DAYS.length}, 1fr)` }}>
        {DAYS.map((d) => {
          const edge = d === start || d === end
          const inside = d > start && d < end
          const wd = weekday(d)
          const weekend = wd === 'Saturday' || wd === 'Sunday'
          return (
            <div key={d} className="flex flex-col items-center justify-between">
              <span className={`text-[0.625rem] font-medium uppercase ${weekend ? 'text-ink-2' : 'text-ink-4'}`}>{wd[0]}</span>
              <span
                className={`tnum grid h-10 place-items-center text-sm transition-colors duration-200 ${
                  edge ? (ghost ? 'font-bold text-ink' : 'font-bold text-cloud') : inside ? 'font-semibold text-ocean' : 'text-ink-3'
                }`}
              >
                {d}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
