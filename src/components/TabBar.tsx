import { ChatsCircle, MapTrifold, SunHorizon, Ticket } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { useApp, type Screen } from '../state/store'
import { SPRING, useReduced } from '../lib/useReduced'

const TABS: { screen: Screen; label: string; icon: typeof MapTrifold }[] = [
  { screen: 'plan', label: 'Plan', icon: MapTrifold },
  { screen: 'today', label: 'Today', icon: SunHorizon },
  { screen: 'vote', label: 'Group', icon: ChatsCircle },
  { screen: 'pass', label: 'Trip Pass', icon: Ticket },
]

/** Floating pill tab bar. The active tab is the ink pill; it slides between tabs on a spring. */
export function TabBar() {
  const screen = useApp((s) => s.screen)
  const go = useApp((s) => s.go)
  const voted = useApp((s) => s.voted)
  const reduced = useReduced()
  return (
    <motion.nav
      aria-label="Sections"
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: 28, transition: { duration: 0.2 } }}
      transition={SPRING}
      className="absolute inset-x-0 z-30 flex justify-center"
      style={{ bottom: 'calc(max(var(--safe-bottom), 0.75rem) + 0.375rem)' }}
    >
      <div className="glass flex items-center gap-1 rounded-full p-1.5">
        {TABS.map((t) => {
          const active = t.screen === screen || (t.screen === 'vote' && screen === 'book')
          const Icon = t.icon
          return (
            <button
              key={t.screen}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => go(t.screen)}
              className={`press relative flex h-11 items-center gap-2 rounded-full transition-[padding,color] duration-300 ease-(--ease-out) ${
                active ? 'px-4 text-cloud' : 'px-3.5 text-ink-2'
              }`}
            >
              {active && <motion.span layoutId="tab-pill" transition={SPRING} className="absolute inset-0 rounded-full bg-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.16)]" />}
              <span className="relative">
                <Icon weight={active ? 'fill' : 'regular'} className="h-5 w-5" />
                {t.screen === 'vote' && !voted && !active && <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-rose ring-2 ring-cloud" />}
              </span>
              {active && (
                <motion.span
                  initial={reduced ? false : { opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: 0.08 }}
                  className="relative whitespace-nowrap text-sm font-semibold"
                >
                  {t.label}
                </motion.span>
              )}
            </button>
          )
        })}
      </div>
    </motion.nav>
  )
}
