import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AirplaneTilt, ArrowRight, ArrowSquareOut, Bed, Check, ForkKnife, LockSimple } from '@phosphor-icons/react'
import flight from '../assets/photos/flight.webp'
import hotel from '../assets/photos/hotel.webp'
import { TRIP } from '../data/trip'
import { useApp } from '../state/store'
import { BackButton, TrustAndDemo } from '../components/Chrome'
import { CountUp } from '../components/CountUp'
import { RoleBadge } from '../components/RoleBadge'
import { EASE_OUT, SPRING, useReduced } from '../lib/useReduced'

function BookButton({ provider, done, onBook }: { provider: string; done: boolean; onBook: () => void }) {
  const [busy, setBusy] = useState(false)
  const reduced = useReduced()
  return (
    <button
      type="button"
      disabled={done || busy}
      onClick={() => {
        setBusy(true)
        window.setTimeout(
          () => {
            setBusy(false)
            onBook()
          },
          reduced ? 200 : 1300,
        )
      }}
      className={`press relative flex h-11 w-full items-center justify-center overflow-hidden rounded-full text-sm font-semibold transition-colors duration-300 ${
        done ? 'bg-ocean-soft text-ocean' : 'bg-ink text-cloud'
      }`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={done ? 'done' : busy ? 'busy' : 'idle'}
          initial={{ opacity: 0, y: 10, filter: 'blur(3px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -10, filter: 'blur(3px)', transition: { duration: 0.14 } }}
          transition={{ duration: 0.28, ease: EASE_OUT }}
          className="flex items-center gap-1.5"
        >
          {done ? (
            <>
              <Check weight="bold" className="h-4 w-4" /> Booked by Ana on {provider}
            </>
          ) : busy ? (
            <>Opening {provider}</>
          ) : (
            <>
              Book on {provider} <ArrowSquareOut weight="bold" className="h-4 w-4" />
            </>
          )}
        </motion.span>
      </AnimatePresence>
      {busy && <span className="absolute inset-0 bg-[linear-gradient(100deg,transparent_30%,rgb(255_255_255/0.22)_50%,transparent_70%)] bg-[length:220%_100%]" style={{ animation: 'shimmer 1.1s linear infinite' }} />}
    </button>
  )
}

/** Screen 9. The whole-trip total and the booking links. A person books, on the provider's page. */
export function BookScreen() {
  const go = useApp((s) => s.go)
  const booked = useApp((s) => s.booked)
  const book = useApp((s) => s.book)
  const reduced = useReduced()
  const all = booked.flight && booked.hotel
  const f = TRIP.flight
  const rise = (i: number) => ({
    initial: reduced ? { opacity: 0 } : { opacity: 0, y: 22, filter: 'blur(6px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 0.6, delay: 0.1 + i * 0.09, ease: EASE_OUT },
  })

  return (
    <div className="absolute inset-0 bg-sky-50">
      <div className="no-scrollbar absolute inset-0 overflow-y-auto overscroll-contain px-5" style={{ paddingTop: 'calc(var(--safe-top) + 4.25rem)', paddingBottom: 'calc(max(var(--safe-bottom), 1rem) + 2rem)' }}>
        <motion.div {...rise(0)}>
          <p className="text-sm text-ink-2">
            {TRIP.city}, {TRIP.dates}
          </p>
          <div className="mt-1 flex items-end justify-between">
            <h1 className="font-display text-[3.5rem] font-extrabold leading-[3.2rem] tracking-[-0.035em] text-ink">
              <span className="text-2xl font-bold tracking-normal text-ink-2">EUR </span>
              <CountUp value={TRIP.totalEach} from={0} duration={1.2} />
            </h1>
            <RoleBadge role="code" label="Added up by code" className="mb-1.5" />
          </div>
          <p className="mt-1.5 text-base text-ink-2">
            each, for the whole trip. <span className="font-semibold text-ink">EUR {TRIP.budgetEach - TRIP.totalEach} under</span> your EUR {TRIP.budgetEach.toLocaleString('en-GB')} budget.
          </p>
          <div className="mt-3.5 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-ink/8">
            {[
              { v: TRIP.flightEach, c: 'var(--color-ocean)' },
              { v: TRIP.nightsEach, c: 'var(--color-ocean-bright)' },
              { v: TRIP.foodEach, c: 'var(--color-sky-300)' },
            ].map((p, i) => (
              <motion.span
                key={p.c}
                className="h-full origin-left"
                style={{ width: `${(p.v / TRIP.budgetEach) * 100}%`, background: p.c }}
                initial={reduced ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.7, delay: 0.45 + i * 0.16, ease: EASE_OUT }}
              />
            ))}
          </div>
          <div className="mt-1.5 flex justify-between text-2xs text-ink-3">
            <span>Flight, stay, food</span>
            <span>Budget EUR {TRIP.budgetEach.toLocaleString('en-GB')}</span>
          </div>
        </motion.div>

        {/* Flight */}
        <motion.section {...rise(1)} className="card mt-5 overflow-hidden rounded-[1.75rem]">
          <div className="relative h-24">
            <img src={flight} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <span className="glass-smoke absolute left-3 top-3 flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold text-white">
              <AirplaneTilt weight="fill" className="h-3.5 w-3.5" /> Return flight
            </span>
          </div>
          <div className="p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-display text-3xl font-extrabold leading-8 text-ink">{f.out.from}</div>
                <div className="tnum text-xs text-ink-3">{f.out.dep}</div>
              </div>
              <div className="relative h-6 flex-1">
                <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-ink-4" />
                <motion.span
                  className="absolute top-1/2 -mt-2.5 text-ink"
                  initial={reduced ? { left: '50%' } : { left: '0%', opacity: 0 }}
                  animate={{ left: '50%', opacity: 1 }}
                  transition={{ duration: 1.4, delay: 0.7, ease: EASE_OUT }}
                >
                  <AirplaneTilt weight="fill" className="-ml-2.5 h-5 w-5 rotate-45" />
                </motion.span>
              </div>
              <div className="text-right">
                <div className="font-display text-3xl font-extrabold leading-8 text-ink">{f.out.to}</div>
                <div className="tnum text-xs text-ink-3">{f.out.arr}</div>
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between border-t border-line pt-3">
              <span className="text-sm text-ink-2">
                {f.carrier}, {f.out.code} and {f.back.code}
              </span>
              <span className="font-display tnum text-xl font-bold text-ink">EUR {TRIP.flightEach}</span>
            </div>
            <div className="mt-3">
              <BookButton provider={f.provider} done={booked.flight} onBook={() => book('flight')} />
            </div>
          </div>
        </motion.section>

        {/* Stay */}
        <motion.section {...rise(2)} className="card mt-3 overflow-hidden rounded-[1.75rem]">
          <div className="flex gap-3.5 p-3.5">
            <img src={hotel} alt="" className="h-24 w-24 shrink-0 rounded-[1.25rem] object-cover" />
            <div className="min-w-0 flex-1 py-0.5">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-3">
                <Bed weight="fill" className="h-3.5 w-3.5" /> {TRIP.nights} nights
              </span>
              <h3 className="font-display mt-0.5 text-xl font-bold leading-6 text-ink">{TRIP.hotel.name}</h3>
              <p className="text-xs text-ink-2">EUR {TRIP.hotel.perNight} a night each, nine minutes from the Gothic Quarter</p>
              <p className="font-display tnum mt-1 text-xl font-bold text-ink">EUR {TRIP.nightsEach}</p>
            </div>
          </div>
          <div className="px-3.5 pb-3.5">
            <BookButton provider={TRIP.hotel.provider} done={booked.hotel} onBook={() => book('hotel')} />
          </div>
        </motion.section>

        {/* Food */}
        <motion.div {...rise(3)} className="mt-3 flex items-center gap-3.5 rounded-[1.75rem] bg-cloud/60 p-3.5 shadow-[0_0_0_1px_var(--color-line)]">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink/5 text-ink-2">
            <ForkKnife weight="fill" className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold text-ink">Food, five days</h3>
            <p className="text-xs text-ink-2">An estimate. You pay as you go, nothing to book.</p>
          </div>
          <span className="font-display tnum text-xl font-bold text-ink">EUR {TRIP.foodEach}</span>
        </motion.div>

        <motion.p {...rise(4)} className="mt-4 flex items-start gap-2.5 rounded-2xl bg-sky-100 p-3.5 text-sm leading-5 text-ink">
          <LockSimple weight="fill" className="mt-0.5 h-4 w-4 shrink-0 text-ink-2" />
          <span>
            <span className="font-semibold">You book on the provider&rsquo;s own page.</span> TravelPilot has no payment access and never holds your card.
          </span>
        </motion.p>

        <AnimatePresence>
          {all && (
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ ...SPRING, duration: 0.7 }}
              className="mt-4 overflow-hidden rounded-[1.75rem] bg-ink p-5 text-cloud shadow-[0_1.5rem_2.5rem_-1.25rem_var(--color-ink)]"
            >
              <div className="flex items-center gap-3">
                <motion.span
                  initial={reduced ? false : { scale: 0.3, rotate: -40 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', duration: 0.7, bounce: 0.45, delay: 0.15 }}
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-cloud text-ink"
                >
                  <Check weight="bold" className="h-6 w-6" />
                </motion.span>
                <div>
                  <h3 className="font-display text-2xl font-extrabold leading-7">You are going to Barcelona.</h3>
                  <p className="text-sm text-cloud/65">Booked by Ana. Ben and Carla have the details.</p>
                </div>
              </div>
              <button type="button" onClick={() => go('today')} className="press mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-cloud text-base font-semibold text-ink">
                Jump to Saturday in Barcelona
                <ArrowRight weight="bold" className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        <p className="mt-4 text-center text-2xs text-ink-3">Demo with sample data. Prices and hours are not live.</p>
      </div>

      <header className="absolute inset-x-0 top-0 flex items-center justify-between bg-[linear-gradient(180deg,var(--color-sky-50)_62%,transparent)] px-4 pb-5" style={{ paddingTop: 'calc(var(--safe-top) + 0.375rem)' }}>
        <BackButton onClick={() => go('vote')} />
        <TrustAndDemo />
      </header>
    </div>
  )
}
