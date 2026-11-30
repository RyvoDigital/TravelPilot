import { motion } from 'motion/react'
import type { Plan, ViewMode, Weather } from '../data/types'
import { FRIEND_IDS } from '../data/friends'
import { whyText } from '../data/planner'
import { CountUp } from './CountUp'
import { HappinessRing } from './HappinessRing'
import { RoleBadge } from './RoleBadge'
import { Rain } from './Atmosphere'

/** The four key numbers. Least happy friend leads; the other three sit quietly beside it. */
export function DayStats({ plan }: { plan: Plan }) {
  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="font-display text-5xl font-extrabold leading-[0.9] text-ink">
            <CountUp value={plan.leastHappy} decimals={1} />
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            <span className="text-sm font-medium text-ink-2">Least happy friend</span>
          </div>
        </div>
        <div className="flex gap-3.5">
          {FRIEND_IDS.map((f, i) => (
            <HappinessRing key={f} friend={f} value={plan.happiness[f]} least={f === plan.leastHappyFriend} size={2.9} delay={0.12 + i * 0.08} />
          ))}
        </div>
      </div>

      <dl className="mt-3.5 grid grid-cols-3 divide-x divide-line rounded-2xl bg-cloud/55 py-2.5 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.6)]">
        {[
          { label: 'Group total', node: <CountUp value={plan.total} decimals={1} /> },
          { label: 'Walking', node: <><CountUp value={plan.walkKm} decimals={1} /><span className="text-xs font-semibold text-ink-2"> km</span></> },
          { label: 'Spend each', node: <><span className="text-xs font-semibold text-ink-2">EUR </span><CountUp value={plan.spend} /></> },
        ].map((s) => (
          <div key={s.label} className="px-3">
            <dt className="text-2xs text-ink-3">{s.label}</dt>
            <dd className="font-display mt-0.5 text-xl font-bold leading-6 text-ink">{s.node}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function WhyCard({ mode, plan, group, leadRef }: { mode: ViewMode; plan: Plan; group: Plan; leadRef?: (el: HTMLParagraphElement | null) => void }) {
  const why = whyText(mode, plan, group)
  return (
    <motion.div layout="position" className="card rounded-[1.75rem] p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-2xs font-semibold uppercase tracking-[0.14em] text-ink-3">{mode === 'group' ? 'Why this plan' : 'Why not this one'}</span>
        <RoleBadge role="ai" label="Written by the AI model" />
      </div>
      <motion.div key={mode + plan.order.join()} initial={{ opacity: 0, filter: 'blur(4px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ duration: 0.4 }}>
        <p ref={leadRef} className="font-display mt-2.5 text-xl font-bold leading-6 text-ink">
          {why.lead}
        </p>
        <p className="mt-1.5 text-sm leading-5 text-ink-2">{why.detail}</p>
      </motion.div>
    </motion.div>
  )
}

/** Rain over the map: the light drops and the streaks fall. */
export function MapWeather({ weather }: { weather: Weather }) {
  const rain = weather === 'rain'
  return (
    <>
      <motion.div
        aria-hidden
        initial={false}
        animate={{ opacity: rain ? 1 : 0 }}
        transition={{ duration: 1.3, ease: [0.4, 0, 0.2, 1] }}
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,oklch(0.3_0.06_258/0.62),oklch(0.4_0.06_252/0.42))] mix-blend-multiply"
      />
      <Rain on={rain} />
    </>
  )
}
