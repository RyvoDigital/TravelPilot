import { AnimatePresence, motion } from 'motion/react'
import { AirplaneLanding, ArrowCounterClockwise, CaretLeft, CloudRain, LockKey, Scales, SlidersHorizontal } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { useApp, type DemoEvent } from '../state/store'
import { useMode } from '../lib/mode'
import { useReduced } from '../lib/useReduced'

export function IconButton({
  label,
  onClick,
  children,
  tone = 'glass',
  className = '',
}: {
  label: string
  onClick: () => void
  children: ReactNode
  tone?: 'glass' | 'smoke' | 'plain'
  className?: string
}) {
  const skin = tone === 'glass' ? 'glass-thin text-ink' : tone === 'smoke' ? 'glass-smoke text-white' : 'text-ink'
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={`press grid h-10 w-10 shrink-0 place-items-center rounded-full ${skin} ${className}`}>
      {children}
    </button>
  )
}

export function BackButton({ onClick, tone = 'glass' }: { onClick: () => void; tone?: 'glass' | 'smoke' | 'plain' }) {
  return (
    <IconButton label="Back" onClick={onClick} tone={tone}>
      <CaretLeft weight="bold" className="h-4 w-4" />
    </IconButton>
  )
}

const DEMO: { id: DemoEvent | 'reset'; label: string; icon: typeof CloudRain }[] = [
  { id: 'rain', label: 'Rain forecast', icon: CloudRain },
  { id: 'closed', label: 'Museum closed', icon: LockKey },
  { id: 'late', label: 'Flight lands late', icon: AirplaneLanding },
  { id: 'reset', label: 'Reset day', icon: ArrowCounterClockwise },
]

/**
 * The two controls that are reachable from every main screen:
 * "How TravelPilot decides", and (on a real phone only) the discreet Demo menu.
 */
export function TrustAndDemo({ tone = 'glass' }: { tone?: 'glass' | 'smoke' }) {
  const mode = useMode()
  const setTrust = useApp((s) => s.setTrust)
  const demoOpen = useApp((s) => s.demoOpen)
  const setDemo = useApp((s) => s.setDemo)
  const fire = useApp((s) => s.fire)
  const reset = useApp((s) => s.reset)
  const scenario = useApp((s) => s.day.scenario)
  const reduced = useReduced()
  return (
    <div className="relative flex items-center gap-2">
      {mode === 'bare' && (
        <button
          type="button"
          onClick={() => setDemo(!demoOpen)}
          aria-expanded={demoOpen}
          className={`press flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-semibold ${tone === 'glass' ? 'glass-thin text-ink-2' : 'glass-smoke text-white/85'}`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Demo
        </button>
      )}
      <IconButton label="How TravelPilot decides" onClick={() => setTrust(true)} tone={tone}>
        <Scales className="h-5 w-5" />
      </IconButton>

      <AnimatePresence>
        {demoOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close demo menu"
              className="fixed inset-0 z-[54] cursor-default"
              onClick={() => setDemo(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              role="menu"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
              transition={{ type: 'spring', duration: 0.32, bounce: 0.16 }}
              style={{ transformOrigin: 'top right' }}
              className="glass absolute right-0 top-12 z-[55] w-56 rounded-3xl p-1.5"
            >
              <p className="px-3 pb-1 pt-2 text-2xs font-semibold uppercase tracking-[0.14em] text-ink-3">Change the day</p>
              {DEMO.map((d) => {
                const Icon = d.icon
                const on = d.id === scenario
                return (
                  <button
                    key={d.id}
                    role="menuitem"
                    type="button"
                    onClick={() => (d.id === 'reset' ? reset() : fire(d.id))}
                    className={`press flex h-11 w-full items-center gap-2.5 rounded-2xl px-3 text-left text-sm font-medium ${on ? 'bg-ink text-cloud' : 'text-ink'}`}
                  >
                    <Icon weight={on ? 'fill' : 'regular'} className="h-[1.125rem] w-[1.125rem]" />
                    {d.label}
                  </button>
                )
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
