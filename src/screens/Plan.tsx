import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { PaperPlaneTilt, Sun, CloudRain } from '@phosphor-icons/react'
import type { ViewMode } from '../data/types'
import { planFor, viewPlan } from '../data/planner'
import { TRIP } from '../data/trip'
import { useApp } from '../state/store'
import { useTrip } from '../state/trip'
import { BarcelonaMap } from '../map/BarcelonaMap'
import { BottomSheet, type Snap } from '../components/BottomSheet'
import { Timeline } from '../components/Timeline'
import { WhatChanged } from '../components/WhatChanged'
import { DayStats, MapWeather, WhyCard } from '../components/DayParts'
import { TrustAndDemo } from '../components/Chrome'
import { RoleBadge } from '../components/RoleBadge'
import { LogoMark } from '../components/Logo'
import { SPRING } from '../lib/useReduced'

const MODES: { id: ViewMode; label: string }[] = [
  { id: 'group', label: 'Group' },
  { id: 'nearest', label: 'Nearest stop' },
  { id: 'ana', label: 'Only Ana' },
]

const PEEK = 19.6
/** Starting value. The sheet sizes its half height so the "Why this plan" sentence sits clear of the tab bar. */
const HALF = 29.5

/** Screen 6, the hero: the map, the route, and the day in a glass sheet. */
export function PlanScreen() {
  const mapDay = useApp((s) => s.mapDay)
  const listDay = useApp((s) => s.listDay)
  const atmo = useApp((s) => s.atmo)
  const mode = useApp((s) => s.viewMode)
  const setMode = useApp((s) => s.setViewMode)
  const replan = useApp((s) => s.replan)
  const openDetail = useApp((s) => s.openDetail)
  const detail = useApp((s) => s.detail)
  const skip = useApp((s) => s.skip)
  const go = useApp((s) => s.go)
  const voted = useApp((s) => s.voted)
  const [snap, setSnap] = useState<Snap>('half')
  const trip = useTrip()
  const [half, setHalf] = useState(HALF)
  const [why, setWhy] = useState<HTMLParagraphElement | null>(null)

  const mapPlan = useMemo(() => viewPlan(mode, mapDay), [mode, mapDay])
  const listPlan = useMemo(() => viewPlan(mode, listDay), [mode, listDay])
  const group = useMemo(() => planFor(listDay), [listDay])
  const cardUp = replan?.cardVisible
  const effectiveSnap: Snap = cardUp ? 'full' : snap

  return (
    <div className="absolute inset-0">
      <BarcelonaMap
        plan={mapPlan}
        tone={mode === 'group' ? 'plan' : 'compare'}
        insets={{ top: 7.2, bottom: half }}
        onStop={openDetail}
      >
        <MapWeather weather={atmo} />
      </BarcelonaMap>

      {/* A soft veil so the header reads over the map */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[linear-gradient(180deg,oklch(0.975_0.012_240/0.9),oklch(0.975_0.012_240/0))]" />

      <header className="absolute inset-x-0 z-10 flex items-center justify-between px-4" style={{ top: 'calc(var(--safe-top) + 0.375rem)' }}>
        <div className="glass-thin flex h-10 items-center gap-2 rounded-full pl-1.5 pr-3.5">
          <LogoMark className="h-7 w-7" />
          <span className="text-sm font-semibold text-ink">{TRIP.city}</span>
          <span className="text-ink-4">/</span>
          <span className="flex items-center gap-1 text-xs text-ink-2">
            {atmo === 'rain' ? <CloudRain weight="fill" className="h-3.5 w-3.5 text-ocean" /> : <Sun weight="fill" className="h-3.5 w-3.5 text-saffron" />}
            {trip.dayShort}
          </span>
        </div>
        <TrustAndDemo />
      </header>

      <BottomSheet
        snap={effectiveSnap}
        onSnap={setSnap}
        peek={PEEK}
        half={HALF}
        topGap={6.6}
        clearTabs
        halfTo={why}
        onHalf={(v) => {
          // Hold the map still while a replan card is pushing the content down.
          if (!cardUp) setHalf(v)
        }}
        header={
          <div className="px-4 pb-3.5">
            <div className="flex items-center gap-2">
              <div role="tablist" aria-label="Compare plans" className="relative flex h-11 flex-1 items-center rounded-full bg-ink/6 p-1">
                {MODES.map((m) => {
                  const on = m.id === mode
                  return (
                    <button
                      key={m.id}
                      role="tab"
                      aria-selected={on}
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => setMode(m.id)}
                      className={`relative h-9 flex-1 whitespace-nowrap rounded-full text-[0.8125rem] font-semibold transition-colors duration-300 ${on ? 'text-ink' : 'text-ink-3'}`}
                    >
                      {on && (
                        <motion.span
                          layoutId="plan-mode"
                          transition={SPRING}
                          className="absolute inset-0 rounded-full bg-cloud shadow-[0_0.25rem_0.75rem_-0.25rem_oklch(0.3_0.07_250/0.3),0_0_0_1px_var(--color-line)]"
                        />
                      )}
                      <span className="relative">{m.label}</span>
                    </button>
                  )
                })}
              </div>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => go('vote')}
                aria-label="Send the plan to the group"
                className="btn-ink h-11 shrink-0 gap-1.5 pl-3 pr-3.5 text-sm"
              >
                <PaperPlaneTilt weight="fill" className="h-4 w-4" />
                {voted ? 'Group' : 'Send'}
              </button>
            </div>
            <div className="mt-4">
              <DayStats plan={listPlan} />
            </div>
          </div>
        }
      >
        <div className="flex flex-col gap-3 px-4 pt-0.5" style={{ paddingBottom: 'calc(max(var(--safe-bottom), 0.75rem) + 6rem)' }}>
          <WhatChanged />
          <WhyCard mode={mode} plan={listPlan} group={group} leadRef={setWhy} />
          <motion.div layout="position" className="flex items-center justify-between px-1 pt-1.5">
            <h2 className="font-display text-xl font-bold text-ink">{trip.dayLabel}</h2>
            <RoleBadge role="code" label="Scheduled by code" />
          </motion.div>
          <motion.div layout="position" className="-mx-1.5 -mt-2">
            <Timeline
              plan={listPlan}
              scope="plan"
              openId={detail}
              added={replan?.change.added}
              moved={replan?.change.moved}
              onOpen={openDetail}
              onSkip={mode === 'group' ? skip : undefined}
            />
          </motion.div>
          <p className="px-1 pt-1 text-center text-2xs text-ink-3">Demo with sample data. Prices and hours are not live.</p>
        </div>
      </BottomSheet>
    </div>
  )
}
