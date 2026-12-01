import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CloudRain, Sun } from '@phosphor-icons/react'
import { fmtTime, nowFor, planFor } from '../data/planner'
import { STOPS } from '../data/stops'
import { useApp } from '../state/store'
import { useTrip } from '../state/trip'
import { BarcelonaMap } from '../map/BarcelonaMap'
import { BottomSheet, type Snap } from '../components/BottomSheet'
import { Timeline } from '../components/Timeline'
import { WhatChanged } from '../components/WhatChanged'
import { MapWeather } from '../components/DayParts'
import { Sky } from '../components/Atmosphere'
import { TrustAndDemo } from '../components/Chrome'
import { RoleBadge } from '../components/RoleBadge'
import type { Plan } from '../data/types'

const PEEK = 14.4
const HALF = 26.5

function status(plan: Plan, now: number): { lead: string; sub: string } {
  const here = plan.stops.find((s) => now >= s.start && now < s.end)
  if (here) return { lead: `At ${STOPS[here.id].short}`, sub: `${here.end - now} min left` }
  const next = plan.stops.find((s) => s.start > now)
  if (next) return { lead: `Next: ${STOPS[next.id].short}`, sub: `at ${fmtTime(next.start)}` }
  return { lead: 'Day complete', sub: 'Sleep well' }
}

/** Screen 10, the second hero: the live day. When something changes, the whole scene changes with it. */
export function TodayScreen() {
  const day = useApp((s) => s.day)
  const mapDay = useApp((s) => s.mapDay)
  const listDay = useApp((s) => s.listDay)
  const atmo = useApp((s) => s.atmo)
  const replan = useApp((s) => s.replan)
  const openDetail = useApp((s) => s.openDetail)
  const detail = useApp((s) => s.detail)
  const skip = useApp((s) => s.skip)
  const [snap, setSnap] = useState<Snap>('half')
  const trip = useTrip()
  const [half, setHalf] = useState(HALF)
  const [focusRow, setFocusRow] = useState<HTMLLIElement | null>(null)

  const mapPlan = useMemo(() => planFor(mapDay), [mapDay])
  const listPlan = useMemo(() => planFor(listDay), [listDay])
  const now = nowFor(listDay)
  const mapNow = nowFor(mapDay)
  const st = status(listPlan, now)
  const rain = atmo === 'rain'
  const cardUp = replan?.cardVisible
  const effectiveSnap: Snap = cardUp ? 'full' : snap
  const left = listPlan.stops.filter((s) => s.end > now).length

  return (
    <div className="absolute inset-0">
      <BarcelonaMap plan={mapPlan} now={mapNow} insets={{ top: 10.5, bottom: half }} onStop={openDetail}>
        <MapWeather weather={atmo} />
      </BarcelonaMap>

      {/* The sky. It is the weather report. */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[17rem]"
        style={{ maskImage: 'linear-gradient(180deg, black 42%, transparent)', WebkitMaskImage: 'linear-gradient(180deg, black 42%, transparent)' }}
      >
        <Sky weather={atmo} />
      </div>

      <header className="absolute inset-x-0 z-10 flex items-start justify-between px-5" style={{ top: 'calc(var(--safe-top) + 0.5rem)' }}>
        <div className={`transition-colors duration-1000 ${rain ? 'text-white' : 'text-ink'}`}>
          <p className={`text-xs font-medium transition-colors duration-1000 ${rain ? 'text-white/75' : 'text-ink-2'}`}>{trip.dayLabel}</p>
          <h1 className="font-display mt-0.5 text-4xl font-extrabold leading-10">Today</h1>
          <div className="mt-1.5 flex h-6 items-center gap-1.5 text-sm font-medium">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={atmo}
                initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
                transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
                className="flex items-center gap-1.5"
              >
                {rain ? <CloudRain weight="fill" className="h-4 w-4" /> : <Sun weight="fill" className="h-4 w-4 text-saffron" />}
                {rain ? '17°, rain from 19:00' : '24° and sunny'}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
        <TrustAndDemo tone={rain ? 'smoke' : 'glass'} />
      </header>

      <BottomSheet
        snap={effectiveSnap}
        onSnap={setSnap}
        peek={PEEK}
        half={HALF}
        topGap={6.6}
        clearTabs
        halfTo={focusRow}
        onHalf={(v) => {
          // Hold the map still while a replan card is pushing the content down.
          if (!cardUp) setHalf(v)
        }}
        header={
          <div className="flex items-end justify-between gap-3 px-5 pb-3.5">
            <div>
              <div className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.14em] text-ink-3">
                <span className="relative grid h-2 w-2 place-items-center">
                  <span className="absolute h-2 w-2 rounded-full bg-ocean-bright/50" style={{ animation: 'pulse-ring 2.2s var(--ease-out) infinite' }} />
                  <span className="h-1.5 w-1.5 rounded-full bg-ocean-bright" />
                </span>
                Now
              </div>
              <div className="font-display mt-1 text-4xl font-extrabold leading-9 text-ink">
                <span className="tnum">{fmtTime(now)}</span>
              </div>
            </div>
            <div className="min-w-0 pb-0.5 text-right">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={st.lead + st.sub}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3 }}
                >
                  <p className="truncate text-base font-semibold text-ink">{st.lead}</p>
                  <p className="text-xs text-ink-2">
                    {st.sub}
                    <span className="text-ink-4"> / </span>
                    {left} {left === 1 ? 'stop' : 'stops'} to go
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        }
      >
        <div className="flex flex-col gap-3 px-4 pt-0.5" style={{ paddingBottom: 'calc(max(var(--safe-bottom), 0.75rem) + 6rem)' }}>
          <WhatChanged />
          <motion.div layout="position" className="flex items-center justify-between px-1 pt-1">
            <h2 className="font-display text-xl font-bold text-ink">The day so far</h2>
            <RoleBadge role="code" label="Scheduled by code" />
          </motion.div>
          <motion.div layout="position" className="-mx-1.5 -mt-2">
            <Timeline
              plan={listPlan}
              now={now}
              scope="today"
              focusRef={setFocusRow}
              openId={detail}
              added={replan?.change.added}
              moved={replan?.change.moved}
              onOpen={openDetail}
              onSkip={skip}
            />
          </motion.div>
          <p className="px-1 pt-1 text-center text-2xs text-ink-3">
            {day.scenario === 'sunny' ? 'Live replanning is part of Trip Pass. ' : ''}Demo with sample data.
          </p>
        </div>
      </BottomSheet>
    </div>
  )
}
