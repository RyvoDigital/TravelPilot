import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AirplaneTilt, ArrowRight, ArrowSquareOut, Bed, Check, EyeSlash, ForkKnife, LockSimple, Warning } from '@phosphor-icons/react'
import flightPhoto from '../assets/photos/flight.webp'
import { FLIGHT_ROUTE, numberWord, STAY_PROVIDER, stayCostOf, TRIP } from '../data/trip'
import { useApp } from '../state/store'
import { useTrip } from '../state/trip'
import { BackButton, TrustAndDemo } from '../components/Chrome'
import { CountUp } from '../components/CountUp'
import { RoleBadge } from '../components/RoleBadge'
import { EASE_OUT, SPRING, SPRING_SNAP, useReduced } from '../lib/useReduced'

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
      className={`press relative flex h-12 w-full items-center justify-center overflow-hidden rounded-full text-sm font-semibold transition-colors duration-300 ${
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

/** The round mark at the start of an option row: empty, or an ink tick when chosen. */
function Pick({ on }: { on: boolean }) {
  return (
    <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full transition-colors duration-200 ${on ? 'bg-ink text-cloud' : 'shadow-[inset_0_0_0_0.09rem_var(--color-ink-4)]'}`}>
      <AnimatePresence initial={false}>
        {on && (
          <motion.span initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.3, opacity: 0 }} transition={{ type: 'spring', duration: 0.35, bounce: 0.5 }}>
            <Check weight="bold" className="h-3 w-3" />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}

function Hidden({ count, what, budget }: { count: number; what: string; budget: number }) {
  if (count === 0) return null
  return (
    <p className="flex items-center gap-2 text-xs leading-[1.125rem] text-ink-2">
      <EyeSlash className="h-4 w-4 shrink-0 text-ink-3" />
      <span>
        <span className="font-semibold text-ink">
          {count} {what}
          {count === 1 ? '' : 's'} hidden
        </span>{' '}
        for taking the trip over EUR {budget.toLocaleString('en-GB')} each.
      </span>
    </p>
  )
}

/** Screen 9. Real choices, kept inside the budget. A person books, on the provider's page. */
export function BookScreen() {
  const go = useApp((s) => s.go)
  const booked = useApp((s) => s.booked)
  const book = useApp((s) => s.book)
  const chooseFlight = useApp((s) => s.chooseFlight)
  const chooseStay = useApp((s) => s.chooseStay)
  const trip = useTrip()
  const b = trip.booking
  const reduced = useReduced()
  const all = booked.flight && booked.hotel
  const spare = trip.budgetEach - b.total
  const rise = (i: number) => ({
    initial: reduced ? { opacity: 0 } : { opacity: 0, y: 22, filter: 'blur(6px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 0.6, delay: 0.1 + i * 0.09, ease: EASE_OUT },
  })
  const parts = [
    { v: b.flightCost, c: 'var(--color-ocean)' },
    { v: b.stayCost, c: 'var(--color-ocean-bright)' },
    { v: b.foodCost, c: 'var(--color-sky-300)' },
  ]
  const scale = Math.max(trip.budgetEach, b.total)

  return (
    <div className="absolute inset-0 bg-sky-50">
      <div className="no-scrollbar absolute inset-0 overflow-y-auto overscroll-contain" style={{ paddingTop: 'calc(var(--safe-top) + 4.25rem)', paddingBottom: 'calc(max(var(--safe-bottom), 1rem) + 2rem)' }}>
        <motion.div {...rise(0)} className="px-5">
          <p className="text-sm text-ink-2">
            {TRIP.city}, {trip.dates}
          </p>
          <div className="mt-1 flex items-end justify-between">
            <h1 className="font-display text-[3.5rem] font-extrabold leading-[3.2rem] tracking-[-0.035em] text-ink">
              <span className="text-2xl font-bold tracking-normal text-ink-2">EUR </span>
              <CountUp value={b.total} from={0} duration={0.7} />
            </h1>
            <RoleBadge role="code" label="Added up by code" className="mb-1.5" />
          </div>
          <p className="mt-1.5 text-base text-ink-2">
            each, for the whole trip.{' '}
            <span className={`font-semibold ${spare >= 0 ? 'text-ink' : 'text-warn'}`}>
              EUR <CountUp value={Math.abs(spare)} duration={0.7} /> {spare >= 0 ? 'under' : 'over'}
            </span>{' '}
            your EUR {trip.budgetEach.toLocaleString('en-GB')} budget.
          </p>
          <div className="mt-3.5 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-ink/8">
            {parts.map((p, i) => (
              <motion.span
                key={p.c}
                className="h-full"
                style={{ background: p.c }}
                initial={reduced ? false : { width: '0%' }}
                animate={{ width: `${(p.v / scale) * 100}%` }}
                transition={{ type: 'spring', duration: 0.7, bounce: 0.12, delay: reduced ? 0 : i * 0.04 }}
              />
            ))}
          </div>
          <div className="mt-1.5 flex justify-between text-2xs text-ink-3">
            <span>Flight, stay, food</span>
            <span>Budget EUR {trip.budgetEach.toLocaleString('en-GB')}</span>
          </div>
          {!b.fits && (
            <p className="mt-3 flex items-start gap-2 rounded-2xl bg-[oklch(0.95_0.04_60)] p-3 text-sm leading-5 text-ink">
              <Warning weight="fill" className="mt-0.5 h-4 w-4 shrink-0 text-warn" />
              <span>
                <span className="font-semibold">Nothing fits EUR {trip.budgetEach.toLocaleString('en-GB')} each.</span> This is the cheapest trip for {trip.nights} nights. Raise the budget or shorten the stay.
              </span>
            </p>
          )}
          {b.fits && b.adjusted && (
            <p className="mt-3 text-xs leading-[1.125rem] text-ink-2">Your earlier choice no longer fits the budget, so the closest one that does is selected.</p>
          )}
        </motion.div>

        {/* Flights */}
        <motion.section {...rise(1)} className="mt-6 px-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-ink">Return flight</h2>
            <span className="text-xs text-ink-3">Checked at {TRIP.pricesCheckedAt}</span>
          </div>
          <div className="card overflow-hidden rounded-[1.75rem]">
            <div className="relative h-20">
              <img src={flightPhoto} alt="" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-[linear-gradient(0deg,oklch(0.19_0.03_255/0.55),transparent_70%)]" />
              <div className="absolute inset-x-4 bottom-2.5 flex items-center justify-between text-white">
                <span className="font-display text-2xl font-extrabold">{FLIGHT_ROUTE.from}</span>
                <span className="relative mx-3 h-5 flex-1">
                  <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-white/70" />
                  <motion.span
                    key={b.flight.id}
                    className="absolute top-1/2 -mt-2.5"
                    initial={reduced ? { left: '50%' } : { left: '4%', opacity: 0 }}
                    animate={{ left: '50%', opacity: 1 }}
                    transition={{ duration: 0.9, ease: EASE_OUT }}
                  >
                    <AirplaneTilt weight="fill" className="-ml-2.5 h-5 w-5 rotate-45" />
                  </motion.span>
                </span>
                <span className="font-display text-2xl font-extrabold">{FLIGHT_ROUTE.to}</span>
              </div>
            </div>
            <div role="radiogroup" aria-label="Flight options" className="p-1.5">
              {b.flights.map((f) => {
                const on = f.id === b.flight.id
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => chooseFlight(f.id)}
                    className="press relative flex w-full items-center gap-3 rounded-[1.25rem] px-2.5 py-2.5 text-left"
                  >
                    {on && <motion.span layoutId="flight-pick" transition={SPRING_SNAP} className="absolute inset-0 rounded-[1.25rem] bg-sky-100 shadow-[inset_0_0_0_0.09rem_var(--color-ink)]" />}
                    <span className="relative">
                      <Pick on={on} />
                    </span>
                    <span className="relative min-w-0 flex-1">
                      <span className="flex items-baseline gap-2">
                        <span className="tnum text-base font-semibold text-ink">
                          {f.dep} <span className="font-normal text-ink-4">to</span> {f.arr}
                        </span>
                        <span className="truncate text-xs text-ink-2">{f.carrier}</span>
                      </span>
                      <span className="block truncate text-xs text-ink-3">{f.note}</span>
                    </span>
                    <span className="font-display tnum relative text-lg font-bold text-ink">EUR {f.price}</span>
                  </button>
                )
              })}
            </div>
            <div className="px-3.5 pb-3.5 pt-1">
              <Hidden count={b.hiddenFlights} what="flight" budget={trip.budgetEach} />
              <div className={b.hiddenFlights ? 'mt-2.5' : ''}>
                <BookButton provider={FLIGHT_ROUTE.provider} done={booked.flight} onBook={() => book('flight')} />
              </div>
            </div>
          </div>
        </motion.section>

        {/* Stays */}
        <motion.section {...rise(2)} className="mt-6">
          <div className="mb-2 flex items-center justify-between px-5">
            <h2 className="font-display text-xl font-bold text-ink">
              Stay, {numberWord(trip.nights)} nights
            </h2>
            <span className="flex items-center gap-1.5 text-xs text-ink-3">
              <Bed weight="fill" className="h-3.5 w-3.5" /> {b.stays.length} that fit
            </span>
          </div>
          <div role="radiogroup" aria-label="Places to stay" className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-3 pt-1" style={{ scrollPaddingInline: '1.25rem' }}>
            {b.stays.map((s) => {
              const on = s.id === b.stay.id
              return (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => chooseStay(s.id)}
                  className="press relative w-[10.75rem] shrink-0 snap-start rounded-[1.6rem] bg-cloud p-1.5 text-left shadow-[0_0_0_1px_var(--color-line),0_1rem_1.75rem_-1.25rem_oklch(0.32_0.07_250/0.4)]"
                >
                  {on && <motion.span layoutId="stay-pick" transition={SPRING} className="pointer-events-none absolute inset-0 z-10 rounded-[1.6rem] shadow-[inset_0_0_0_0.125rem_var(--color-ink)]" />}
                  <span className="relative block aspect-[4/3] overflow-hidden rounded-[1.25rem]">
                    <img src={s.photo} alt="" draggable={false} className="h-full w-full object-cover" />
                    <span className="glass-smoke absolute left-1.5 top-1.5 rounded-full px-2 py-0.5 text-[0.625rem] font-semibold text-white">{s.kind}</span>
                    <span className="absolute right-1.5 top-1.5">
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.span
                            initial={{ scale: 0.3, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.3, opacity: 0 }}
                            transition={{ type: 'spring', duration: 0.4, bounce: 0.5 }}
                            className="grid h-6 w-6 place-items-center rounded-full bg-ink text-cloud ring-2 ring-cloud"
                          >
                            <Check weight="bold" className="h-3 w-3" />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </span>
                  <span className="block px-1.5 pb-1.5 pt-2">
                    <span className="font-display block truncate text-lg font-bold leading-6 text-ink">{s.name}</span>
                    <span className="block truncate text-xs text-ink-2">{s.area}</span>
                    <span className="tnum mt-1.5 block text-xs text-ink-3">EUR {s.perNight} a night</span>
                    <span className="font-display tnum block text-lg font-bold leading-6 text-ink">
                      EUR {stayCostOf(s, trip.nights)} <span className="font-sans text-xs font-normal text-ink-3">in all</span>
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
          <div className="px-5">
            <p className="mb-2.5 text-xs text-ink-2">
              <span className="font-semibold text-ink">{b.stay.name}</span>, {b.stay.kind.toLowerCase()} in {b.stay.area}. {b.stay.note}. Prices are each.
            </p>
            <Hidden count={b.hiddenStays} what="stay" budget={trip.budgetEach} />
            <div className="mt-2.5">
              <BookButton provider={STAY_PROVIDER} done={booked.hotel} onBook={() => book('hotel')} />
            </div>
          </div>
        </motion.section>

        <div className="px-5">
          {/* Food */}
          <motion.div {...rise(3)} className="mt-6 flex items-center gap-3.5 rounded-[1.75rem] bg-cloud/60 p-3.5 shadow-[0_0_0_1px_var(--color-line)]">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink/5 text-ink-2">
              <ForkKnife weight="fill" className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-semibold text-ink">Food, {numberWord(b.foodDays)} days</h3>
              <p className="text-xs text-ink-2">An estimate. You pay as you go, nothing to book.</p>
            </div>
            <span className="font-display tnum text-xl font-bold text-ink">
              EUR <CountUp value={b.foodCost} duration={0.5} />
            </span>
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
                exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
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
                  Jump to {trip.weekday} in Barcelona
                  <ArrowRight weight="bold" className="h-4 w-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          <p className="mt-4 text-center text-2xs text-ink-3">Demo with sample data. Prices and hours are not live.</p>
        </div>
      </div>

      <header className="absolute inset-x-0 top-0 flex items-center justify-between bg-[linear-gradient(180deg,var(--color-sky-50)_62%,transparent)] px-4 pb-5" style={{ paddingTop: 'calc(var(--safe-top) + 0.375rem)' }}>
        <BackButton onClick={() => go('vote')} />
        <TrustAndDemo />
      </header>
    </div>
  )
}
