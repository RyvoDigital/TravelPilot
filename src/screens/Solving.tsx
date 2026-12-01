import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Clock, MapPin, Tag } from '@phosphor-icons/react'
import { DAYS_COMPARED, evaluate, planFor, SOLVE_CANDIDATES } from '../data/planner'
import { STOP_IDS } from '../data/stops'
import { TRIP } from '../data/trip'
import { useApp } from '../state/store'
import { useTrip } from '../state/trip'
import { BarcelonaMap } from '../map/BarcelonaMap'
import { CountUp } from '../components/CountUp'
import { RoleBadge } from '../components/RoleBadge'
import { OrbMini } from '../components/Orb'
import { EASE_OUT, SPRING, useReduced } from '../lib/useReduced'

type Phase = 'find' | 'solve' | 'explain'

const TOOLS = [
  { id: 'places', icon: MapPin, call: 'find_places', label: 'Places', result: '8 found near the old town', at: 250 },
  { id: 'hours', icon: Clock, call: 'opening_hours', label: 'Opening hours', result: '8 checked for the day', at: 700 },
  { id: 'prices', icon: Tag, call: 'prices', label: 'Prices', result: `8 checked at ${TRIP.pricesCheckedAt}`, at: 1150 },
]

/** Screen 5 (Find, Solve). The machinery, shown honestly, in under six seconds. Tap to skip. */
export function SolvingScreen() {
  const go = useApp((s) => s.go)
  const setPipeline = useApp((s) => s.setPipeline)
  const day = useApp((s) => s.day)
  const reduced = useReduced()
  const trip = useTrip()
  const [phase, setPhase] = useState<Phase>('find')
  const [done, setDone] = useState(0)
  const [cand, setCand] = useState(0)

  const final = useMemo(() => planFor(day), [day])
  const candidates = useMemo(() => {
    const list = SOLVE_CANDIDATES.slice(0, -1).map((o) => evaluate(o, 'sunny', undefined, day.tastes))
    return [...list.filter((p) => p.leastHappy < final.leastHappy).sort((a, b) => a.leastHappy - b.leastHappy), final]
  }, [day.tastes, final])
  const pool = useMemo(() => evaluate(STOP_IDS, 'sunny', undefined, day.tastes), [day.tastes])

  useEffect(() => {
    const timers: number[] = []
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, reduced ? ms / 3 : ms))
    setPipeline('find')
    TOOLS.forEach((t, i) => at(t.at + 420, () => setDone(i + 1)))
    at(1950, () => {
      setPhase('solve')
      setPipeline('solve')
    })
    const stepMs = 2500 / candidates.length
    candidates.forEach((_, i) => at(2050 + i * stepMs, () => setCand(i)))
    at(4750, () => {
      setPhase('explain')
      setPipeline('explain')
    })
    at(5700, () => go('plan'))
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [candidates.length, go, reduced, setPipeline])

  const showing = phase === 'find' ? pool : candidates[cand]
  const isFinal = phase !== 'find' && cand === candidates.length - 1

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Skip to the plan"
      onClick={() => go('plan')}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') go('plan')
      }}
      className="absolute inset-0"
    >
      <BarcelonaMap
        plan={showing}
        placesOnly={phase === 'find'}
        frame={isFinal ? undefined : STOP_IDS}
        quick={phase === 'solve' && !isFinal}
        tone={isFinal ? 'plan' : 'compare'}
        insets={{ top: 5, bottom: 17.5 }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[linear-gradient(180deg,oklch(0.975_0.012_240/0.9),transparent)]" />

      <div className="glass absolute inset-x-3 rounded-[2rem] p-5" style={{ bottom: 'calc(max(var(--safe-bottom), 0.75rem) + 0.5rem)' }}>
        <div className="flex h-6 items-center justify-between">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={phase}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(4px)', transition: { duration: 0.18 } }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
            >
              <RoleBadge role={phase === 'explain' ? 'ai' : 'code'} />
            </motion.div>
          </AnimatePresence>
          <span className="text-2xs text-ink-3">Tap to skip</span>
        </div>

        <div className="relative mt-3 h-[9.25rem]">
          <AnimatePresence mode="popLayout" initial={false}>
            {phase === 'find' && (
              <motion.div key="find" exit={{ opacity: 0, y: -10, filter: 'blur(6px)', transition: { duration: 0.22 } }} className="absolute inset-0">
                <h2 className="font-display text-3xl font-extrabold leading-8 text-ink">
                  Finding places, <span className="text-ink-3">hours and prices.</span>
                </h2>
                <ul className="mt-3 flex flex-col gap-2">
                  {TOOLS.map((t, i) => {
                    const ok = done > i
                    const Icon = t.icon
                    return (
                      <motion.li
                        key={t.id}
                        initial={reduced ? { opacity: 0 } : { opacity: 0, x: 14 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: t.at / 1000, ease: EASE_OUT }}
                        className="flex items-center gap-2.5 text-sm"
                      >
                        <span className={`grid h-6 w-6 place-items-center rounded-full transition-colors duration-300 ${ok ? 'bg-ocean text-cloud' : 'bg-ink/6 text-ink-3'}`}>
                          {ok ? <Check weight="bold" className="h-3 w-3" /> : <Icon className="h-3.5 w-3.5" />}
                        </span>
                        <span className="font-semibold text-ink">{t.label}</span>
                        <span className={`ml-auto transition-opacity duration-300 ${ok ? 'text-ink-2 opacity-100' : 'text-ink-3 opacity-60'}`}>{ok ? (t.id === 'hours' ? `8 checked for ${trip.weekday}` : t.result) : 'calling tool'}</span>
                      </motion.li>
                    )
                  })}
                </ul>
              </motion.div>
            )}

            {phase === 'solve' && (
              <motion.div
                key="solve"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -10, filter: 'blur(6px)', transition: { duration: 0.22 } }}
                transition={{ duration: 0.4, ease: EASE_OUT }}
                className="absolute inset-0"
              >
                <h2 className="font-display text-3xl font-extrabold leading-8 text-ink">Solving for fairness.</h2>
                <div className="mt-3 flex items-end justify-between">
                  <div>
                    <div className="font-display text-5xl font-extrabold leading-[0.9] text-ink">
                      <CountUp value={candidates[cand].leastHappy} decimals={1} from={0} duration={0.45} />
                    </div>
                    <p className="mt-2 text-sm font-medium text-ink-2">Least happy friend</p>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-xl font-bold leading-6 text-ink">
                      <CountUp value={DAYS_COMPARED} from={0} duration={2.4} />
                    </div>
                    <p className="text-xs text-ink-3">possible days compared</p>
                  </div>
                </div>
                <div className="mt-3 flex gap-1.5">
                  {candidates.map((_, i) => (
                    <motion.span
                      key={i}
                      animate={{ backgroundColor: i <= cand ? 'var(--color-ocean)' : 'oklch(0.19 0.03 255 / 0.1)' }}
                      transition={{ duration: 0.25 }}
                      className="h-1 flex-1 rounded-full"
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {phase === 'explain' && (
              <motion.div
                key="explain"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ ...SPRING }}
                className="absolute inset-0"
              >
                <h2 className="font-display text-3xl font-extrabold leading-8 text-ink">
                  Found it. <span className="text-ink-3">Writing down why.</span>
                </h2>
                <div className="mt-4 flex items-center gap-3">
                  <OrbMini busy className="h-9 w-9" />
                  <p className="text-sm leading-5 text-ink-2">
                    The solver chose the stops and the order. The model only puts the reason into words.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
