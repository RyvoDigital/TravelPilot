import { AirplaneLanding, ArrowCounterClockwise, CloudRain, LockKey } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import type { ComponentType } from 'react'
import type { Role } from '../data/types'
import { PIPELINE, useApp, usePipelineStep, type DemoEvent, type Screen } from '../state/store'
import { LogoMark, Wordmark } from './Logo'
import { ROLE, RoleBadge, RoleGlyph } from './RoleBadge'
import { SPRING } from '../lib/useReduced'

const STEP_SCREEN: Record<string, Screen> = {
  listen: 'describe',
  clarify: 'clarify',
  find: 'solving',
  solve: 'solving',
  explain: 'plan',
  approve: 'vote',
  adapt: 'today',
}

const DOT: Record<Role, string> = { ai: 'bg-iris', code: 'bg-ocean', human: 'bg-ink' }

function Kbd({ children }: { children: string }) {
  return (
    <kbd className="grid h-6 min-w-6 place-items-center rounded-md bg-cloud/80 px-1.5 font-sans text-2xs font-semibold text-ink-2 shadow-[0_0_0_1px_var(--color-line),0_1px_0_1px_var(--color-line)]">
      {children}
    </kbd>
  )
}

function Heading({ children }: { children: string }) {
  return <h2 className="mb-3 text-2xs font-semibold uppercase tracking-[0.14em] text-ink-3">{children}</h2>
}

/** Left of the phone: where we are in the story. */
export function StoryRail() {
  const current = usePipelineStep()
  const go = useApp((s) => s.go)
  const idx = PIPELINE.findIndex((p) => p.id === current)
  return (
    <aside className="rail flex w-[17.5rem] flex-col justify-center gap-10">
      <div className="flex items-center gap-3">
        <span className="keep-ink"><LogoMark className="h-10 w-10" /></span>
        <div>
          <Wordmark className="block text-xl leading-none text-ink" />
          <span className="mt-1 block text-xs text-ink-3">A travel companion for the whole group</span>
        </div>
      </div>

      <nav aria-label="Pipeline">
        <Heading>Seven steps</Heading>
        <ol className="relative">
          {PIPELINE.map((p, i) => {
            const active = p.id === current
            const done = idx > -1 && i < idx
            return (
              <li key={p.id} className={`relative ${active ? 'keep-ink' : ''}`}>
                {active && (
                  <motion.span
                    layoutId="rail-step"
                    transition={SPRING}
                    className="glass absolute -inset-x-3 inset-y-0 rounded-2xl"
                  />
                )}
                <button
                  type="button"
                  onClick={() => go(STEP_SCREEN[p.id])}
                  className="relative flex w-full items-center gap-3 py-2.5 text-left"
                >
                  <span className={`tnum w-5 text-xs font-medium ${active ? 'text-ink' : 'text-ink-4'}`}>{String(i + 1).padStart(2, '0')}</span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={`font-display block text-xl font-bold leading-6 transition-colors duration-300 ${
                        active ? 'text-ink' : done ? 'text-ink-2' : 'text-ink-3'
                      }`}
                    >
                      {p.label}
                    </span>
                    <span
                      className={`block overflow-hidden text-xs text-ink-2 transition-[max-height,opacity] duration-300 ease-(--ease-out) ${
                        active ? 'max-h-5 opacity-100' : 'max-h-0 opacity-0'
                      }`}
                    >
                      {p.note}
                    </span>
                  </span>
                  <span
                    title={ROLE[p.role].label}
                    className={`keep-ink grid h-5 w-5 place-items-center rounded-full transition-opacity duration-300 ${
                      p.role === 'human' ? 'bg-ink text-cloud' : p.role === 'ai' ? 'bg-iris-soft text-iris' : 'bg-ocean-soft text-ocean'
                    } ${active ? 'opacity-100' : 'opacity-45'}`}
                  >
                    <RoleGlyph role={p.role} className="h-2.5 w-2.5" />
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>

      <div className="flex items-center gap-2 text-xs text-ink-3">
        <Kbd>{'←'}</Kbd>
        <Kbd>{'→'}</Kbd>
        <span className="ml-1">Step through the story</span>
      </div>
    </aside>
  )
}

const EVENTS: { id: DemoEvent | 'reset'; label: string; hint: string; key: string; icon: ComponentType<{ className?: string; weight?: 'regular' | 'fill' | 'bold' }> }[] = [
  { id: 'rain', label: 'Rain forecast', hint: 'Outdoor stops lose value', key: '1', icon: CloudRain },
  { id: 'closed', label: 'Museum closed', hint: 'Picasso Museum, today', key: '2', icon: LockKey },
  { id: 'late', label: 'Flight lands late', hint: 'Day starts at 12:30', key: '3', icon: AirplaneLanding },
  { id: 'reset', label: 'Reset day', hint: 'Back to the sunny plan', key: 'R', icon: ArrowCounterClockwise },
]

/** Right of the phone: the demo controls and the who-does-what legend. */
export function ControlRail() {
  const fire = useApp((s) => s.fire)
  const reset = useApp((s) => s.reset)
  const scenario = useApp((s) => s.day.scenario)
  const setTrust = useApp((s) => s.setTrust)
  return (
    <aside className="rail flex w-[17.5rem] flex-col justify-center gap-10">
      <section>
        <Heading>Change the day</Heading>
        <div className="flex flex-col gap-2">
          {EVENTS.map((e) => {
            const on = e.id === scenario
            const Icon = e.icon
            return (
              <button
                key={e.id}
                type="button"
                onClick={() => (e.id === 'reset' ? reset() : fire(e.id))}
                className={`keep-ink press flex items-center gap-3 rounded-2xl py-2.5 pl-3 pr-2.5 text-left transition-colors duration-300 ${
                  on ? 'bg-ink text-cloud shadow-[0_1rem_1.5rem_-1rem_var(--color-ink)]' : 'glass-thin text-ink'
                }`}
              >
                <Icon weight={on ? 'fill' : 'regular'} className="h-5 w-5 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold leading-5">{e.label}</span>
                  <span className={`block text-2xs ${on ? 'text-cloud/65' : 'text-ink-3'}`}>{e.hint}</span>
                </span>
                <Kbd>{e.key}</Kbd>
              </button>
            )
          })}
        </div>
      </section>

      <section>
        <Heading>Who does what</Heading>
        <ul className="flex flex-col gap-3">
          {(['ai', 'code', 'human'] as Role[]).map((r) => (
            <li key={r} className="flex items-center gap-2.5">
              <span className={`h-1.5 w-1.5 rounded-full ${DOT[r]}`} />
              <span className="keep-ink flex"><RoleBadge role={r} /></span>
              <span className="text-xs text-ink-2">{ROLE[r].line}</span>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setTrust(true)} className="press mt-4 text-xs font-medium text-ink-2 underline decoration-ink-4 underline-offset-4">
          How TravelPilot decides
        </button>
      </section>

      <p className="text-2xs leading-4 text-ink-3">Demo with sample data. Prices and hours are not live.</p>
    </aside>
  )
}
