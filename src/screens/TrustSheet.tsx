import { AnimatePresence, motion } from 'motion/react'
import { X } from '@phosphor-icons/react'
import type { Role } from '../data/types'
import { useApp } from '../state/store'
import { RoleGlyph } from '../components/RoleBadge'
import { EASE_OUT, useReduced } from '../lib/useReduced'

const RULES: { role: Role; head: string; body: string; tone: string }[] = [
  {
    role: 'ai',
    head: 'AI chooses the words.',
    body: 'The model reads your request, asks for what is missing and explains the plan. It never picks a place, a price or a time.',
    tone: 'bg-iris-soft text-iris',
  },
  {
    role: 'code',
    head: 'Code and data choose the facts.',
    body: 'Places, opening hours and prices come from data tools. A solver, not a model, picks the stops and their order: least happy friend first, then the group total.',
    tone: 'bg-ocean-soft text-ocean',
  },
  {
    role: 'human',
    head: 'People make the final decision.',
    body: 'The group votes. A person books, on the provider’s own page. TravelPilot has no payment access.',
    tone: 'bg-ink text-cloud',
  },
]

/** Screen 12. A short trust sheet, reachable from anywhere. */
export function TrustSheet() {
  const open = useApp((s) => s.trustOpen)
  const setTrust = useApp((s) => s.setTrust)
  const reduced = useReduced()
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="absolute inset-0 z-50" initial={{ opacity: 1 }} exit={{ opacity: 1, transition: { duration: 0.3 } }}>
          <motion.button
            type="button"
            aria-label="Close"
            onClick={() => setTrust(false)}
            className="absolute inset-0 cursor-default bg-[oklch(0.19_0.03_255/0.32)] backdrop-blur-[0.375rem]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            transition={{ duration: 0.3 }}
          />
          <motion.div
            role="dialog"
            aria-label="How TravelPilot decides"
            initial={reduced ? { opacity: 0 } : { y: '104%' }}
            animate={reduced ? { opacity: 1 } : { y: 0 }}
            exit={reduced ? { opacity: 0 } : { y: '104%', transition: { duration: 0.28, ease: [0.4, 0, 1, 1] } }}
            transition={{ type: 'spring', duration: 0.55, bounce: 0.1 }}
            drag={reduced ? false : 'y'}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.7 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 500) setTrust(false)
            }}
            className="absolute inset-x-0 bottom-0 rounded-t-[2.25rem] bg-cloud px-5 pt-3 shadow-[0_-1.5rem_3rem_-1rem_oklch(0.3_0.07_250/0.3)]"
            style={{ paddingBottom: 'calc(max(var(--safe-bottom), 1rem) + 0.75rem)' }}
          >
            <span className="mx-auto block h-[0.3125rem] w-9 rounded-full bg-ink/15" />
            <div className="mt-4 flex items-start justify-between gap-4">
              <h2 className="font-display text-3xl font-extrabold leading-8 text-ink">
                How TravelPilot <span className="text-ink-3">decides</span>
              </h2>
              <button type="button" aria-label="Close" onClick={() => setTrust(false)} className="press grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink/6 text-ink-2">
                <X weight="bold" className="h-3.5 w-3.5" />
              </button>
            </div>

            <ol className="mt-5 flex flex-col gap-5">
              {RULES.map((r, i) => (
                <motion.li
                  key={r.role}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.14 + i * 0.07, ease: EASE_OUT }}
                  className="flex gap-3.5"
                >
                  <span className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full ${r.tone}`}>
                    <RoleGlyph role={r.role} className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-bold leading-6 text-ink">{r.head}</h3>
                    <p className="mt-1 text-sm leading-5 text-ink-2">{r.body}</p>
                  </div>
                </motion.li>
              ))}
            </ol>

            <div className="mt-6 rounded-2xl bg-sky-100 px-4 py-3 text-sm leading-5 text-ink">
              <span className="font-semibold">Demo with sample data.</span> Prices and hours are not live.
            </div>
            <p className="mt-3 text-center text-xs text-ink-3">Commissions never affect rankings.</p>
            <p className="mt-1 text-center text-2xs text-ink-4">Photos: Unsplash and Wikimedia Commons contributors. Full credits in CREDITS.md.</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
