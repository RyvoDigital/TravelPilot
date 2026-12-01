import { useEffect, useRef } from 'react'
import { animate, AnimatePresence, motion } from 'motion/react'
import { Check, House, PersonSimpleWalk, Tree, X } from '@phosphor-icons/react'
import type { Plan, PlannedStop, StopId } from '../data/types'
import { STOPS } from '../data/stops'
import { useTrip } from '../state/trip'
import { fmtPrice, fmtTime } from '../data/planner'
import { rem, SPRING, useReduced } from '../lib/useReduced'

/** A clock time that rolls to its new value, so a moved stop visibly glides to its new slot. */
function Clock({ minutes, className }: { minutes: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const last = useRef(minutes)
  const reduced = useReduced()
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const from = last.current
    last.current = minutes
    if (reduced || from === minutes) {
      el.textContent = fmtTime(minutes)
      return
    }
    const c = animate(from, minutes, {
      duration: 0.8,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: (v) => {
        el.textContent = fmtTime(Math.round(v))
      },
    })
    return () => c.stop()
  }, [minutes, reduced])
  return (
    <span ref={ref} className={`tnum ${className ?? ''}`}>
      {fmtTime(minutes)}
    </span>
  )
}

function legText(s: PlannedStop, home: string | null): string {
  const walk = `${s.walkBefore} min walk${home ? ` from ${home}` : ''}`
  if (s.waitBefore >= 45) return `${walk}, then free until ${fmtTime(s.start)}`
  return walk
}

interface Props {
  plan: Plan
  /** Minutes from midnight. Marks stops as done or in progress. */
  now?: number
  /** Stops to tag as new or moved while a replan is waiting for a decision. */
  added?: StopId[]
  moved?: StopId[]
  onOpen: (id: StopId) => void
  onSkip?: (id: StopId) => void
  /** Prefix for shared-element ids, so two timelines never fight over one photo. */
  scope: string
  /** The stop whose photo is currently flying to the detail screen. */
  openId?: StopId | null
  /** Receives the row the group is at now (or the next one), so a sheet can size itself to show it whole. */
  focusRef?: (el: HTMLLIElement | null) => void
}

export function Timeline({ plan, now, added = [], moved = [], onOpen, onSkip, scope, openId, focusRef }: Props) {
  const reduced = useReduced()
  const home = useTrip().booking.stay.name
  const focus = now === undefined ? undefined : (plan.stops.find((s) => now < s.end) ?? plan.stops[plan.stops.length - 1])?.id
  return (
    <ol className="relative">
      <AnimatePresence initial={false} mode="popLayout">
        {plan.stops.map((s, i) => {
          const stop = STOPS[s.id]
          const done = now !== undefined && now >= s.end
          const live = now !== undefined && now >= s.start && now < s.end
          const isNew = added.includes(s.id)
          const isMoved = moved.includes(s.id)
          const progress = live ? (now! - s.start) / (s.end - s.start) : 0
          return (
            <motion.li
              key={s.id}
              ref={s.id === focus ? focusRef : undefined}
              layout={reduced ? false : 'position'}
              initial={reduced ? { opacity: 0 } : { opacity: 0, x: 44, filter: 'blur(6px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, x: -56, filter: 'blur(6px)', transition: { duration: 0.32, ease: [0.4, 0, 1, 1] } }}
              transition={{ ...SPRING, duration: 0.6, layout: { type: 'spring', duration: 0.7, bounce: 0.12 } }}
              className="relative"
            >
              {/* The walk that leads here */}
              <div className="flex h-8 items-center gap-3 pl-[1.15rem] text-2xs text-ink-3">
                <span className="flex w-[2.15rem] justify-center">
                  <span className="h-8 w-px bg-[linear-gradient(var(--color-ink-4)_50%,transparent_50%)] bg-[length:1px_0.3125rem]" />
                </span>
                {i === 0 ? <House className="h-3 w-3" /> : <PersonSimpleWalk className="h-3 w-3" />}
                <span>{legText(s, i === 0 ? home : null)}</span>
              </div>

              <div
                className={`relative flex items-center gap-3 rounded-[1.375rem] py-1.5 pl-1.5 pr-2 transition-colors duration-700 ${
                  isNew ? 'bg-ocean-soft/70' : live ? 'bg-cloud/75 shadow-[0_0_0_1px_var(--color-line)]' : ''
                }`}
              >
                <button type="button" onClick={() => onOpen(s.id)} className="press flex min-w-0 flex-1 items-center gap-3 text-left">
                  <span className={`w-[2.9rem] shrink-0 text-right leading-none ${done ? 'opacity-45' : ''}`}>
                    <Clock minutes={s.start} className="block text-sm font-semibold text-ink" />
                    <Clock minutes={s.end} className="mt-1 block text-2xs text-ink-3" />
                  </span>
                  <span className="relative h-[3.25rem] w-[3.25rem] shrink-0">
                    {openId !== s.id && (
                      <motion.img
                        layoutId={`${scope}-photo-${s.id}`}
                        src={stop.thumb}
                        alt=""
                        draggable={false}
                        transition={{ type: 'spring', duration: 0.5, bounce: 0.1 }}
                        className={`h-full w-full object-cover ${done ? 'opacity-60 saturate-50' : ''}`}
                        style={{ borderRadius: rem(1) }}
                      />
                    )}
                    {done && (
                      <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-ink text-cloud ring-2 ring-cloud">
                        <Check weight="bold" className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </span>
                  <span className={`min-w-0 flex-1 ${done ? 'opacity-50' : ''}`}>
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-base font-semibold leading-5 text-ink">{stop.name}</span>
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-2">
                      {stop.kind === 'outdoor' ? <Tree className="h-3 w-3 text-ink-3" /> : <House className="h-3 w-3 text-ink-3" />}
                      <span className="capitalize">{stop.kind}</span>
                      <span className="text-ink-4">/</span>
                      <span className="tnum">{fmtPrice(stop.price)}</span>
                      {isNew && <span className="ml-0.5 rounded-full bg-ocean px-1.5 py-px text-[0.625rem] font-semibold text-cloud">New</span>}
                      {isMoved && !isNew && <span className="ml-0.5 rounded-full bg-ink/8 px-1.5 py-px text-[0.625rem] font-semibold text-ink-2">Moved</span>}
                      {live && <span className="ml-0.5 rounded-full bg-ocean-soft px-1.5 py-px text-[0.625rem] font-semibold text-ocean">Here now</span>}
                    </span>
                    {live && (
                      <span className="mt-1.5 block h-1 w-full overflow-hidden rounded-full bg-ink/8">
                        <span className="block h-full rounded-full bg-ocean-bright" style={{ width: `${Math.round(progress * 100)}%` }} />
                      </span>
                    )}
                  </span>
                </button>
                {onSkip && !done && !live && (
                  <button
                    type="button"
                    onClick={() => onSkip(s.id)}
                    aria-label={`Skip ${stop.name}`}
                    className="press hairline flex h-8 shrink-0 items-center gap-1 rounded-full bg-cloud/70 pl-2 pr-2.5 text-xs font-medium text-ink-2"
                  >
                    <X weight="bold" className="h-2.5 w-2.5" />
                    Skip
                  </button>
                )}
              </div>
            </motion.li>
          )
        })}
      </AnimatePresence>
    </ol>
  )
}
