import type { Stop, StopId } from './types'
import gothic from '../assets/photos/gothic.webp'
import gothicT from '../assets/photos/gothic-thumb.webp'
import boqueria from '../assets/photos/boqueria.webp'
import boqueriaT from '../assets/photos/boqueria-thumb.webp'
import tapas from '../assets/photos/tapas.webp'
import tapasT from '../assets/photos/tapas-thumb.webp'
import picasso from '../assets/photos/picasso.webp'
import picassoT from '../assets/photos/picasso-thumb.webp'
import rooftop from '../assets/photos/rooftop.webp'
import rooftopT from '../assets/photos/rooftop-thumb.webp'
import sagrada from '../assets/photos/sagrada.webp'
import sagradaT from '../assets/photos/sagrada-thumb.webp'
import guell from '../assets/photos/parkguell.webp'
import guellT from '../assets/photos/parkguell-thumb.webp'
import beach from '../assets/photos/barceloneta.webp'
import beachT from '../assets/photos/barceloneta-thumb.webp'

const h = (hh: number, mm = 0) => hh * 60 + mm

/**
 * The stop pool. Eight sample stops.
 * Taste values are the per-friend match on a sunny day; every happiness number in the app
 * is a sum of these (see planner.ts), so the scenarios stay consistent with each other.
 */
export const STOPS: Record<StopId, Stop> = {
  gothic: {
    id: 'gothic',
    name: 'Gothic Quarter walk',
    short: 'Gothic Quarter',
    area: 'Barri Gotic',
    kind: 'outdoor',
    price: 0,
    duration: 60,
    opens: h(0),
    closes: h(24),
    hoursLabel: 'Open streets, any time',
    pos: { u: 0, v: 0 },
    photo: gothic,
    thumb: gothicT,
    taste: { ana: 6, ben: 2, carla: 2 },
    blurb: 'Two thousand years of streets in one loop: the cathedral, the Bishop’s Bridge and the Roman walls.',
    why: 'Ana asked for art and history, and this is the densest hour of both in the city. It is free and it starts nine minutes from the hotel.',
    local: { localRating: 4.4, localReviews: 1280, visitorRating: 4.7, visitorReviews: 9140, score: 72, verdict: 'Liked by locals, loved by visitors' },
  },
  boqueria: {
    id: 'boqueria',
    name: 'Boqueria market',
    short: 'Boqueria',
    area: 'La Rambla',
    kind: 'indoor',
    price: 0,
    duration: 45,
    opens: h(8),
    closes: h(20, 30),
    hoursLabel: '08:00 to 20:30',
    pos: { u: -0.4, v: 0.1 },
    photo: boqueria,
    thumb: boqueriaT,
    taste: { ana: 1, ben: 6, carla: 2 },
    blurb: 'The covered market off La Rambla. Fruit, jamon, and a counter breakfast if you get there before eleven.',
    why: 'Ben asked for food, and the market is his strongest match in the pool. It is under a roof, so it survives a change in the weather.',
    local: { localRating: 3.9, localReviews: 2210, visitorRating: 4.6, visitorReviews: 18400, score: 58, verdict: 'Loved mostly by visitors' },
  },
  tapas: {
    id: 'tapas',
    name: 'Tapas lunch in El Born',
    short: 'Tapas lunch',
    area: 'El Born',
    kind: 'indoor',
    price: 20,
    duration: 75,
    opens: h(13),
    closes: h(16),
    hoursLabel: 'Kitchen 13:00 to 16:00',
    pos: { u: 0.5, v: -0.4 },
    photo: tapas,
    thumb: tapasT,
    taste: { ana: 1, ben: 5, carla: 5 },
    blurb: 'A standing bar on a side street off Passeig del Born. Order the bombas, the anchovies and whatever is on the board.',
    why: 'It is the one stop that works for two people at once: Ben for the food and Carla for the noise. The kitchen opens at 13:00, so the plan waits for it.',
    local: { localRating: 4.6, localReviews: 3350, visitorRating: 4.5, visitorReviews: 2890, score: 91, verdict: 'Loved by locals' },
  },
  picasso: {
    id: 'picasso',
    name: 'Picasso Museum',
    short: 'Picasso Museum',
    area: 'El Born',
    kind: 'indoor',
    price: 14,
    duration: 90,
    opens: h(10),
    closes: h(19),
    hoursLabel: '10:00 to 19:00',
    pos: { u: 0.36, v: -0.14 },
    photo: picasso,
    thumb: picassoT,
    taste: { ana: 6, ben: 1, carla: 3 },
    blurb: 'Five joined medieval palaces on Carrer Montcada, and the early work most people have never seen.',
    why: 'This is the art Ana asked for. It sits four minutes from lunch, which keeps the walking low for everyone else.',
    local: { localRating: 4.5, localReviews: 1960, visitorRating: 4.6, visitorReviews: 11200, score: 80, verdict: 'Loved by locals and visitors' },
  },
  rooftop: {
    id: 'rooftop',
    name: 'Rooftop drinks',
    short: 'Rooftop drinks',
    area: 'Placa de Catalunya',
    kind: 'outdoor',
    price: 15,
    duration: 90,
    opens: h(20),
    closes: h(24, 30),
    hoursLabel: 'Terrace from 20:00',
    pos: { u: 0.02, v: 0.62 },
    photo: rooftop,
    thumb: rooftopT,
    taste: { ana: 2, ben: 5, carla: 7 },
    blurb: 'An eighth-floor terrace above the old town. The first drink is included and the light is best just after eight.',
    why: 'Carla asked for nightlife, and this is her highest match in the pool. It is open air, so it is the first thing to go if rain comes.',
    local: { localRating: 4.0, localReviews: 640, visitorRating: 4.6, visitorReviews: 3120, score: 64, verdict: 'Loved mostly by visitors' },
  },
  sagrada: {
    id: 'sagrada',
    name: 'Sagrada Familia',
    short: 'Sagrada Familia',
    area: 'Eixample',
    kind: 'indoor',
    price: 26,
    duration: 90,
    opens: h(9),
    closes: h(20),
    hoursLabel: '09:00 to 20:00',
    pos: { u: 1.35, v: 1.717 },
    photo: sagrada,
    thumb: sagradaT,
    taste: { ana: 7, ben: 1, carla: 4 },
    blurb: 'Gaudi’s basilica. Inside, the columns branch like trees and the afternoon glass turns the nave orange.',
    why: 'It is Ana’s strongest match and it is indoors. It costs the most and sits 38 minutes from lunch, which is why it waits in reserve on a sunny day.',
    local: { localRating: 4.6, localReviews: 5200, visitorRating: 4.8, visitorReviews: 64100, score: 77, verdict: 'Loved by locals and visitors' },
  },
  guell: {
    id: 'guell',
    name: 'Park Guell',
    short: 'Park Guell',
    area: 'Gracia',
    kind: 'outdoor',
    price: 10,
    duration: 90,
    opens: h(9, 30),
    closes: h(19, 30),
    hoursLabel: '09:30 to 19:30',
    pos: { u: 1.01, v: 3.794 },
    photo: guell,
    thumb: guellT,
    taste: { ana: 1, ben: 4, carla: 2 },
    blurb: 'The mosaic terrace above Gracia, with the whole city and the sea laid out below it.',
    why: 'A long climb with a view at the end. It scores evenly rather than highly, so it only enters the plan when something better is unavailable.',
    local: { localRating: 3.8, localReviews: 1740, visitorRating: 4.5, visitorReviews: 41800, score: 61, verdict: 'Loved mostly by visitors' },
  },
  beach: {
    id: 'beach',
    name: 'Barceloneta beach',
    short: 'Barceloneta',
    area: 'Barceloneta',
    kind: 'outdoor',
    price: 0,
    duration: 75,
    opens: h(0),
    closes: h(24),
    hoursLabel: 'Open all day',
    pos: { u: 0.523, v: -1.387 },
    photo: beach,
    thumb: beachT,
    taste: { ana: 1, ben: 2, carla: 5 },
    blurb: 'The city beach, a quarter of an hour from El Born. Best in the last hour of light.',
    why: 'Free and close, and Carla would enjoy it. It does little for Ana, so it stays in reserve.',
    local: { localRating: 4.1, localReviews: 2480, visitorRating: 4.4, visitorReviews: 15600, score: 70, verdict: 'Liked by locals and visitors' },
  },
}

export const STOP_IDS = Object.keys(STOPS) as StopId[]

/** Where the group is staying. Routes start here. */
export const HOTEL = { name: 'Casa Llum', area: 'El Born', pos: { u: 0.62, v: -0.02 } }

type Node = StopId | 'hotel'

/** Walking minutes between points. Symmetric. Distance is minutes x 75 m (4.5 km/h). */
const WALK_PAIRS: [Node, Node, number][] = [
  ['hotel', 'gothic', 9], ['hotel', 'boqueria', 14], ['hotel', 'tapas', 3], ['hotel', 'picasso', 5],
  ['hotel', 'rooftop', 15], ['hotel', 'sagrada', 35], ['hotel', 'guell', 62], ['hotel', 'beach', 17],
  ['gothic', 'boqueria', 9], ['gothic', 'tapas', 10], ['gothic', 'picasso', 7], ['gothic', 'rooftop', 11],
  ['gothic', 'sagrada', 40], ['gothic', 'guell', 64], ['gothic', 'beach', 20],
  ['boqueria', 'tapas', 16], ['boqueria', 'picasso', 15], ['boqueria', 'rooftop', 10],
  ['boqueria', 'sagrada', 40], ['boqueria', 'guell', 60], ['boqueria', 'beach', 26],
  ['tapas', 'picasso', 4], ['tapas', 'rooftop', 20], ['tapas', 'sagrada', 38], ['tapas', 'guell', 62], ['tapas', 'beach', 14],
  ['picasso', 'rooftop', 18], ['picasso', 'sagrada', 40], ['picasso', 'guell', 63], ['picasso', 'beach', 15],
  ['rooftop', 'sagrada', 32], ['rooftop', 'guell', 50], ['rooftop', 'beach', 30],
  ['sagrada', 'guell', 40], ['sagrada', 'beach', 42],
  ['guell', 'beach', 78],
]

const WALK = new Map<string, number>()
for (const [a, b, m] of WALK_PAIRS) {
  WALK.set(`${a}>${b}`, m)
  WALK.set(`${b}>${a}`, m)
}

export function walkMinutes(a: Node, b: Node): number {
  if (a === b) return 0
  const m = WALK.get(`${a}>${b}`)
  if (m === undefined) throw new Error(`No walking time for ${a} to ${b}`)
  return m
}

export const KM_PER_WALK_MINUTE = 0.075
