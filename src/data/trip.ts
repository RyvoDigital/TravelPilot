/** Whole-trip numbers. These match the written deliverables. */
export const TRIP = {
  city: 'Barcelona',
  country: 'Spain',
  dates: 'Thu 10 to Mon 14 June',
  dayLabel: 'Saturday 12 June',
  dayShort: 'Sat 12 Jun',
  nights: 4,
  people: 3,
  budgetEach: 1200,
  flightEach: 156,
  nightsEach: 472,
  foodEach: 225,
  totalEach: 853,
  hotel: { name: 'Casa Llum, El Born', perNight: 118, provider: 'Booking.com' },
  flight: {
    carrier: 'Vueling',
    out: { code: 'VY1009', from: 'MAD', to: 'BCN', dep: '07:25', arr: '08:40' },
    back: { code: 'VY1016', from: 'BCN', to: 'MAD', dep: '19:05', arr: '20:30' },
    provider: 'Skyscanner',
  },
  pricesCheckedAt: '08:40',
} as const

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
