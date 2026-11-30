export type FriendId = 'ana' | 'ben' | 'carla'
export type StopId =
  | 'gothic'
  | 'boqueria'
  | 'tapas'
  | 'picasso'
  | 'rooftop'
  | 'sagrada'
  | 'guell'
  | 'beach'

/** Who produced a piece of content. The product rule, made visible. */
export type Role = 'ai' | 'code' | 'human'

export type Weather = 'sunny' | 'rain'
export type ScenarioId = 'sunny' | 'rain' | 'closed' | 'late'
export type ViewMode = 'group' | 'nearest' | 'ana'
export type Taste = 'Culture' | 'Food' | 'Party'

export interface Friend {
  id: FriendId
  name: string
  taste: Taste
  /** The words they used in the request. */
  ask: string
  color: string
  photo: string
}

export interface Stop {
  id: StopId
  name: string
  short: string
  area: string
  kind: 'indoor' | 'outdoor'
  /** EUR per person. 0 is free. */
  price: number
  /** Minutes spent there. */
  duration: number
  /** Minutes from midnight. */
  opens: number
  closes: number
  hoursLabel: string
  /** Position on the stylised map, in km. u runs along the coast, v runs inland. */
  pos: { u: number; v: number }
  photo: string
  thumb: string
  /** Taste match per friend on a sunny day. Rain multiplies outdoor stops by RAIN_FACTOR. */
  taste: Record<FriendId, number>
  blurb: string
  /** Model-voice sentence: why this stop is in the pool for this group. */
  why: string
  local: {
    /** Average rating in reviews written in Catalan or Spanish. */
    localRating: number
    localReviews: number
    /** Average rating in reviews written in other languages. */
    visitorRating: number
    visitorReviews: number
    score: number
    verdict: string
  }
}

export interface PlannedStop {
  id: StopId
  start: number
  end: number
  /** Walking minutes from the previous point (hotel for the first stop). */
  walkBefore: number
  /** Minutes spent waiting for the stop to open. */
  waitBefore: number
}

export interface Plan {
  order: StopId[]
  stops: PlannedStop[]
  weather: Weather
  dayStart: number
  happiness: Record<FriendId, number>
  leastHappy: number
  leastHappyFriend: FriendId
  total: number
  walkKm: number
  spend: number
  /** False if any stop falls outside its opening hours. */
  feasible: boolean
}

export type Tastes = Record<FriendId, Taste>

export interface DayState {
  scenario: ScenarioId
  skipped: StopId[]
  /** What each friend mostly wants. The default is Ana culture, Ben food, Carla party. */
  tastes: Tastes
}

export interface ChangeRow {
  label: string
  before: number
  after: number
  unit?: string
  decimals: number
  /** Whether a higher number is good news, bad news, or neutral. */
  better: 'higher' | 'lower' | 'none'
}

export interface Change {
  kind: 'rain' | 'closed' | 'late' | 'skip' | 'reset'
  /** iOS-style notification. */
  notification: { title: string; body: string }
  headline: string
  /** Plain-words explanation, in the model's voice. */
  summary: string
  removed: StopId[]
  added: StopId[]
  moved: StopId[]
  beforeLabel: string
  afterLabel: string
  rows: ChangeRow[]
  /** An honest cost of the change, if there is one. */
  tradeOff?: string
}
