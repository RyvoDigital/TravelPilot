import type { Change, ChangeRow, DayState, FriendId, Plan, PlannedStop, ScenarioId, StopId, Taste, Tastes, ViewMode, Weather } from './types'
import { FRIEND_IDS, FRIENDS } from './friends'
import { KM_PER_WALK_MINUTE, STOP_IDS, STOPS, walkMinutes } from './stops'

/**
 * The fact layer. Pure functions, no AI, no network.
 * Everything the interface shows as a number comes out of this file.
 */

/** Rain multiplies the value of an outdoor stop by this. */
export const RAIN_FACTOR = 0.3
/** A day on foot is capped here when the planner looks for a replacement stop. */
export const MAX_WALK_KM = 9
export const DAY_START = 9 * 60
export const LATE_START = 12 * 60 + 30

const round1 = (n: number) => Math.round(n * 10) / 10

export const DEFAULT_TASTES: Tastes = { ana: 'Culture', ben: 'Food', carla: 'Party' }
export const SUNNY_DAY: DayState = { scenario: 'sunny', skipped: [], tastes: DEFAULT_TASTES }
export const isDefaultTastes = (t: Tastes) => FRIEND_IDS.every((f) => t[f] === DEFAULT_TASTES[f])

/** Each taste is a row of the taste table: how much someone with that taste enjoys each stop. */
const PROFILE_OF: Record<Taste, FriendId> = { Culture: 'ana', Food: 'ben', Party: 'carla' }
const tasteFor = (id: StopId, taste: Taste) => STOPS[id].taste[PROFILE_OF[taste]]

/** The stop order the solver settled on for each scenario. */
export const SCENARIO_ORDER: Record<ScenarioId, StopId[]> = {
  // A. Sunny day, the default.
  sunny: ['gothic', 'boqueria', 'tapas', 'picasso', 'rooftop'],
  // B. Rain forecast. Rooftop out, Sagrada Familia in, the museum moves before lunch.
  rain: ['gothic', 'boqueria', 'picasso', 'tapas', 'sagrada'],
  // C. Picasso Museum closed. Sagrada Familia and Park Guell in, Rooftop out.
  closed: ['gothic', 'boqueria', 'tapas', 'sagrada', 'guell'],
  // D. Flight lands late. Same five stops, new order, day starts 12:30.
  late: ['boqueria', 'tapas', 'picasso', 'gothic', 'rooftop'],
}

export const COMPARISON_ORDER: Record<Exclude<ViewMode, 'group'>, StopId[]> = {
  // What a simple route tool does: always walk to the nearest stop.
  nearest: ['tapas', 'picasso', 'gothic', 'rooftop'],
  // What you get if the solver only listens to Ana.
  ana: ['gothic', 'picasso', 'tapas', 'sagrada', 'guell'],
}

export const weatherOf = (s: ScenarioId): Weather => (s === 'rain' ? 'rain' : 'sunny')
export const dayStartOf = (s: ScenarioId) => (s === 'late' ? LATE_START : DAY_START)
const closedIn = (s: ScenarioId): StopId[] => (s === 'closed' ? ['picasso'] : [])

/** Schedule an ordered list of stops and score it. */
export function evaluate(order: StopId[], weather: Weather = 'sunny', dayStart = DAY_START, tastes: Tastes = DEFAULT_TASTES): Plan {
  let clock = dayStart
  let prev: StopId | 'hotel' = 'hotel'
  let walk = 0
  let feasible = true
  const stops: PlannedStop[] = []

  for (const id of order) {
    const stop = STOPS[id]
    const w = walkMinutes(prev, id)
    const arrive = clock + w
    const start = Math.max(arrive, stop.opens)
    const end = start + stop.duration
    if (end > stop.closes) feasible = false
    stops.push({ id, start, end, walkBefore: w, waitBefore: start - arrive })
    walk += w
    clock = end
    prev = id
  }

  const happiness = {} as Record<FriendId, number>
  for (const f of FRIEND_IDS) {
    let sum = 0
    for (const id of order) {
      const stop = STOPS[id]
      sum += tasteFor(id, tastes[f]) * (weather === 'rain' && stop.kind === 'outdoor' ? RAIN_FACTOR : 1)
    }
    happiness[f] = round1(sum)
  }

  let leastHappyFriend: FriendId = FRIEND_IDS[0]
  for (const f of FRIEND_IDS) if (happiness[f] < happiness[leastHappyFriend]) leastHappyFriend = f

  return {
    order,
    stops,
    weather,
    dayStart,
    happiness,
    leastHappy: happiness[leastHappyFriend],
    leastHappyFriend,
    total: round1(FRIEND_IDS.reduce((s, f) => s + happiness[f], 0)),
    walkKm: round1(walk * KM_PER_WALK_MINUTE),
    spend: order.reduce((s, id) => s + STOPS[id].price, 0),
    feasible,
  }
}

/** Fairness first, then the group total, then less walking. */
function better(a: Plan, b: Plan): boolean {
  if (a.leastHappy !== b.leastHappy) return a.leastHappy > b.leastHappy
  if (a.total !== b.total) return a.total > b.total
  return a.walkKm < b.walkKm
}

/**
 * Remove a stop and put the best remaining stop in its place.
 * The replacement takes the same slot if that fits its opening hours;
 * otherwise it goes wherever it fits with the least walking.
 */
function replaceStop(order: StopId[], skip: StopId, unavailable: StopId[], weather: Weather, dayStart: number, tastes: Tastes): StopId[] {
  const index = order.indexOf(skip)
  if (index === -1) return order
  const rest = order.filter((id) => id !== skip)
  const candidates = STOP_IDS.filter((id) => !rest.includes(id) && !unavailable.includes(id))

  let best: Plan | null = null
  for (const c of candidates) {
    const sameSlot = evaluate([...rest.slice(0, index), c, ...rest.slice(index)], weather, dayStart, tastes)
    const fits = (p: Plan) => p.feasible && p.walkKm <= MAX_WALK_KM
    let placed: Plan | null = fits(sameSlot) ? sameSlot : null
    if (!placed) {
      for (let i = 0; i <= rest.length; i++) {
        const p = evaluate([...rest.slice(0, i), c, ...rest.slice(i)], weather, dayStart, tastes)
        if (fits(p) && (!placed || p.walkKm < placed.walkKm)) placed = p
      }
    }
    if (placed && (!best || better(placed, best))) best = placed
  }
  return best ? best.order : rest
}

/** How many ordered five-stop days exist in a pool of eight. The solver looks at all of them. */
export const DAYS_COMPARED = 8 * 7 * 6 * 5 * 4

const solved = new Map<string, StopId[]>()

/**
 * The solver, for when the group changes its tastes: look at every ordered day of five
 * stops, keep the ones that fit opening hours and a walkable distance, and take the one
 * where the least happy friend does best, then the best group total, then the least walking.
 * `only` scores a single friend instead, for the "Only Ana" comparison.
 */
function solve(tastes: Tastes, weather: Weather, dayStart: number, unavailable: StopId[], only?: FriendId): StopId[] {
  const key = JSON.stringify([tastes, weather, dayStart, unavailable, only])
  const hit = solved.get(key)
  if (hit) return hit
  const pool = STOP_IDS.filter((id) => !unavailable.includes(id))
  let best: Plan | null = null
  const beats = (a: Plan, b: Plan) => (only ? a.happiness[only] > b.happiness[only] || (a.happiness[only] === b.happiness[only] && a.walkKm < b.walkKm) : better(a, b))
  const visit = (order: StopId[]) => {
    if (order.length === Math.min(5, pool.length)) {
      const p = evaluate(order, weather, dayStart, tastes)
      // A day should start in the morning, not wait at the hotel for lunch to open.
      const startsOnTime = p.stops[0].start - dayStart <= 90
      if (p.feasible && startsOnTime && p.walkKm <= MAX_WALK_KM && (!best || beats(p, best))) best = p
      return
    }
    for (const id of pool) if (!order.includes(id)) visit([...order, id])
  }
  visit([])
  const order = (best as Plan | null)?.order ?? SCENARIO_ORDER.sunny.filter((id) => !unavailable.includes(id))
  solved.set(key, order)
  return order
}

export function orderFor(state: DayState): StopId[] {
  const weather = weatherOf(state.scenario)
  const dayStart = dayStartOf(state.scenario)
  const unavailable = [...closedIn(state.scenario)]
  // With the default tastes the day is the one from the written deliverables.
  let order = isDefaultTastes(state.tastes) ? SCENARIO_ORDER[state.scenario] : solve(state.tastes, weather, dayStart, unavailable)
  for (const skip of state.skipped) {
    unavailable.push(skip)
    order = replaceStop(order, skip, unavailable, weather, dayStart, state.tastes)
  }
  return order
}

/** The group plan for the current state of the day. */
export function planFor(state: DayState): Plan {
  return evaluate(orderFor(state), weatherOf(state.scenario), dayStartOf(state.scenario), state.tastes)
}

/** The plan to draw for a comparison view. Comparisons are always shown for a sunny day from 09:00. */
export function viewPlan(mode: ViewMode, state: DayState): Plan {
  if (mode === 'group') return planFor(state)
  const order = mode === 'nearest' || isDefaultTastes(state.tastes) ? COMPARISON_ORDER[mode] : solve(state.tastes, 'sunny', DAY_START, [], 'ana')
  return evaluate(order, 'sunny', DAY_START, state.tastes)
}

/** What the day's clock reads in the Today view. */
export function nowFor(state: DayState): number {
  return state.scenario === 'late' ? 8 * 60 + 5 : 10 * 60 + 42
}

// ---------------------------------------------------------------------------
// Words. In the product these sentences come from the language model, which is
// only allowed to phrase facts the functions above have produced.
// ---------------------------------------------------------------------------

const list = (ids: StopId[]) => {
  const names = ids.map((id) => STOPS[id].name)
  if (names.length <= 1) return names.join('')
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

export const fmt1 = (n: number) => n.toFixed(1)

export function whyText(mode: ViewMode, plan: Plan, group: Plan): { lead: string; detail: string } {
  if (mode === 'nearest') {
    return {
      lead: `Shortest walk, but ${FRIENDS[plan.leastHappyFriend].name} pays for it.`,
      detail: `Always walking to the nearest stop covers only ${fmt1(plan.walkKm)} km. It also reaches lunch four hours before the kitchen opens and never gets to the market. The least happy friend scores ${fmt1(plan.leastHappy)} against ${fmt1(group.leastHappy)} in the group plan.`,
    }
  }
  if (mode === 'ana') {
    return {
      lead: 'Ana’s best day. Not the group’s.',
      detail: `Ana scores ${fmt1(plan.happiness.ana)}, her best. Ben falls to ${fmt1(plan.happiness.ben)} (${fmt1(group.happiness.ben)} in the group plan). The group total is ${fmt1(plan.total)} against ${fmt1(group.total)}.`,
    }
  }
  const least = FRIENDS[plan.leastHappyFriend].name
  const others = FRIEND_IDS.filter((f) => f !== plan.leastHappyFriend)
    .map((f) => `${FRIENDS[f].name} ${fmt1(plan.happiness[f])}`)
    .join(' and ')
  return {
    lead: 'This plan lifts the least happy friend first, then the group total.',
    detail: `${least} is the hardest to please today, at ${fmt1(plan.leastHappy)}. With that settled, the day adds what the group enjoys most: ${others}. It costs EUR ${plan.spend} each and ${fmt1(plan.walkKm)} km on foot.`,
  }
}

const row = (label: string, before: number, after: number, decimals: number, better: ChangeRow['better'], unit?: string): ChangeRow => ({
  label,
  before,
  after,
  decimals,
  better,
  unit,
})

function standardRows(before: Plan, after: Plan): ChangeRow[] {
  return [
    row('Least happy friend', before.leastHappy, after.leastHappy, 1, 'higher'),
    row('Group total', before.total, after.total, 1, 'higher'),
    row('Walking', before.walkKm, after.walkKm, 1, 'lower', 'km'),
    row('Spend each', before.spend, after.spend, 0, 'lower', 'EUR'),
  ]
}

function diff(before: Plan, after: Plan) {
  const removed = before.order.filter((id) => !after.order.includes(id))
  const added = after.order.filter((id) => !before.order.includes(id))
  const moved = after.stops
    .filter((s) => {
      const b = before.stops.find((x) => x.id === s.id)
      return b && b.start !== s.start
    })
    .map((s) => s.id)
  return { removed, added, moved }
}

/** Explain a replan: what changed between two states of the day, with before and after numbers. */
export function describeChange(prev: DayState, next: DayState, skippedNow?: StopId): Change {
  const before = planFor(prev)
  const after = planFor(next)
  const { removed, added, moved } = diff(before, after)
  const base = { removed, added, moved, beforeLabel: 'Before', afterLabel: 'Now', rows: standardRows(before, after) }

  if (skippedNow) {
    const name = STOPS[skippedNow].name
    const takes = added.length ? `${list(added)} takes its place.` : 'Nothing in the pool fits the gap, so the day gets shorter.'
    const dir = after.leastHappy > before.leastHappy ? 'rises' : after.leastHappy < before.leastHappy ? 'falls' : 'stays'
    const least =
      dir === 'stays'
        ? `Least happy friend stays at ${fmt1(after.leastHappy)}.`
        : `Least happy friend ${dir} from ${fmt1(before.leastHappy)} to ${fmt1(after.leastHappy)}.`
    const costs: string[] = []
    if (after.spend > before.spend) costs.push(`EUR ${after.spend} each instead of EUR ${before.spend}`)
    if (after.walkKm > before.walkKm) costs.push(`${fmt1(after.walkKm)} km on foot instead of ${fmt1(before.walkKm)} km`)
    return {
      ...base,
      kind: 'skip',
      notification: { title: `${STOPS[skippedNow].short} skipped`, body: added.length ? `${list(added)} takes its place. Tap to see what changed.` : 'Your day was replanned.' },
      headline: `You skipped the ${name.replace(/^the /i, '')}`,
      summary: `${takes} ${least}`,
      tradeOff: costs.length ? `The cost: ${costs.join(', and ')}.` : undefined,
    }
  }

  if (next.scenario === 'rain') {
    // The honest comparison is against keeping the sunny plan in the rain.
    const kept = evaluate(before.order, 'rain', before.dayStart, next.tastes)
    return {
      ...base,
      kind: 'rain',
      notification: { title: 'Rain from 19:00', body: 'Your evening was replanned. Tap to see what changed.' },
      headline: 'Rain applied',
      summary: `Removed ${list(removed)}. Added ${list(added)}. Rain lowers the value of outdoor stops, so the plan favours indoor ones.`,
      beforeLabel: 'Sunny plan, kept',
      afterLabel: 'Replanned',
      rows: [
        row('Group total', kept.total, after.total, 1, 'higher'),
        row('Least happy friend', kept.leastHappy, after.leastHappy, 1, 'higher'),
        row('Walking', kept.walkKm, after.walkKm, 1, 'lower', 'km'),
        row('Spend each', kept.spend, after.spend, 0, 'lower', 'EUR'),
      ],
      tradeOff: `The cost: ${fmt1(after.walkKm)} km on foot instead of ${fmt1(kept.walkKm)} km, and EUR ${after.spend} each instead of EUR ${kept.spend}.`,
    }
  }

  if (next.scenario === 'closed') {
    return {
      ...base,
      kind: 'closed',
      notification: { title: 'Picasso Museum is closed today', body: 'Your afternoon was replanned. Tap to see what changed.' },
      headline: 'Picasso Museum closed',
      summary: `${list(added)} ${added.length > 1 ? 'come' : 'comes'} in.${
        removed.some((id) => id !== 'picasso') ? ` ${list(removed.filter((id) => id !== 'picasso'))} drops out to keep the day at five stops.` : ''
      } Every stop still fits its opening hours.`,
      tradeOff: `The cost: walking rises from ${fmt1(before.walkKm)} km to ${fmt1(after.walkKm)} km.`,
    }
  }

  if (next.scenario === 'late') {
    return {
      ...base,
      kind: 'late',
      notification: { title: 'Flight VY1009 lands late', body: 'New arrival 11:40. Your day now starts at 12:30.' },
      headline: 'Flight lands late',
      summary: `The day now starts at 12:30. The same five stops, in a new order. Lunch and the market still fit their opening hours. Least happy friend stays at ${fmt1(after.leastHappy)}.`,
    }
  }

  return {
    ...base,
    kind: 'reset',
    notification: { title: 'Day reset', body: 'Back to the sunny plan.' },
    headline: 'Back to the sunny plan',
    summary: 'Sunny day, all eight stops available, start at 09:00.',
  }
}

export const fmtTime = (min: number) => {
  const h = Math.floor(min / 60) % 24
  const m = min % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export const fmtPrice = (eur: number) => (eur === 0 ? 'Free' : `EUR ${eur}`)

/** Candidate days the solver "considers" in the Solve animation. Real evaluations, worst to best. */
export const SOLVE_CANDIDATES: StopId[][] = [
  ['guell', 'gothic', 'beach', 'rooftop'],
  ['gothic', 'boqueria', 'tapas', 'beach', 'rooftop'],
  COMPARISON_ORDER.nearest,
  SCENARIO_ORDER.closed,
  SCENARIO_ORDER.sunny,
]
