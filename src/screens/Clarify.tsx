import { motion } from 'motion/react'
import { ArrowRight, Check } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { FRIEND_IDS, FRIENDS } from '../data/friends'
import { STOPS } from '../data/stops'
import { REAL_TEST, REQUEST, TRIP } from '../data/trip'
import { useApp } from '../state/store'
import { BackButton, TrustAndDemo } from '../components/Chrome'
import { RoleBadge } from '../components/RoleBadge'
import { OrbMini } from '../components/Orb'
import { EASE_OUT, useReduced } from '../lib/useReduced'

const DATE_OPTIONS = [
  { label: TRIP.dates, nights: 4 },
  { label: 'Fri 11 to Mon 14 June', nights: 3 },
  { label: 'Thu 17 to Mon 21 June', nights: 4 },
]
const NIGHT_OPTIONS = [3, 4, 5]

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[4.25rem_1fr] items-start gap-2 py-2.5">
      <dt className="pt-1.5 text-xs text-ink-3">{label}</dt>
      <dd className="flex flex-wrap gap-1.5">{children}</dd>
    </div>
  )
}

function Chip({ children, tone = 'plain' }: { children: ReactNode; tone?: 'plain' | 'soft' }) {
  return (
    <span className={`flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium ${tone === 'soft' ? 'bg-ink/5 text-ink-2' : 'bg-cloud text-ink shadow-[0_0_0_1px_var(--color-line)]'}`}>
      {children}
    </span>
  )
}

function Choice({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`press flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors duration-200 ${
        on ? 'bg-ink text-cloud' : 'bg-cloud text-ink shadow-[0_0_0_1px_var(--color-line)]'
      }`}
    >
      {on && <Check weight="bold" className="h-3.5 w-3.5" />}
      {children}
    </button>
  )
}

/** Screen 3 (Clarify). States what it understood, then asks only for what is missing. */
export function ClarifyScreen() {
  const go = useApp((s) => s.go)
  const dates = useApp((s) => s.dates)
  const nights = useApp((s) => s.nights)
  const answer = useApp((s) => s.answer)
  const savedPlace = useApp((s) => s.savedPlace)
  const reduced = useReduced()
  const ready = dates !== null && nights !== null
  const rise = (i: number) => ({
    initial: reduced ? { opacity: 0 } : { opacity: 0, y: 18, filter: 'blur(6px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 0.6, delay: 0.12 + i * 0.09, ease: EASE_OUT },
  })

  return (
    <div className="absolute inset-0 bg-sky-50">
      <div className="no-scrollbar absolute inset-0 overflow-y-auto overscroll-contain px-5" style={{ paddingTop: 'calc(var(--safe-top) + 4.25rem)', paddingBottom: 'calc(max(var(--safe-bottom), 1rem) + 6rem)' }}>
        <motion.div {...rise(0)}>
          <div className="flex items-center gap-2">
            <OrbMini className="h-6 w-6" />
            <RoleBadge role="ai" label="Understood by the AI model" />
          </div>
          <h1 className="font-display mt-3 text-[2.25rem] font-extrabold leading-[2.3rem] tracking-[-0.03em] text-ink">
            Here is what <span className="block text-ink-3">I understood.</span>
          </h1>
          <p className="mt-3 border-l border-ink-4 pl-3 text-sm leading-5 text-ink-2">
            {REQUEST.context} {REQUEST.tastes}
          </p>
        </motion.div>

        <motion.dl {...rise(1)} className="mt-4 divide-y divide-line">
          <Row label="Who">
            {FRIEND_IDS.map((f) => (
              <span key={f} className="flex h-8 items-center gap-1.5 rounded-full bg-cloud pl-1 pr-3 text-sm font-medium text-ink shadow-[0_0_0_1px_var(--color-line)]">
                <img src={FRIENDS[f].photo} alt="" className="h-6 w-6 rounded-full object-cover" />
                {FRIENDS[f].name}
              </span>
            ))}
          </Row>
          <Row label="Tastes">
            {FRIEND_IDS.map((f) => (
              <Chip key={f}>
                <span className="h-2 w-2 rounded-full" style={{ background: FRIENDS[f].color }} />
                {FRIENDS[f].ask}
              </Chip>
            ))}
          </Row>
          <Row label="Budget">
            <Chip>EUR 1,200 each</Chip>
            <Chip tone="soft">= EUR 3,600 for three</Chip>
          </Row>
          <Row label="Place">
            <Chip>{TRIP.city}</Chip>
            <Chip tone="soft">as you wrote it</Chip>
            {savedPlace && <Chip>{STOPS[savedPlace].short}, from your image</Chip>}
          </Row>
        </motion.dl>

        <motion.section {...rise(2)} className="mt-6">
          <h2 className="font-display text-2xl font-extrabold leading-7 text-ink">Two things I still need.</h2>
          <p className="mt-1 text-sm text-ink-2">I will not guess these.</p>

          <h3 className="mt-4 text-sm font-semibold text-ink">Which exact dates?</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {DATE_OPTIONS.map((d) => (
              <Choice key={d.label} on={dates === d.label} onClick={() => answer({ dates: d.label, nights: d.nights })}>
                {d.label}
              </Choice>
            ))}
          </div>

          <h3 className="mt-4 text-sm font-semibold text-ink">How many nights?</h3>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {NIGHT_OPTIONS.map((n) => (
              <Choice key={n} on={nights === n} onClick={() => answer({ nights: n })}>
                {n} nights
              </Choice>
            ))}
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-2xs text-ink-3">
            <RoleBadge role="human" compact /> Your answers. The model only asked.
          </p>
        </motion.section>

        <motion.section {...rise(3)} className="mt-6 rounded-[1.5rem] bg-sky-100 p-4">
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
      </div>

      <header className="absolute inset-x-0 top-0 flex items-center justify-between bg-[linear-gradient(180deg,var(--color-sky-50)_62%,transparent)] px-4 pb-5" style={{ paddingTop: 'calc(var(--safe-top) + 0.375rem)' }}>
        <BackButton onClick={() => go('describe')} />
        <TrustAndDemo />
      </header>

      <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,var(--color-sky-50)_58%,transparent)] px-5 pt-8" style={{ paddingBottom: 'calc(max(var(--safe-bottom), 1rem) + 0.5rem)' }}>
        <button type="button" disabled={!ready} onClick={() => go('group')} className="btn-ink h-14 w-full text-lg">
          {ready ? 'That is right' : 'Answer two questions to continue'}
          {ready && <ArrowRight weight="bold" className="h-4 w-4" />}
        </button>
      </div>
    </div>
  )
}
