import { create } from 'zustand'
import type { Change, DayState, FriendId, ScenarioId, StopId, Taste, ViewMode, Weather } from '../data/types'
import { describeChange, SUNNY_DAY, weatherOf } from '../data/planner'
import { bookingFor, clampDates, DEFAULT_FLIGHT, DEFAULT_STAY, TRIP } from '../data/trip'

export type Screen = 'welcome' | 'describe' | 'clarify' | 'group' | 'solving' | 'plan' | 'vote' | 'book' | 'today' | 'pass'
export type PipelineStep = 'listen' | 'clarify' | 'find' | 'solve' | 'explain' | 'approve' | 'adapt'
export type DemoEvent = Exclude<ScenarioId, 'sunny'>

/** The order the story is told in. Left and right arrows walk this list. */
export const STORY: Screen[] = ['welcome', 'describe', 'clarify', 'group', 'solving', 'plan', 'vote', 'book', 'today', 'pass']

export const PIPELINE: { id: PipelineStep; label: string; role: 'ai' | 'code' | 'human'; note: string }[] = [
  { id: 'listen', label: 'Listen', role: 'ai', note: 'Text, voice or a saved reel' },
  { id: 'clarify', label: 'Clarify', role: 'ai', note: 'Asks only for missing facts' },
  { id: 'find', label: 'Find', role: 'code', note: 'Places, hours and prices' },
  { id: 'solve', label: 'Solve', role: 'code', note: 'Least happy friend first' },
  { id: 'explain', label: 'Explain', role: 'ai', note: 'Why this plan, in plain words' },
  { id: 'approve', label: 'Approve', role: 'human', note: 'The group votes, a person books' },
  { id: 'adapt', label: 'Adapt', role: 'code', note: 'Replans when the day changes' },
]

const SCREEN_STEP: Record<Screen, PipelineStep | null> = {
  welcome: null,
  describe: 'listen',
  clarify: 'clarify',
  group: 'clarify',
  solving: 'find',
  plan: 'explain',
  vote: 'approve',
  book: 'approve',
  today: 'adapt',
  pass: null,
}

const SUNNY = SUNNY_DAY

export interface Replan {
  prev: DayState
  next: DayState
  change: Change
  cardVisible: boolean
}

export interface Notice {
  id: number
  title: string
  body: string
  kind: Change['kind']
}

interface AppState {
  screen: Screen
  /** 1 when moving forward through the story, -1 when moving back. */
  dir: 1 | -1
  pipelineOverride: PipelineStep | null

  /** First night of the trip, as a day of June. */
  start: number
  nights: number
  /** EUR per person for the whole trip. */
  budgetEach: number
  /** True once the person has set or confirmed the dates and nights themselves. */
  answered: boolean
  flightId: string
  stayId: string
  /** Which Trip Pass is active, if any. */
  pass: 'trip' | 'annual' | null
  /** True while a full-width sheet is up, so the tab bar steps out of the way. */
  modal: boolean
  savedPlace: StopId | null

  /** The logical state of the day. */
  day: DayState
  /** Staged copies, so a replan can be choreographed: sky first, then route, then timeline. */
  atmo: Weather
  mapDay: DayState
  listDay: DayState
  replan: Replan | null
  notice: Notice | null
  toast: string | null

  viewMode: ViewMode
  detail: StopId | null
  trustOpen: boolean
  demoOpen: boolean
  /** True while the screen has dipped to the dark AI surface. */
  aiDark: boolean
  voted: boolean
  booked: { flight: boolean; hotel: boolean }
  /** Bumps to restart one-shot sequences (solving, vote). */
  runId: number

  go: (screen: Screen) => void
  step: (delta: 1 | -1) => void
  setPipeline: (step: PipelineStep | null) => void
  setTaste: (friend: FriendId, taste: Taste) => void
  setDates: (patch: { start?: number; nights?: number }) => void
  setBudget: (eur: number) => void
  confirmAnswers: () => void
  chooseFlight: (id: string) => void
  chooseStay: (id: string) => void
  setPass: (pass: 'trip' | 'annual' | null) => void
  setModal: (open: boolean) => void
  savePlace: (id: StopId | null) => void
  setViewMode: (mode: ViewMode) => void
  openDetail: (id: StopId | null) => void
  setTrust: (open: boolean) => void
  setDemo: (open: boolean) => void
  setAiDark: (on: boolean) => void
  setVoted: (v: boolean) => void
  book: (what: 'flight' | 'hotel') => void
  fire: (event: DemoEvent) => void
  skip: (id: StopId) => void
  accept: () => void
  undo: () => void
  reset: () => void
  dismissNotice: () => void
  showCard: () => void
}

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

let timers: number[] = []
const clearTimers = () => {
  timers.forEach((t) => window.clearTimeout(t))
  timers = []
}
const later = (ms: number, fn: () => void) => {
  timers.push(window.setTimeout(fn, reduced() ? 0 : ms))
}

let noticeId = 0
let toastTimer = 0

export const useApp = create<AppState>((set, get) => ({
  screen: 'welcome',
  dir: 1,
  pipelineOverride: null,
  start: TRIP.defaults.start,
  nights: TRIP.defaults.nights,
  budgetEach: TRIP.defaults.budgetEach,
  answered: false,
  flightId: DEFAULT_FLIGHT,
  stayId: DEFAULT_STAY,
  pass: null,
  modal: false,
  savedPlace: null,
  day: SUNNY,
  atmo: 'sunny',
  mapDay: SUNNY,
  listDay: SUNNY,
  replan: null,
  notice: null,
  toast: null,
  viewMode: 'group',
  detail: null,
  trustOpen: false,
  demoOpen: false,
  aiDark: false,
  voted: false,
  booked: { flight: false, hotel: false },
  runId: 0,

  go: (screen) =>
    set((s) => ({
      screen,
      dir: STORY.indexOf(screen) >= STORY.indexOf(s.screen) ? 1 : -1,
      pipelineOverride: null,
      detail: null,
      demoOpen: false,
      aiDark: false,
      modal: false,
      runId: s.runId + 1,
    })),
  step: (delta) => {
    const s = get()
    if (s.trustOpen) return set({ trustOpen: false })
    if (s.detail) return set({ detail: null })
    const i = STORY.indexOf(s.screen) + delta
    if (i < 0 || i >= STORY.length) return
    s.go(STORY[i])
  },
  setPipeline: (step) => set({ pipelineOverride: step }),
  setTaste: (friend, taste) => {
    clearTimers()
    set((s) => {
      // A new taste is a new problem: start the day again from the sunny default.
      const day: DayState = { scenario: 'sunny', skipped: [], tastes: { ...s.day.tastes, [friend]: taste } }
      return { day, mapDay: day, listDay: day, atmo: 'sunny', replan: null, notice: null, viewMode: 'group', voted: false }
    })
  },
  setDates: (patch) => set((s) => ({ ...clampDates(patch.start ?? s.start, patch.nights ?? s.nights), answered: true })),
  setBudget: (eur) => {
    const L = TRIP.limits
    set({ budgetEach: Math.max(L.minBudget, Math.min(L.maxBudget, Math.round(eur / L.budgetStep) * L.budgetStep)) })
  },
  confirmAnswers: () => set({ answered: true }),
  chooseFlight: (flightId) => set((s) => ({ flightId, booked: { ...s.booked, flight: false } })),
  chooseStay: (stayId) => set((s) => ({ stayId, booked: { ...s.booked, hotel: false } })),
  setPass: (pass) => set({ pass }),
  setModal: (modal) => set({ modal }),
  savePlace: (id) => set({ savedPlace: id }),
  setViewMode: (viewMode) => set({ viewMode }),
  openDetail: (detail) => set({ detail }),
  setTrust: (trustOpen) => set({ trustOpen, demoOpen: false }),
  setDemo: (demoOpen) => set({ demoOpen }),
  setAiDark: (aiDark) => set({ aiDark }),
  setVoted: (voted) => set({ voted }),
  book: (what) => set((s) => ({ booked: { ...s.booked, [what]: true } })),

  fire: (event) => {
    const s = get()
    const start = () => {
      const cur = get()
      if (cur.day.scenario === event && cur.day.skipped.length === 0) {
        // Already there. Re-surface the explanation instead of replaying.
        if (cur.replan) set({ replan: { ...cur.replan, cardVisible: true } })
        return
      }
      clearTimers()
      // Every event is a what-if from the sunny plan, so the before and after numbers
      // always compare against Scenario A, whatever was showing a moment ago.
      const prev: DayState = { scenario: 'sunny', skipped: [], tastes: cur.day.tastes }
      const next: DayState = { scenario: event, skipped: [], tastes: prev.tastes }
      const change = describeChange(prev, next)
      // Name the flight the person actually chose.
      const flight = bookingFor({ nights: cur.nights, budgetEach: cur.budgetEach, flightId: cur.flightId, stayId: cur.stayId }).flight
      change.notification.title = change.notification.title.replace('VY1009', flight.code)
      set({
        day: next,
        viewMode: 'group',
        detail: null,
        demoOpen: false,
        trustOpen: false,
        atmo: 'sunny',
        mapDay: prev,
        listDay: prev,
        replan: { prev, next, change, cardVisible: false },
        notice: { id: ++noticeId, kind: change.kind, ...change.notification },
      })
      // Staged so the eye can follow: notification, atmosphere, route, timeline, explanation.
      later(500, () => set({ atmo: weatherOf(next.scenario) }))
      later(1000, () => set({ mapDay: next }))
      later(1450, () => set({ listDay: next }))
      later(2150, () => get().showCard())
      later(5200, () => get().dismissNotice())
    }
    if (s.screen !== 'today' && s.screen !== 'plan') {
      s.go('today')
      window.setTimeout(start, reduced() ? 0 : 650)
    } else start()
  },

  skip: (id) => {
    clearTimers()
    const prev = get().day
    const next: DayState = { ...prev, skipped: [...prev.skipped, id] }
    const change = describeChange(prev, next, id)
    set({
      day: next,
      viewMode: 'group',
      detail: null,
      atmo: weatherOf(prev.scenario),
      mapDay: prev,
      listDay: next,
      replan: { prev, next, change, cardVisible: false },
      notice: null,
    })
    later(350, () => set({ mapDay: next }))
    later(950, () => get().showCard())
  },

  showCard: () => set((s) => (s.replan ? { replan: { ...s.replan, cardVisible: true } } : {})),

  accept: () => {
    clearTimers()
    window.clearTimeout(toastTimer)
    set({ replan: null, notice: null, toast: 'Plan updated for Ana, Ben and Carla' })
    toastTimer = window.setTimeout(() => set({ toast: null }), 2600)
  },

  undo: () => {
    const r = get().replan
    if (!r) return
    clearTimers()
    set({ day: r.prev, replan: null, notice: null, listDay: r.prev })
    later(200, () => set({ mapDay: r.prev }))
    later(450, () => set({ atmo: weatherOf(r.prev.scenario) }))
  },

  reset: () => {
    clearTimers()
    const s = get()
    const dirty = s.day.scenario !== 'sunny' || s.day.skipped.length > 0
    const SUNNY: DayState = { scenario: 'sunny', skipped: [], tastes: s.day.tastes }
    set({
      day: SUNNY,
      viewMode: 'group',
      replan: null,
      demoOpen: false,
      notice: dirty ? { id: ++noticeId, kind: 'reset', title: 'Day reset', body: 'Back to the sunny plan.' } : null,
      listDay: SUNNY,
    })
    later(200, () => set({ mapDay: SUNNY }))
    later(450, () => set({ atmo: 'sunny' }))
    later(2400, () => get().dismissNotice())
  },

  dismissNotice: () => set({ notice: null }),
}))

export const usePipelineStep = () => useApp((s) => s.pipelineOverride ?? SCREEN_STEP[s.screen])

/** Screens that sit behind the floating tab bar. */
export const TAB_SCREENS: Screen[] = ['plan', 'today', 'vote', 'pass']
