import { motion } from 'motion/react'
import { ArrowRight } from '@phosphor-icons/react'
import type { Taste } from '../data/types'
import { FRIEND_IDS, FRIENDS, ME } from '../data/friends'
import { isDefaultTastes } from '../data/planner'
import { useApp } from '../state/store'
import { BackButton, TrustAndDemo } from '../components/Chrome'
import { RoleBadge } from '../components/RoleBadge'
import { EASE_OUT, SPRING_SNAP, useReduced } from '../lib/useReduced'

const TASTES: Taste[] = ['Culture', 'Food', 'Party']
const TASTE_LINE: Record<Taste, string> = {
  Culture: 'Museums, old streets, architecture',
  Food: 'Markets, tapas, long lunches',
  Party: 'Rooftops, bars, late nights',
}

/** Screen 4. The three friends and what each mostly wants. Tastes can be changed. */
export function GroupScreen() {
  const go = useApp((s) => s.go)
  const tastes = useApp((s) => s.day.tastes)
  const setTaste = useApp((s) => s.setTaste)
  const reduced = useReduced()
  const changed = !isDefaultTastes(tastes)

  return (
    <div className="absolute inset-0 bg-sky-50">
      <div
        className="no-scrollbar absolute inset-0 overflow-y-auto overscroll-contain px-5"
        style={{ paddingTop: 'calc(var(--safe-top) + 4rem)', paddingBottom: 'calc(max(var(--safe-bottom), 1rem) + 6.5rem)' }}
      >
        <motion.div initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.1 }}>
          <h1 className="font-display text-[2.4rem] font-extrabold leading-[2.4rem] tracking-[-0.03em] text-ink">
            Three friends. <span className="text-ink-3">Three different trips.</span>
          </h1>
          <p className="mt-2.5 text-base text-ink-2">The plan has to work for all of them. Change a taste and it is solved again.</p>
        </motion.div>

        <ul className="mt-3 divide-y divide-line">
          {FRIEND_IDS.map((f, i) => {
            const fr = FRIENDS[f]
            return (
              <motion.li
                key={f}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 22, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.6, delay: 0.22 + i * 0.1, ease: EASE_OUT }}
                className="py-3"
              >
                <div className="flex items-center gap-3.5">
                  <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full" style={{ boxShadow: `0 0 0 0.1875rem ${fr.color}` }}>
                    <img src={fr.photo} alt={fr.name} className="h-[2.95rem] w-[2.95rem] rounded-full object-cover" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-2xl font-extrabold leading-7 text-ink">{fr.name}</h2>
                      {f === ME && <span className="rounded-full bg-ink/6 px-2 py-0.5 text-2xs font-semibold text-ink-2">You</span>}
                    </div>
                    <p className="text-sm text-ink-2">{TASTE_LINE[tastes[f]]}</p>
                  </div>
                </div>
                <div role="radiogroup" aria-label={`${fr.name} mostly wants`} className="relative mt-2.5 flex h-10 items-center rounded-full bg-ink/5 p-1">
                  {TASTES.map((t) => {
                    const on = tastes[f] === t
                    return (
                      <button
                        key={t}
                        role="radio"
                        aria-checked={on}
                        type="button"
                        onClick={() => setTaste(f, t)}
                        className={`relative h-8 flex-1 rounded-full text-sm font-semibold transition-colors duration-200 ${on ? 'text-ink' : 'text-ink-3'}`}
                      >
                        {on && (
                          <motion.span
                            layoutId={`taste-${f}`}
                            transition={SPRING_SNAP}
                            className="absolute inset-0 rounded-full bg-cloud shadow-[0_0.25rem_0.75rem_-0.25rem_oklch(0.3_0.07_250/0.3),0_0_0_1px_var(--color-line)]"
                          />
                        )}
                        <span className="relative flex items-center justify-center gap-1.5">
                          {on && <span className="h-2 w-2 rounded-full" style={{ background: fr.color }} />}
                          {t}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </motion.li>
            )
          })}
        </ul>

        <p className="mt-3 flex items-start gap-2 text-xs leading-[1.125rem] text-ink-3">
          <RoleBadge role={changed ? 'code' : 'human'} compact className="mt-px" />
          {changed
            ? 'You changed a taste, so the solver will search all 6,720 possible days again for this group.'
            : 'Set by the group. These tastes are the only thing the solver knows about each person.'}
        </p>

      </div>

      <header
        className="absolute inset-x-0 top-0 flex items-center justify-between bg-[linear-gradient(180deg,var(--color-sky-50)_62%,transparent)] px-4 pb-5"
        style={{ paddingTop: 'calc(var(--safe-top) + 0.375rem)' }}
      >
        <BackButton onClick={() => go('clarify')} />
        <TrustAndDemo />
      </header>

      <div
        className="absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,var(--color-sky-50)_62%,transparent)] px-5 pt-6"
        style={{ paddingBottom: 'calc(max(var(--safe-bottom), 1rem) + 0.5rem)' }}
      >
        <button type="button" onClick={() => go('solving')} className="btn-ink h-[3.75rem] w-full text-lg">
          Find a fair plan
          <ArrowRight weight="bold" className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
