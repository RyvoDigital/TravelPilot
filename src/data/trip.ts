import hotelPhoto from '../assets/photos/hotel.webp'
import guesthousePhoto from '../assets/photos/stay-guesthouse.webp'
import apartmentPhoto from '../assets/photos/stay-apartment.webp'
import fourstarPhoto from '../assets/photos/stay-fourstar.webp'
import fivestarPhoto from '../assets/photos/stay-fivestar.webp'
import palacePhoto from '../assets/photos/stay-palace.webp'

/**
 * Whole-trip facts. The defaults match the written deliverables:
 * Thu 10 to Mon 14 June, 4 nights, EUR 1,200 each, and a trip total of EUR 853 each
 * (flight 156, four nights 472, food 225).
 */
export const TRIP = {
  city: 'Barcelona',
  country: 'Spain',
  month: 'June',
  people: 3,
  pricesCheckedAt: '08:40',
  /** EUR each, per day. Days are nights plus one. */
  foodPerDay: 45,
  defaults: { start: 10, nights: 4, budgetEach: 1200 },
  limits: { minNights: 3, maxNights: 7, firstDay: 7, lastDay: 20, minBudget: 600, maxBudget: 2000, budgetStep: 50 },
} as const

// --- Dates -----------------------------------------------------------------

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
/** 1 June of the trip's year is a Tuesday, so 10 June is a Thursday. */
export const weekday = (day: number) => WEEKDAYS[(((2 + day - 1) % 7) + 7) % 7]
export const weekdayShort = (day: number) => weekday(day).slice(0, 3)
export const datesLabel = (start: number, nights: number) => `${weekdayShort(start)} ${start} to ${weekdayShort(start + nights)} ${start + nights} ${TRIP.month}`
/** The day the app plans in detail: the third day of the trip. With the default dates that is Saturday 12 June. */
export const planDayOf = (start: number) => start + 2

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
export const numberWord = (n: number) => NUMBER_WORDS[n] ?? String(n)

/** Keep a date range inside the calendar strip and the allowed number of nights. */
export function clampDates(start: number, nights: number): { start: number; nights: number } {
  const L = TRIP.limits
  const n = Math.max(L.minNights, Math.min(L.maxNights, Math.round(nights)))
  const s = Math.max(L.firstDay, Math.min(L.lastDay - n, Math.round(start)))
  return { start: s, nights: n }
}

// --- Booking options -------------------------------------------------------

export interface FlightOption {
  id: string
  carrier: string
  code: string
  backCode: string
  dep: string
  arr: string
  /** EUR each, return. */
  price: number
  note: string
}

export interface StayOption {
  id: string
  name: string
  kind: string
  area: string
  /** EUR each, per night. */
  perNight: number
  photo: string
  note: string
}

export const FLIGHT_ROUTE = { from: 'MAD', to: 'BCN', provider: 'Skyscanner' } as const
export const STAY_PROVIDER = 'Booking.com'

export const FLIGHTS: FlightOption[] = [
  { id: 'ryanair', carrier: 'Ryanair', code: 'FR6341', backCode: 'FR6342', dep: '06:10', arr: '07:25', price: 128, note: 'Earliest and cheapest' },
  { id: 'vueling', carrier: 'Vueling', code: 'VY1009', backCode: 'VY1016', dep: '07:25', arr: '08:40', price: 156, note: 'Lands in time for a 09:00 start' },
  { id: 'iberia', carrier: 'Iberia', code: 'IB3012', backCode: 'IB3019', dep: '10:15', arr: '11:35', price: 194, note: 'A later start on the first day' },
  { id: 'aireuropa', carrier: 'Air Europa', code: 'UX7701', backCode: 'UX7708', dep: '13:40', arr: '15:00', price: 239, note: 'Afternoon, changeable ticket' },
]

export const STAYS: StayOption[] = [
  { id: 'guesthouse', name: 'Hostal Marina', kind: 'Guesthouse', area: 'Barceloneta', perNight: 62, photo: guesthousePhoto, note: 'Simple rooms, shared terrace' },
  { id: 'apartment', name: 'Pis Sant Pere', kind: 'Apartment', area: 'Sant Pere', perNight: 84, photo: apartmentPhoto, note: 'Three bedrooms and a kitchen' },
  { id: 'casa-llum', name: 'Casa Llum', kind: 'Boutique hotel', area: 'El Born', perNight: 118, photo: hotelPhoto, note: 'Nine minutes from the Gothic Quarter' },
  { id: 'fourstar', name: 'Hotel Aribau', kind: '4-star hotel', area: 'Eixample', perNight: 149, photo: fourstarPhoto, note: 'Rooftop pool, breakfast included' },
  { id: 'fivestar', name: 'Gran Hotel Laietana', kind: '5-star hotel', area: 'Gothic Quarter', perNight: 236, photo: fivestarPhoto, note: 'Spa and a terrace over the cathedral' },
  { id: 'palace', name: 'Palau Montcada', kind: '5-star palace hotel', area: 'Passeig de Gracia', perNight: 310, photo: palacePhoto, note: 'A restored modernist palace' },
]

export const DEFAULT_FLIGHT = 'vueling'
export const DEFAULT_STAY = 'casa-llum'

export const foodDaysOf = (nights: number) => nights + 1
export const foodCostOf = (nights: number) => foodDaysOf(nights) * TRIP.foodPerDay
export const stayCostOf = (stay: StayOption, nights: number) => stay.perNight * nights

export interface Booking {
  flight: FlightOption
  stay: StayOption
  flightCost: number
  stayCost: number
  foodCost: number
  foodDays: number
  /** EUR each, for the whole trip. */
  total: number
  /** Options that keep the whole trip within the budget, given the other choice. */
  flights: FlightOption[]
  stays: StayOption[]
  hiddenFlights: number
  hiddenStays: number
  /** False when even the cheapest trip is over the budget. */
  fits: boolean
  /** True when the requested choice was over budget and a cheaper one was picked instead. */
  adjusted: boolean
}

/**
 * The booking facts for a trip. Pure: given the nights, the budget each and the options the
 * person asked for, it returns the options that fit, how many were hidden, and the total.
 * If the requested pair is over budget it keeps the flight if it can and steps the stay down.
 */
export function bookingFor(input: { nights: number; budgetEach: number; flightId?: string; stayId?: string }): Booking {
  const { nights, budgetEach } = input
  const food = foodCostOf(nights)
  const total = (f: FlightOption, s: StayOption) => f.price + stayCostOf(s, nights) + food
  const wantF = FLIGHTS.find((f) => f.id === input.flightId) ?? FLIGHTS.find((f) => f.id === DEFAULT_FLIGHT)!
  const wantS = STAYS.find((s) => s.id === input.stayId) ?? STAYS.find((s) => s.id === DEFAULT_STAY)!
  const byPrice = <T,>(list: T[], price: (x: T) => number) => [...list].sort((a, b) => price(a) - price(b))
  const cheapF = byPrice(FLIGHTS, (f) => f.price)[0]
  const cheapS = byPrice(STAYS, (s) => s.perNight)[0]

  let flight = wantF
  let stay = wantS
  if (total(flight, stay) > budgetEach) {
    // Keep the flight, take the best stay that fits. Failing that, the cheapest flight too.
    const stayWith = (f: FlightOption) => byPrice(STAYS, (s) => -s.perNight).find((s) => total(f, s) <= budgetEach)
    const kept = stayWith(wantF)
    if (kept) stay = kept
    else {
      flight = cheapF
      stay = stayWith(cheapF) ?? cheapS
    }
  }
  const fits = total(flight, stay) <= budgetEach
  const flights = fits ? FLIGHTS.filter((f) => total(f, stay) <= budgetEach) : [flight]
  const stays = fits ? STAYS.filter((s) => total(flight, s) <= budgetEach) : [stay]
  return {
    flight,
    stay,
    flightCost: flight.price,
    stayCost: stayCostOf(stay, nights),
    foodCost: food,
    foodDays: foodDaysOf(nights),
    total: total(flight, stay),
    flights,
    stays,
    hiddenFlights: FLIGHTS.length - flights.length,
    hiddenStays: STAYS.length - stays.length,
    fits,
    adjusted: flight.id !== wantF.id || stay.id !== wantS.id,
  }
}

export const REQUEST = {
  context: 'A long weekend in Barcelona, about 1,200 euros each.',
  tastes: 'Art for Ana, tapas for Ben, nightlife for Carla.',
} as const

/** The language step from the team's real test, shown as a receipt on the Clarify screen. */
export const REAL_TEST = {
  prompt: 'a long weekend somewhere warm-ish in Spain, around 300 euros each',
  understood: [
    { field: 'Destination', value: 'unknown' },
    { field: 'Nights', value: 'unknown' },
    { field: 'Budget', value: 'EUR 900 for the group' },
  ],
  asked: ['Which exact dates?', 'How many nights?'],
} as const

export const PASS = {
  free: ['Plan a trip', 'Edit the plan', 'Booking links'],
  trip: { price: 9, per: 'per trip', features: ['Group votes', 'Live replanning'] },
  annual: { price: 39, per: 'per year', features: ['Every trip, all year'] },
} as const
