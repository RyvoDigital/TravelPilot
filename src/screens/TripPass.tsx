import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { animate, AnimatePresence, motion, useMotionValue, useTransform } from 'motion/react'
import { ArrowRight, Check, X } from '@phosphor-icons/react'
import { PASS, TRIP } from '../data/trip'
import { useApp } from '../state/store'
import { useTrip } from '../state/trip'
import { TrustAndDemo } from '../components/Chrome'
import { Sky } from '../components/Atmosphere'
import { LogoMark } from '../components/Logo'
import { RoleBadge } from '../components/RoleBadge'
import { EASE_OUT, rem, SPRING, useReduced } from '../lib/useReduced'

type Tier = 'trip' | 'annual'
type Step = 'review' | 'processing' | 'done'

const TIERS: Record<Tier, { name: string; price: number; per: string; line: string }> = {
  trip: { name: 'Trip Pass', price: PASS.trip.price, per: PASS.trip.per, line: 'Group votes and live replanning, for this trip.' },
  annual: { name: 'Annual', price: PASS.annual.price, per: PASS.annual.per, line: 'The same, on every trip you take this year.' },
}

/** Confirming is a deliberate gesture: drag the knob across. Enter or Space works from the keyboard. */
function SlideToConfirm({ label, onConfirm }: { label: string; onConfirm: () => void }) {
  const track = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const [w, setW] = useState(0)
  const reduced = useReduced()
  const K = rem(3)
  const usable = Math.max(1, w - K - rem(0.5))
  const fade = useTransform(x, [0, usable * 0.6], [1, 0])
  const fill = useTransform(x, (v) => v + K + rem(0.25))

  useLayoutEffect(() => {
    const el = track.current
    if (!el) return
    const measure = () => setW(el.clientWidth)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // A small nudge on arrival, so the knob reads as something to drag.
  useEffect(() => {
    if (reduced || !w) return
    const c = animate(x, [0, rem(1.1), 0], { duration: 0.9, delay: 0.7, ease: 'easeInOut' })
    return () => c.stop()
  }, [w, reduced, x])

  const finish = () => {
    animate(x, usable, { type: 'spring', duration: 0.3, bounce: 0 })
    window.setTimeout(onConfirm, reduced ? 0 : 180)
  }

  return (
    <div ref={track} className="relative h-[3.5rem] rounded-full bg-ink/6 shadow-[inset_0_1px_2px_oklch(0.19_0.03_255/0.14)]">
      <motion.div className="absolute inset-y-1 left-1 rounded-full bg-ink/10" style={{ width: fill }} />
      <motion.span style={{ opacity: fade }} className="pointer-events-none absolute inset-0 grid place-items-center pl-8 text-base font-semibold text-ink">
        {label}
      </motion.span>
      <motion.button
        type="button"
        aria-label={label}
        drag="x"
        dragConstraints={{ left: 0, right: usable }}
        dragElastic={0.04}
        dragMomentum={false}
        onDragEnd={() => {
          if (x.get() > usable * 0.78) finish()
          else animate(x, 0, { type: 'spring', duration: 0.5, bounce: 0.35 })
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            finish()
          }
        }}
        whileTap={{ scale: 1.06 }}
        style={{ x, width: K, height: K }}
        className="absolute left-1 top-1 grid cursor-grab touch-none place-items-center rounded-full bg-ink text-cloud shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_0.625rem_1.25rem_-0.375rem_oklch(0.19_0.03_255/0.6)] active:cursor-grabbing"
      >
        <ArrowRight weight="bold" className="h-5 w-5" />
      </motion.button>
    </div>
  )
}

function PaymentSheet({ tier, onClose }: { tier: Tier; onClose: () => void }) {
  const setPass = useApp((s) => s.setPass)
  const trip = useTrip()
  const reduced = useReduced()
  const [step, setStep] = useState<Step>('review')
  const t = TIERS[tier]

  useEffect(() => {
    if (step !== 'processing') return
    const id = window.setTimeout(
      () => {
        setPass(tier)
        setStep('done')
      },
      reduced ? 300 : 1700,
    )
    return () => window.clearTimeout(id)
  }, [step, tier, setPass, reduced])

  return (
    <motion.div className="absolute inset-0 z-[52]" initial={{ opacity: 1 }} exit={{ opacity: 1, transition: { duration: 0.3 } }}>
      <motion.button
        type="button"
        aria-label="Close"
        onClick={() => step !== 'processing' && onClose()}
        className="absolute inset-0 cursor-default bg-[oklch(0.19_0.03_255/0.36)] backdrop-blur-[0.375rem]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.25 } }}
      />
      <motion.div
        role="dialog"
        aria-label={`Confirm ${t.name}`}
        initial={reduced ? { opacity: 0 } : { y: '104%' }}
        animate={reduced ? { opacity: 1 } : { y: 0 }}
        exit={reduced ? { opacity: 0 } : { y: '104%', transition: { duration: 0.28, ease: [0.4, 0, 1, 1] } }}
        transition={{ type: 'spring', duration: 0.6, bounce: 0.14 }}
        className="absolute inset-x-0 bottom-0 rounded-t-[2.25rem] bg-cloud px-5 pt-3 shadow-[0_-1.5rem_3rem_-1rem_oklch(0.3_0.07_250/0.3)]"
        style={{ paddingBottom: 'calc(max(var(--safe-bottom), 1rem) + 0.75rem)' }}
      >
        <span className="mx-auto block h-[0.3125rem] w-9 rounded-full bg-ink/15" />
        <div className="mt-4 flex items-center justify-between">
          <h2 className="font-display text-2xl font-extrabold text-ink">
            {step === 'done' ? `${t.name} active` : step === 'processing' ? 'Confirming' : `Confirm ${t.name}`}
          </h2>
          {step !== 'processing' && (
            <button type="button" aria-label="Close" onClick={onClose} className="press grid h-9 w-9 place-items-center rounded-full bg-ink/6 text-ink-2">
              <X weight="bold" className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* The pass, as a ticket: the item on the left, the price on the stub */}
        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18, rotate: -1.5 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ type: 'spring', duration: 0.7, bounce: 0.25, delay: 0.12 }}
          className="relative mt-4 flex overflow-hidden rounded-[1.5rem] bg-ink text-cloud shadow-[0_1.25rem_2rem_-1.25rem_var(--color-ink)]"
        >
          <div className="min-w-0 flex-1 p-4">
            <div className="flex items-center gap-2">
              <LogoMark className="h-6 w-6 rounded-md ring-1 ring-white/25" />
              <span className="text-xs font-semibold text-cloud/70">TravelPilot</span>
            </div>
            <p className="font-display mt-3 text-2xl font-extrabold leading-7">{t.name}</p>
            <p className="mt-0.5 text-sm text-cloud/65">{tier === 'trip' ? `${TRIP.city}, ${trip.dates}` : 'Every trip, for twelve months'}</p>
            <p className="mt-2.5 text-xs text-cloud/65">Group votes and live replanning</p>
          </div>
          <div className="relative flex w-[6.25rem] shrink-0 flex-col items-center justify-center border-l border-dashed border-cloud/30">
            <span className="absolute -left-2 -top-2 h-4 w-4 rounded-full bg-cloud" />
            <span className="absolute -bottom-2 -left-2 h-4 w-4 rounded-full bg-cloud" />
            <span className="text-xs font-semibold text-cloud/65">EUR</span>
            <span className="font-display text-5xl font-extrabold leading-[3rem]">{t.price}</span>
            <span className="text-2xs text-cloud/65">{t.per}</span>
          </div>
        </motion.div>

        <div className="relative mt-4 h-[9rem]">
          <AnimatePresence mode="popLayout" initial={false}>
            {step === 'review' && (
              <motion.div key="review" exit={{ opacity: 0, y: -10, filter: 'blur(4px)', transition: { duration: 0.18 } }} className="absolute inset-0">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-ink-2">Paid by</span>
                  <span className="flex items-center gap-1.5 font-semibold text-ink">
                    Ana, for the group <RoleBadge role="human" compact />
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between border-t border-line pt-2">
                  <span className="text-sm text-ink-2">Total today</span>
                  <span className="font-display tnum text-xl font-bold text-ink">EUR {t.price}.00</span>
                </div>
                <div className="mt-3">
                  <SlideToConfirm label={`Slide to confirm EUR ${t.price}`} onConfirm={() => setStep('processing')} />
                </div>
              </motion.div>
            )}
            {step === 'processing' && (
              <motion.div
                key="processing"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
                className="absolute inset-0 flex flex-col items-center justify-center gap-3"
              >
                <svg viewBox="0 0 48 48" className="h-14 w-14" style={{ animation: 'spin 0.9s linear infinite' }} aria-hidden>
                  <circle cx="24" cy="24" r="20" fill="none" stroke="var(--color-line)" strokeWidth="4" />
                  <circle cx="24" cy="24" r="20" fill="none" stroke="var(--color-ink)" strokeWidth="4" strokeLinecap="round" strokeDasharray="38 126" />
                </svg>
                <p className="text-sm font-medium text-ink-2">Activating the pass for Ana, Ben and Carla</p>
              </motion.div>
            )}
            {step === 'done' && (
              <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 flex flex-col items-center">
                <motion.span
                  initial={reduced ? false : { scale: 0.4 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', duration: 0.6, bounce: 0.5 }}
                  className="grid h-14 w-14 place-items-center rounded-full bg-ink"
                >
                  <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden>
                    <motion.path
                      d="M5 12.5l4.5 4.5L19 7.5"
                      fill="none"
                      stroke="var(--color-cloud)"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: reduced ? 1 : 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.45, delay: 0.18, ease: EASE_OUT }}
                    />
                  </svg>
                </motion.span>
                <motion.p
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.3, ease: EASE_OUT }}
                  className="mt-2 text-center text-sm leading-5 text-ink-2"
                >
                  Group votes and live replanning are on{tier === 'trip' ? ` for ${TRIP.city}` : ' for every trip'}.
                </motion.p>
                <button type="button" onClick={onClose} className="btn-ink mt-auto h-12 w-full text-base">
                  Done
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <p className="mt-3 text-center text-xs text-ink-3">Demo only. Nothing is charged.</p>
      </motion.div>
    </motion.div>
  )
}

/** Screen 11. Calm, elegant, honest. */
export function TripPassScreen() {
  const pass = useApp((s) => s.pass)
  const [tier, setTier] = useState<Tier>(pass ?? 'trip')
  const [paying, setPayingState] = useState(false)
  const setModal = useApp((s) => s.setModal)
  const setPaying = (on: boolean) => {
    setPayingState(on)
    setModal(on)
  }
  const reduced = useReduced()
  const active = pass === tier
  const rise = (i: number) => ({
    initial: reduced ? { opacity: 0 } : { opacity: 0, y: 22, filter: 'blur(6px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 0.6, delay: 0.1 + i * 0.09, ease: EASE_OUT },
  })

  return (
    <div className="absolute inset-0 bg-sky-50">
      <div className="absolute inset-x-0 top-0 h-[20rem]" style={{ maskImage: 'linear-gradient(180deg, black 25%, transparent)', WebkitMaskImage: 'linear-gradient(180deg, black 25%, transparent)' }}>
        <Sky weather="sunny" dim={0.3} />
      </div>
      <header className="absolute inset-x-4 flex items-center justify-end" style={{ top: 'calc(var(--safe-top) + 0.375rem)' }}>
        <TrustAndDemo />
      </header>

      <div className="absolute inset-x-5 flex flex-col justify-between" style={{ top: 'calc(var(--safe-top) + 3.5rem)', bottom: 'calc(max(var(--safe-bottom), 0.75rem) + 5.25rem)' }}>
        <motion.div {...rise(0)}>
          <h1 className="font-display text-[2.6rem] font-extrabold leading-[2.6rem] tracking-[-0.03em] text-ink">
            Free to plan. <span className="text-ink-3">Pay when the group travels.</span>
          </h1>
        </motion.div>

        <motion.div {...rise(1)}>
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-xl font-bold text-ink">Free</h2>
            <span className="text-sm text-ink-2">EUR 0, always</span>
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
            {PASS.free.map((f) => (
              <li key={f} className="flex items-center gap-1.5 text-sm text-ink-2">
                <Check weight="bold" className="h-3.5 w-3.5 text-ink" />
                {f}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div {...rise(2)} role="radiogroup" aria-label="Choose a pass" className="flex flex-col gap-2.5">
          {(Object.keys(TIERS) as Tier[]).map((id) => {
            const t = TIERS[id]
            const on = tier === id
            return (
              <button key={id} type="button" role="radio" aria-checked={on} onClick={() => setTier(id)} className="press relative rounded-[1.75rem] p-4 text-left">
                {on ? (
                  <motion.span layoutId="pass-tier" transition={SPRING} className="glass absolute inset-0 rounded-[1.75rem] shadow-[0_0_0_0.09rem_var(--color-ink)]" />
                ) : (
                  <span className="absolute inset-0 rounded-[1.75rem] shadow-[0_0_0_1px_var(--color-line)]" />
                )}
                <span className="relative flex items-start justify-between gap-3">
                  <span>
                    <span className="flex items-center gap-2">
                      <span className="font-display text-2xl font-extrabold leading-7 text-ink">{t.name}</span>
                      <AnimatePresence initial={false}>
                        {pass === id && (
                          <motion.span
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.5, opacity: 0 }}
                            transition={{ type: 'spring', duration: 0.5, bounce: 0.45 }}
                            className="flex h-6 items-center gap-1 rounded-full bg-ink pl-1.5 pr-2.5 text-2xs font-semibold text-cloud"
                          >
                            <Check weight="bold" className="h-3 w-3" /> Active
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                    <span className="mt-1 block text-sm leading-5 text-ink-2">{t.line}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="font-display block text-3xl font-extrabold leading-8 text-ink">
                      <span className="text-base font-bold text-ink-2">EUR </span>
                      {t.price}
                    </span>
                    <span className="block text-xs text-ink-3">{t.per}</span>
                  </span>
                </span>
              </button>
            )
          })}
        </motion.div>

        <motion.p {...rise(3)} className="text-sm leading-5 text-ink-2">
          We also earn a commission when you book a hotel or a flight through a link. <span className="font-semibold text-ink">Commissions never affect rankings.</span>
        </motion.p>

        <motion.div {...rise(4)}>
          <button
            type="button"
            disabled={active}
            onClick={() => setPaying(true)}
            className={`flex h-[3.75rem] w-full items-center justify-center overflow-hidden rounded-full text-lg font-semibold transition-colors duration-300 ${active ? 'bg-ocean-soft text-ocean' : 'btn-ink'}`}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={active ? `on-${tier}` : `off-${tier}`}
                initial={{ opacity: 0, y: 12, filter: 'blur(3px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -12, filter: 'blur(3px)', transition: { duration: 0.14 } }}
                transition={{ duration: 0.28, ease: EASE_OUT }}
                className="flex items-center gap-2"
              >
                {active ? (
                  <>
                    <Check weight="bold" className="h-5 w-5" /> {tier === 'trip' ? `Trip Pass is active for ${TRIP.city}` : 'Annual pass is active'}
                  </>
                ) : tier === 'trip' ? (
                  `Get Trip Pass for ${TRIP.city}, EUR 9`
                ) : (
                  'Get a year of trips, EUR 39'
                )}
              </motion.span>
            </AnimatePresence>
          </button>
          <p className="mt-2.5 text-center text-2xs text-ink-3">Demo only. Nothing is charged.</p>
        </motion.div>
      </div>

      <AnimatePresence>{paying && <PaymentSheet key="pay" tier={tier} onClose={() => setPaying(false)} />}</AnimatePresence>
    </div>
  )
}
