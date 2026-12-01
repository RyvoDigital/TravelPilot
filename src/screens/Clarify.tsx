import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, ArrowsClockwise, MapPin } from '@phosphor-icons/react'
import type { FriendId, Taste } from '../data/types'
import { FRIEND_IDS, FRIENDS } from '../data/friends'
import { STOPS } from '../data/stops'
import { REAL_TEST, REQUEST, TRIP } from '../data/trip'
import { useApp } from '../state/store'
import { useTrip } from '../state/trip'
import { BackButton, TrustAndDemo } from '../components/Chrome'
import { RoleBadge } from '../components/RoleBadge'
import { OrbMini } from '../components/Orb'
import { CountUp } from '../components/CountUp'
import { DateStrip, Slider } from '../components/DragControls'
import { EASE_OUT, useReduced } from '../lib/useReduced'

const TASTES: Taste[] = ['Culture', 'Food', 'Party']
const NIGHT_MARKS = [3, 4, 5, 6, 7]
const BUDGET_MARKS = [600, 1000, 1400, 1800]

/** A taste you can tap to change. The word flips over to the next one. */
function TasteToken({ friend }: { friend: FriendId }) {
  const taste = useApp((s) => s.day.tastes[friend])
  const setTaste = useApp((s) => s.setTaste)
  const f = FRIENDS[friend]
  const next = TASTES[(TASTES.indexOf(taste) + 1) % TASTES.length]
  return (
    <motion.button
      type="button"
      aria-label={`${f.name} wants ${taste.toLowerCase()}. Tap to change to ${next.toLowerCase()}.`}
      onClick={() => setTaste(friend, next)}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', duration: 0.3, bounce: 0.4 }}
      className="relative -my-1 inline-flex h-9 items-center gap-1.5 overflow-hidden rounded-full bg-cloud pl-2.5 pr-2 align-middle text-lg font-bold text-ink shadow-[0_0.375rem_0.875rem_-0.5rem_oklch(0.3_0.07_250/0.5),0_0_0_1px_var(--color-line)]"
    >
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: f.color }} />
      <span className="relative inline-grid">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={taste}
            initial={{ y: 14, opacity: 0, filter: 'blur(3px)' }}
            animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: -14, opacity: 0, filter: 'blur(3px)', transition: { duration: 0.12 } }}
            transition={{ type: 'spring', duration: 0.36, bounce: 0.3 }}
            className="font-display"
          >
            {taste.toLowerCase()}
          </motion.span>
        </AnimatePresence>
      </span>
      <ArrowsClockwise weight="bold" className="h-3 w-3 text-ink-3" />
    </motion.button>
  )
}

/** Screen 3 (Clarify). States what it understood, then asks only for what is missing. */
export function ClarifyScreen() {
  const go = useApp((s) => s.go)
  const answered = useApp((s) => s.answered)
  const setDates = useApp((s) => s.setDates)
  const setBudget = useApp((s) => s.setBudget)
  const confirm = useApp((s) => s.confirmAnswers)
  const savedPlace = useApp((s) => s.savedPlace)
  const trip = useTrip()
  const reduced = useReduced()
  const L = TRIP.limits
  const budgetChanged = trip.budgetEach !== TRIP.defaults.budgetEach
  const rise = (i: number) => ({
    initial: reduced ? { opacity: 0 } : { opacity: 0, y: 18, filter: 'blur(6px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 0.6, delay: 0.12 + i * 0.09, ease: EASE_OUT },
  })

  return (
    <div className="absolute inset-0 bg-sky-50">
      <div
        className="no-scrollbar absolute inset-0 overflow-y-auto overscroll-contain px-5"
        style={{ paddingTop: 'calc(var(--safe-top) + 4.25rem)', paddingBottom: 'calc(max(var(--safe-bottom), 1rem) + 6.5rem)' }}
      >
        <motion.div {...rise(0)}>
          <div className="flex items-center gap-2">
            <OrbMini className="h-6 w-6" />
            <RoleBadge role="ai" label="Understood by the AI model" />
          </div>
          <h1 className="font-display mt-3 text-[2.25rem] font-extrabold leading-[2.3rem] tracking-[-0.03em] text-ink">
            Here is what <span className="block text-ink-3">I understood.</span>
          </h1>
        </motion.div>

        {/* What it understood, said back as a sentence. The parts in ink are the facts it took from the request. */}
        <motion.div {...rise(1)} className="mt-5 text-lg leading-[2.75rem] text-ink-3">
          <p>
            Three friends in{' '}
            <span className="inline-flex h-9 items-center gap-1 rounded-full bg-ink pl-2.5 pr-3.5 align-middle font-display text-lg font-bold text-cloud">
              <MapPin weight="fill" className="h-4 w-4" />
              {TRIP.city}
            </span>
            .
          </p>
          {FRIEND_IDS.map((f) => (
            <p key={f} className="flex items-center gap-2">
              <img src={FRIENDS[f].photo} alt="" className="h-8 w-8 rounded-full object-cover" />
              <span>
                <span className="font-semibold text-ink">{FRIENDS[f].name}</span> wants
              </span>
              <TasteToken friend={f} />
            </p>
          ))}
          {savedPlace && (
            <p className="text-base leading-7">
              You also saved <span className="font-semibold text-ink">{STOPS[savedPlace].short}</span> from an image.
            </p>
          )}
        </motion.div>

        <motion.section {...rise(2)} className="glass mt-4 rounded-[1.75rem] p-4 pb-3">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs text-ink-3">Budget each</p>
              <p className="font-display text-4xl font-extrabold leading-10 text-ink">
                <span className="text-xl font-bold text-ink-2">EUR </span>
                <CountUp value={trip.budgetEach} duration={0.25} />
              </p>
            </div>
            <div className="pb-1 text-right">
              <p className="font-display tnum text-lg font-bold leading-6 text-ink">
                EUR <CountUp value={trip.budgetGroup} duration={0.25} />
              </p>
              <p className="text-xs text-ink-3">for the three of you</p>
            </div>
          </div>
          <div className="mt-2">
            <Slider
              label="Budget per person"
              min={L.minBudget}
              max={L.maxBudget}
              step={L.budgetStep}
              value={trip.budgetEach}
              onChange={setBudget}
              marks={BUDGET_MARKS}
              markLabel={(v) => v.toLocaleString('en-GB')}
              valueText={(v) => `${v} euros each`}
            />
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-2xs text-ink-3">
            {budgetChanged ? (
              <>
                <RoleBadge role="human" compact /> Changed by you. You wrote about 1,200.
              </>
            ) : (
              <>
                <RoleBadge role="ai" compact /> You wrote &ldquo;about 1,200 euros each&rdquo;. It did the multiplication. Drag to change it.
              </>
            )}
          </p>
        </motion.section>

        <motion.section {...rise(3)} className="mt-7">
          <h2 className="font-display text-2xl font-extrabold leading-7 text-ink">Two things I still need.</h2>
          <p className="mt-1 text-sm text-ink-2">I will not guess these. Drag to set them.</p>

          <div className="mt-4 flex items-baseline justify-between">
            <h3 className="text-sm font-semibold text-ink">Which exact dates?</h3>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={trip.dates}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6, transition: { duration: 0.1 } }}
                transition={{ duration: 0.2 }}
                className={`font-display text-base font-bold ${answered ? 'text-ink' : 'text-ink-3'}`}
              >
                {trip.dates}
              </motion.span>
            </AnimatePresence>
          </div>
          <div className="mt-2">
            <DateStrip start={trip.start} nights={trip.nights} onChange={setDates} ghost={!answered} />
          </div>

          <div className="mt-5 flex items-baseline justify-between">
            <h3 className="text-sm font-semibold text-ink">How many nights?</h3>
            <span className={`font-display text-base font-bold ${answered ? 'text-ink' : 'text-ink-3'}`}>{trip.nights} nights</span>
          </div>
          <div className="mt-1">
            <Slider
              label="Number of nights"
              min={L.minNights}
              max={L.maxNights}
              step={1}
              value={trip.nights}
              onChange={(n) => setDates({ nights: n })}
              knob={(v) => <span className="font-display tnum text-lg font-extrabold">{v}</span>}
              marks={NIGHT_MARKS}
              markLabel={(v) => String(v)}
              valueText={(v) => `${v} nights`}
              ghost={!answered}
            />
          </div>
          <p className="mt-2.5 flex items-center gap-1.5 text-2xs text-ink-3">
            <RoleBadge role="human" compact />
            {answered ? 'Your answers. The model only asked.' : 'Not answered yet. Drag either one, or confirm below. The model only asks.'}
          </p>
        </motion.section>

        <motion.section {...rise(4)} className="mt-6 rounded-[1.5rem] bg-sky-100 p-4">
          <span className="text-2xs font-semibold uppercase tracking-[0.14em] text-ink-3">From our real test</span>
          <p className="mt-1.5 text-sm leading-5 text-ink">
            We asked for <span className="text-ink-2">&ldquo;{REAL_TEST.prompt}&rdquo;</span>. The model answered:
          </p>
          <dl className="mt-2.5 grid grid-cols-3 gap-2">
            {REAL_TEST.understood.map((u) => (
              <div key={u.field} className="rounded-xl bg-cloud/80 px-2.5 py-2">
                <dt className="text-2xs text-ink-3">{u.field}</dt>
                <dd className="mt-0.5 text-xs font-semibold leading-4 text-ink">{u.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2.5 text-xs leading-[1.125rem] text-ink-2">
            It did the maths on the budget, 300 x 3, and it did not invent a destination. Then it asked for the dates and the number of nights.
          </p>
        </motion.section>
        <p className="mt-4 border-l border-ink-4 pl-3 text-xs leading-[1.125rem] text-ink-3">
          Your words: {REQUEST.context} {REQUEST.tastes}
        </p>
      </div>

      <header className="absolute inset-x-0 top-0 flex items-center justify-between bg-[linear-gradient(180deg,var(--color-sky-50)_62%,transparent)] px-4 pb-5" style={{ paddingTop: 'calc(var(--safe-top) + 0.375rem)' }}>
        <BackButton onClick={() => go('describe')} />
        <TrustAndDemo />
      </header>

      <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,var(--color-sky-50)_62%,transparent)] px-5 pt-8" style={{ paddingBottom: 'calc(max(var(--safe-bottom), 1rem) + 0.5rem)' }}>
        <button
          type="button"
          onClick={() => {
            confirm()
            go('group')
          }}
          className="btn-ink h-[3.75rem] w-full text-lg"
        >
          {answered ? 'That is right' : `Yes, ${trip.dates}`}
          <ArrowRight weight="bold" className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
