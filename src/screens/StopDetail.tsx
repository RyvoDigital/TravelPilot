import { AnimatePresence, motion } from 'motion/react'
import { CheckCircle, Clock, House, MapPin, Tag, Tree, X } from '@phosphor-icons/react'
import type { FriendId, StopId } from '../data/types'
import { STOPS } from '../data/stops'
import { FRIEND_IDS, FRIENDS } from '../data/friends'
import { fmtPrice, fmtTime, planFor } from '../data/planner'
import { TRIP } from '../data/trip'
import { useApp } from '../state/store'
import { RoleBadge } from '../components/RoleBadge'
import { IconButton } from '../components/Chrome'
import { EASE_OUT, SPRING, useReduced } from '../lib/useReduced'

const match = (n: number) => (n >= 6 ? 'Strong match' : n >= 4 ? 'Good match' : n >= 2 ? 'Some interest' : 'Not their thing')

function Detail({ id, scope }: { id: StopId; scope: string }) {
  const stop = STOPS[id]
  const close = useApp((s) => s.openDetail)
  const skip = useApp((s) => s.skip)
  const day = useApp((s) => s.day)
  const mode = useApp((s) => s.viewMode)
  const reduced = useReduced()
  const planned = planFor(day).stops.find((s) => s.id === id)
  const maxReviews = Math.max(stop.local.localReviews, stop.local.visitorReviews)

  return (
    <motion.div
      className="absolute inset-0 z-40"
      initial={{ opacity: 1 }}
      exit={{ opacity: 1, transition: { duration: 0.45 } }}
    >
      <motion.div
        className="absolute inset-0 bg-sky-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.08 } }}
        transition={{ duration: 0.25 }}
      />

      <div className="no-scrollbar absolute inset-0 overflow-y-auto overscroll-contain">
        <div className="relative h-[25.5rem]">
          <motion.img
            layoutId={`${scope}-photo-${id}`}
            src={stop.photo}
            alt={stop.name}
            draggable={false}
            transition={{ type: 'spring', duration: 0.55, bounce: 0.08 }}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ borderRadius: 0 }}
          />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="absolute inset-0 bg-[linear-gradient(180deg,oklch(0.2_0.03_255/0.42),transparent_30%,transparent_48%,oklch(0.16_0.03_255/0.72))]"
          />
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.5, delay: 0.2, ease: EASE_OUT }}
            className="absolute inset-x-5 bottom-12 text-white"
          >
            <p className="flex items-center gap-1.5 text-sm font-medium text-white/85">
              <MapPin weight="fill" className="h-3.5 w-3.5" />
              {stop.area}, {TRIP.city}
            </p>
            <h1 className="font-display mt-1 text-4xl font-extrabold leading-[2.4rem]">{stop.name}</h1>
          </motion.div>
        </div>

        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: 40, transition: { duration: 0.2 } }}
          transition={{ ...SPRING, duration: 0.6, delay: 0.08 }}
          className="relative -mt-7 rounded-t-[2rem] bg-sky-50 px-5 pt-5"
          style={{ paddingBottom: 'calc(max(var(--safe-bottom), 1rem) + 5.5rem)' }}
        >
          <p className="text-base leading-[1.45rem] text-ink-2">{stop.blurb}</p>

          {/* Facts */}
          <section className="card mt-5 rounded-[1.75rem] p-4">
            <div className="flex items-center justify-between">
              <span className="text-2xs font-semibold uppercase tracking-[0.14em] text-ink-3">The facts</span>
              <RoleBadge role="code" label="From data tools" />
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-4">
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-ink-3">
                  <Clock className="h-3.5 w-3.5" /> Opening hours
                </dt>
                <dd className="font-display mt-1 text-xl font-bold leading-6 text-ink">{stop.hoursLabel}</dd>
                {planned && (
                  <dd className="mt-1 flex items-center gap-1 text-xs text-good">
                    <CheckCircle weight="fill" className="h-3.5 w-3.5" />
                    Open for your slot, {fmtTime(planned.start)} to {fmtTime(planned.end)}
                  </dd>
                )}
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-ink-3">
                  <Tag className="h-3.5 w-3.5" /> Price each
                </dt>
                <dd className="font-display mt-1 text-xl font-bold leading-6 text-ink">{fmtPrice(stop.price)}</dd>
                <dd className="mt-1 text-xs text-ink-3">Checked at {TRIP.pricesCheckedAt} today</dd>
              </div>
            </dl>
            <div className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-xs text-ink-2">
              {stop.kind === 'outdoor' ? <Tree className="h-4 w-4 text-ink-3" /> : <House className="h-4 w-4 text-ink-3" />}
              {stop.kind === 'outdoor' ? 'Outdoor. Rain lowers its value, so it may be swapped on a wet day.' : 'Indoor. It keeps its value when the weather turns.'}
            </div>
          </section>

          {/* Why */}
          <section className="mt-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-ink">Why it was picked for this group</h2>
            </div>
            <div className="mt-2 flex items-start gap-2">
              <p className="text-base leading-[1.45rem] text-ink-2">{stop.why}</p>
            </div>
            <RoleBadge role="ai" label="Written by the AI model" className="mt-2.5" />
            <ul className="mt-4 flex flex-col gap-3">
              {FRIEND_IDS.map((f: FriendId, i) => {
                const fr = FRIENDS[f]
                const n = stop.taste[f]
                return (
                  <li key={f} className="flex items-center gap-3">
                    <img src={fr.photo} alt="" className="h-9 w-9 rounded-full object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between">
                        <span className="text-sm font-semibold text-ink">
                          {fr.name} <span className="font-normal text-ink-3">wants {fr.taste.toLowerCase()}</span>
                        </span>
                        <span className="text-xs text-ink-2">{match(n)}</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink/8">
                        <motion.div
                          className="h-full origin-left rounded-full"
                          style={{ background: fr.color }}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: n / 7 }}
                          transition={{ duration: 0.8, delay: 0.35 + i * 0.08, ease: EASE_OUT }}
                        />
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
            <p className="mt-2.5 flex items-center gap-1.5 text-2xs text-ink-3">
              <RoleBadge role="code" compact /> Taste match, from the tastes you set for the group.
            </p>
          </section>

          {/* Local score */}
          <section className="card mt-6 rounded-[1.75rem] p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-2xs font-semibold uppercase tracking-[0.14em] text-ink-3">Local score</span>
                <p className="font-display mt-1 text-xl font-bold leading-6 text-ink">{stop.local.verdict}</p>
              </div>
              <div className="font-display text-4xl font-extrabold leading-9 text-ink">{stop.local.score}</div>
            </div>
            <div className="mt-4 flex flex-col gap-3">
              {[
                { label: 'Reviews in Catalan and Spanish', rating: stop.local.localRating, count: stop.local.localReviews, color: 'var(--color-ocean)' },
                { label: 'Reviews in other languages', rating: stop.local.visitorRating, count: stop.local.visitorReviews, color: 'var(--color-ink-4)' },
              ].map((r, i) => (
                <div key={r.label}>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-ink-2">{r.label}</span>
                    <span className="tnum font-semibold text-ink">
                      {r.rating.toFixed(1)} <span className="font-normal text-ink-3">from {r.count.toLocaleString('en-GB')}</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink/8">
                    <motion.div
                      className="h-full origin-left rounded-full"
                      style={{ background: r.color, width: `${Math.max(8, (r.count / maxReviews) * 100)}%` }}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.8, delay: 0.5 + i * 0.1, ease: EASE_OUT }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3.5 rounded-xl bg-ink/5 px-3 py-2 text-xs leading-[1.125rem] text-ink-2">
              <span className="font-semibold text-ink">Our hypothesis, to be tested.</span> Comparing reviews by language may separate places locals love from places only visitors rate.
            </p>
          </section>

          <p className="mt-5 text-center text-2xs text-ink-3">Demo with sample data. Prices and hours are not live.</p>
        </motion.div>
      </div>

      {/* Fixed controls */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.12 } }}
        transition={{ delay: 0.2 }}
        className="absolute inset-x-4 flex items-center justify-between"
        style={{ top: 'calc(var(--safe-top) + 0.375rem)' }}
      >
        <IconButton label="Close" onClick={() => close(null)} tone="smoke">
          <X weight="bold" className="h-4 w-4" />
        </IconButton>
        <span className="glass-smoke flex h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium text-white">
          {stop.kind === 'outdoor' ? <Tree className="h-4 w-4" /> : <House className="h-4 w-4" />}
          <span className="capitalize">{stop.kind}</span>
        </span>
      </motion.div>

      {planned && mode === 'group' && (
        <motion.div
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-[linear-gradient(0deg,var(--color-sky-50)_45%,oklch(0.975_0.012_240/0))]"
        />
      )}
      {planned && mode === 'group' && (
        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          transition={{ ...SPRING, delay: 0.25 }}
          className="absolute inset-x-4 flex gap-2"
          style={{ bottom: 'calc(max(var(--safe-bottom), 0.75rem) + 0.5rem)' }}
        >
          <button type="button" onClick={() => skip(id)} className="press glass h-13 flex-1 rounded-full text-base font-semibold text-ink">
            Skip this stop
          </button>
          <button type="button" onClick={() => close(null)} className="btn-ink h-13 flex-[1.4] text-base">
            Keep it in the plan
          </button>
        </motion.div>
      )}
    </motion.div>
  )
}

/** Screen 7. The photo is a shared element with the timeline thumbnail. */
export function StopDetail() {
  const id = useApp((s) => s.detail)
  const screen = useApp((s) => s.screen)
  return <AnimatePresence>{id && <Detail key={id} id={id} scope={screen === 'today' ? 'today' : 'plan'} />}</AnimatePresence>
}
