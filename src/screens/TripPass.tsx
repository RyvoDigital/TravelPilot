import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check } from '@phosphor-icons/react'
import { PASS } from '../data/trip'
import { TrustAndDemo } from '../components/Chrome'
import { Sky } from '../components/Atmosphere'
import { EASE_OUT, SPRING, useReduced } from '../lib/useReduced'

type Tier = 'trip' | 'annual'

/** Screen 11. Calm, elegant, honest. */
export function TripPassScreen() {
  const [tier, setTier] = useState<Tier>('trip')
  const [active, setActive] = useState(false)
  const reduced = useReduced()
  const rise = (i: number) => ({
    initial: reduced ? { opacity: 0 } : { opacity: 0, y: 22, filter: 'blur(6px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 0.6, delay: 0.1 + i * 0.09, ease: EASE_OUT },
  })
  const tiers: { id: Tier; name: string; price: number; per: string; line: string }[] = [
    { id: 'trip', name: 'Trip Pass', price: PASS.trip.price, per: PASS.trip.per, line: 'Group votes and live replanning, for this trip.' },
    { id: 'annual', name: 'Annual', price: PASS.annual.price, per: PASS.annual.per, line: 'The same, on every trip you take this year.' },
  ]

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
          {tiers.map((t) => {
            const on = tier === t.id
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setTier(t.id)}
                className="press relative rounded-[1.75rem] p-4 text-left"
              >
                {on ? (
                  <motion.span layoutId="pass-tier" transition={SPRING} className="glass absolute inset-0 rounded-[1.75rem] shadow-[0_0_0_0.09rem_var(--color-ink)]" />
                ) : (
                  <span className="absolute inset-0 rounded-[1.75rem] shadow-[0_0_0_1px_var(--color-line)]" />
                )}
                <span className="relative flex items-start justify-between gap-3">
                  <span>
                    <span className="font-display block text-2xl font-extrabold leading-7 text-ink">{t.name}</span>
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

        <div>
        <motion.button
          {...rise(4)}
          type="button"
          onClick={() => setActive((a) => !a)}
          className={`flex h-14 w-full items-center justify-center overflow-hidden rounded-full text-lg font-semibold transition-colors duration-300 ${active ? 'bg-ocean-soft text-ocean' : 'btn-ink'}`}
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
                  <Check weight="bold" className="h-5 w-5" /> {tier === 'trip' ? 'Trip Pass is on for Barcelona' : 'Annual pass is on'}
                </>
              ) : tier === 'trip' ? (
                'Get Trip Pass for Barcelona, EUR 9'
              ) : (
                'Get a year of trips, EUR 39'
              )}
            </motion.span>
          </AnimatePresence>
        </motion.button>
        <p className="mt-2.5 text-center text-2xs text-ink-3">Demo only. Nothing is charged.</p>
        </div>
      </div>
    </div>
  )
}
