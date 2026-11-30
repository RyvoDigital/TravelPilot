import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, ArrowsDownUp, Minus, Plus } from '@phosphor-icons/react'
import { useApp } from '../state/store'
import { STOPS } from '../data/stops'
import { RoleBadge } from './RoleBadge'
import { CountUp } from './CountUp'
import { SPRING, useReduced } from '../lib/useReduced'
import type { ChangeRow } from '../data/types'

function Row({ r, delay }: { r: ChangeRow; delay: number }) {
  const improved = r.better === 'higher' ? r.after > r.before : r.better === 'lower' ? r.after < r.before : false
  const worse = r.better === 'higher' ? r.after < r.before : r.better === 'lower' ? r.after > r.before : false
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: [0.23, 1, 0.32, 1] }}
      className="grid grid-cols-[1fr_auto_1rem_auto] items-baseline gap-x-2 py-1.5"
    >
      <span className="text-sm text-ink-2">{r.label}</span>
      <span className="tnum text-right text-sm text-ink-3">
        {r.unit === 'EUR' && 'EUR '}
        {r.before.toFixed(r.decimals)}
        {r.unit === 'km' && ' km'}
      </span>
      <ArrowRight className="h-3 w-3 self-center text-ink-4" />
      <span className={`font-display min-w-[4.2rem] text-right text-lg font-bold leading-none ${improved ? 'text-ocean' : worse ? 'text-warn' : 'text-ink'}`}>
        {r.unit === 'EUR' && <span className="text-sm font-semibold">EUR </span>}
        <CountUp value={r.after} from={r.before} decimals={r.decimals} duration={0.9} />
        {r.unit === 'km' && <span className="text-sm font-semibold"> km</span>}
      </span>
    </motion.div>
  )
}

/**
 * The explanation of a replan. All three roles show up in one card: code produced the
 * numbers, the model wrote the sentence, and a person accepts or undoes.
 */
export function WhatChanged({ className = '' }: { className?: string }) {
  const replan = useApp((s) => s.replan)
  const accept = useApp((s) => s.accept)
  const undo = useApp((s) => s.undo)
  const reduced = useReduced()
  const show = replan?.cardVisible
  return (
    <AnimatePresence initial={false}>
      {show && replan && (
        <motion.div
          key="what-changed"
          layout={reduced ? false : 'position'}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 26, scale: 0.97, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.22 } }}
          transition={{ ...SPRING, duration: 0.6 }}
          className={`card overflow-hidden rounded-[1.75rem] ${className}`}
        >
          <div className="px-4 pb-3 pt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-2xs font-semibold uppercase tracking-[0.14em] text-ink-3">What changed</span>
              <RoleBadge role="ai" label="Explained by the AI model" />
            </div>
            <h3 className="font-display mt-2 text-2xl font-extrabold leading-7 text-ink">{replan.change.headline}</h3>
            <p className="mt-1.5 text-base leading-[1.375rem] text-ink-2">{replan.change.summary}</p>

            {(replan.change.removed.length > 0 || replan.change.added.length > 0 || replan.change.moved.length > 0) && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {replan.change.removed.map((id) => (
                  <span key={id} className="hairline flex h-7 items-center gap-1.5 rounded-full pl-1 pr-2.5 text-xs font-medium text-ink-3 line-through decoration-ink-4">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-ink/8 text-ink-2">
                      <Minus weight="bold" className="h-2.5 w-2.5" />
                    </span>
                    {STOPS[id].short}
                  </span>
                ))}
                {replan.change.added.map((id) => (
                  <span key={id} className="flex h-7 items-center gap-1.5 rounded-full bg-ocean-soft pl-1 pr-2.5 text-xs font-semibold text-ocean">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-ocean text-cloud">
                      <Plus weight="bold" className="h-2.5 w-2.5" />
                    </span>
                    {STOPS[id].short}
                  </span>
                ))}
                {replan.change.moved.length > 0 && (
                  <span className="hairline flex h-7 items-center gap-1.5 rounded-full pl-1 pr-2.5 text-xs font-medium text-ink-2">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-ink/8">
                      <ArrowsDownUp weight="bold" className="h-2.5 w-2.5" />
                    </span>
                    {replan.change.moved.length === 1 ? `${STOPS[replan.change.moved[0]].short} moved` : `${replan.change.moved.length} stops moved`}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="mx-4 border-t border-line pb-1 pt-3">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-2xs font-medium text-ink-3">
                {replan.change.beforeLabel} <span className="text-ink-4">/</span> <span className="text-ink">{replan.change.afterLabel}</span>
              </span>
              <RoleBadge role="code" label="Calculated by code" />
            </div>
            {replan.change.rows.map((r, i) => (
              <Row key={r.label} r={r} delay={0.15 + i * 0.07} />
            ))}
            {replan.change.tradeOff && <p className="mt-1 text-xs leading-[1.125rem] text-ink-3">{replan.change.tradeOff}</p>}
          </div>

          <div className="flex items-center gap-2 p-3 pt-3">
            <button type="button" onClick={undo} className="press hairline h-12 flex-1 rounded-full bg-cloud text-base font-semibold text-ink">
              Undo
            </button>
            <button type="button" onClick={accept} className="btn-ink h-12 flex-[1.6] text-base">
              Accept the new plan
            </button>
          </div>
          <div className="flex items-center justify-center gap-1.5 pb-3.5 text-2xs text-ink-3">
            <RoleBadge role="human" compact />
            Nothing changes for the group until you accept.
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
