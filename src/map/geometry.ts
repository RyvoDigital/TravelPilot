/**
 * A hand-built vector map of central Barcelona. No tiles, no API.
 *
 * Coordinates are in km on a frame rotated about 45 degrees from north, the way the
 * city is usually drawn: u runs along the coast (south-west to north-east), v runs
 * inland toward the hills. The Eixample grid is axis-aligned in this frame.
 * World units are metres: x = u * 1000, y = -v * 1000.
 */

export type UV = [number, number]

const X = (u: number) => Math.round(u * 1000)
const Y = (v: number) => Math.round(-v * 1000)
const pt = ([u, v]: UV) => `${X(u)} ${Y(v)}`

export const toWorld = (p: { u: number; v: number }) => ({ x: p.u * 1000, y: -p.v * 1000 })

function poly(points: UV[], close = true): string {
  return `M${points.map(pt).join('L')}${close ? 'Z' : ''}`
}

/** Catmull-Rom spline through the points, as cubic beziers. */
function smooth(points: UV[], close = false): string {
  const n = points.length
  const at = (i: number) => (close ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))])
  let d = `M${pt(points[0])}`
  const last = close ? n : n - 1
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1)
    const p1 = at(i)
    const p2 = at(i + 1)
    const p3 = at(i + 2)
    const c1: UV = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2: UV = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += `C${pt(c1)} ${pt(c2)} ${pt(p2)}`
  }
  return close ? `${d}Z` : d
}

function inside([u, v]: UV, region: UV[]): boolean {
  let hit = false
  for (let i = 0, j = region.length - 1; i < region.length; j = i++) {
    const [ui, vi] = region[i]
    const [uj, vj] = region[j]
    if (vi > v !== vj > v && u < ((uj - ui) * (v - vi)) / (vj - vi) + ui) hit = !hit
  }
  return hit
}

function rng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// --- Coast -----------------------------------------------------------------

const COAST: UV[] = [
  [-16, -0.4], [-8, -0.6], [-3.6, -0.82], [-2.5, -0.95], [-1.75, -1.1], [-1.2, -1.04], [-0.84, -0.92], [-0.62, -0.8],
  [-0.3, -0.81], [0.04, -0.85], [0.26, -0.85],
  [0.25, -1.02], [0.15, -1.34], [0.05, -1.7], [-0.03, -1.98],
  [0.07, -2.1], [0.2, -2.02], [0.34, -1.78], [0.5, -1.57],
  [0.76, -1.45], [1.1, -1.39], [1.45, -1.34],
  [1.6, -1.44], [1.78, -1.44], [1.86, -1.28],
  [2.3, -1.2], [3.0, -1.1], [3.9, -0.98], [8, -0.5], [16, 0.2],
]

const BEACH: UV[] = [
  [0.22, -1.96], [0.36, -1.72], [0.52, -1.52], [0.78, -1.4], [1.1, -1.34], [1.42, -1.29],
]
const BEACH_2: UV[] = [[1.9, -1.22], [2.3, -1.15], [3.0, -1.05], [3.9, -0.93], [8, -0.45]]

// --- Districts -------------------------------------------------------------

const OLD_TOWN: UV[] = [
  [-0.6, -0.76], [-0.84, -0.3], [-1.0, 0.12], [-0.96, 0.36], [-0.56, 0.62], [-0.13, 0.68],
  [0.42, 0.48], [0.78, 0.32], [0.75, -0.05], [0.71, -0.4], [0.5, -0.72], [0.26, -0.82], [0.04, -0.82], [-0.3, -0.78],
]

const EIXAMPLE: UV[] = [
  [-3.6, 0.8], [-2.38, 0.8], [-1.32, -0.3], [-0.98, -0.34], [-1.12, 0.12], [-1.08, 0.42],
  [-0.58, 0.74], [-0.13, 0.8], [0.44, 0.6], [0.88, 0.44], [0.9, 0.02], [1.4, 0.02], [1.4, -1.14],
  [3.9, -0.8], [3.9, 3.17], [1.07, 3.17], [1.07, 2.24], [-0.52, 2.24], [-0.52, 2.77], [-3.6, 2.77],
]

const GRACIA: UV[] = [[-0.5, 2.26], [1.05, 2.26], [1.05, 3.15], [-0.5, 3.15]]

const UPTOWN: UV[] = [
  [-3.6, 2.8], [-0.54, 2.8], [-0.54, 3.19], [1.05, 3.19], [3.9, 3.19], [3.9, 3.6], [1.55, 3.52],
  [1.38, 3.6], [1.0, 3.44], [0.66, 3.56], [-0.2, 3.46], [-3.6, 3.42],
]

const BARCELONETA: UV[] = [
  [0.3, -0.97], [0.46, -1.02], [0.6, -1.36], [0.42, -1.56], [0.24, -1.9], [0.06, -1.92], [0.12, -1.62], [0.2, -1.3],
]

const POBLE_SEC: UV[] = [[-2.3, 0.7], [-1.36, -0.28], [-1.5, -0.4], [-2.0, 0.12], [-2.5, 0.52]]

const CIUTADELLA: UV[] = [
  [0.84, -0.1], [1.3, -0.08], [1.32, -0.66], [0.86, -0.68],
]
const MONTJUIC: UV[] = [
  [-3.9, -0.7], [-2.3, -0.86], [-1.66, -0.98], [-1.3, -0.72], [-1.52, -0.42], [-2.02, 0.08], [-2.56, 0.5], [-3.6, 0.52],
]
const PARK_GUELL: UV[] = [[0.7, 3.62], [1.0, 3.5], [1.36, 3.66], [1.42, 3.96], [1.1, 4.12], [0.74, 4.0]]
const HILL_A: UV[] = [[1.62, 3.92], [2.2, 3.72], [2.8, 4.0], [2.6, 4.7], [1.8, 4.7]]
const HILL_B: UV[] = [[-1.2, 3.72], [-0.4, 3.58], [0.1, 3.95], [-0.4, 4.5], [-1.3, 4.3]]
const HILL_C: UV[] = [[-4.4, 3.7], [-2.4, 3.62], [-1.9, 4.2], [-2.6, 5.2], [-4.6, 5.4]]
const HILL_D: UV[] = [[-1.2, 4.9], [0.6, 4.6], [2.2, 5.0], [4.4, 4.7], [5.2, 6.4], [1.0, 7.0], [-2.0, 6.4]]

// --- Blocks ----------------------------------------------------------------

const PITCH = 0.1333
const GRID_U0 = -0.05 // Passeig de Gracia
const GRID_V0 = 0.85 // Gran Via
export const SAGRADA_BLOCK: UV = [GRID_U0 + 10.5 * PITCH, GRID_V0 + 6.5 * PITCH]

/** The Cerda grid: square blocks with chamfered corners and open courtyards. */
function eixample(): { blocks: string; yards: string } {
  const half = PITCH / 2 - 0.011
  const c = 0.024
  const yard = half - 0.026
  let blocks = ''
  let yards = ''
  for (let i = -28; i <= 30; i++) {
    for (let j = -16; j <= 18; j++) {
      const cu = GRID_U0 + (i + 0.5) * PITCH
      const cv = GRID_V0 + (j + 0.5) * PITCH
      const corners: UV[] = [[cu - half, cv - half], [cu + half, cv - half], [cu + half, cv + half], [cu - half, cv + half]]
      if (!corners.every((p) => inside(p, EIXAMPLE))) continue
      if (Math.abs(cu - SAGRADA_BLOCK[0]) < 0.01 && Math.abs(cv - SAGRADA_BLOCK[1]) < 0.01) continue
      blocks += poly([
        [cu - half + c, cv - half], [cu + half - c, cv - half], [cu + half, cv - half + c], [cu + half, cv + half - c],
        [cu + half - c, cv + half], [cu - half + c, cv + half], [cu - half, cv + half - c], [cu - half, cv - half + c],
      ])
      yards += poly([[cu - yard, cv - yard], [cu + yard, cv - yard], [cu + yard, cv + yard], [cu - yard, cv + yard]])
    }
  }
  return { blocks, yards }
}

interface BlockOpts {
  pu: number
  pv: number
  rot: number
  gap: number
  jitter: number
  seed: number
  /** Chance of leaving a block out, for a looser fabric. */
  skip?: number
}

/** Irregular fabric: a rotated grid of jittered quads, kept where they fall inside the region. */
function fabric(region: UV[], o: BlockOpts): string {
  const rand = rng(o.seed)
  const us = region.map((p) => p[0])
  const vs = region.map((p) => p[1])
  const cu = (Math.min(...us) + Math.max(...us)) / 2
  const cv = (Math.min(...vs) + Math.max(...vs)) / 2
  const span = Math.max(Math.max(...us) - Math.min(...us), Math.max(...vs) - Math.min(...vs))
  const cos = Math.cos(o.rot)
  const sin = Math.sin(o.rot)
  const tr = (a: number, b: number): UV => [cu + a * cos - b * sin, cv + a * sin + b * cos]
  const nu = Math.ceil(span / o.pu)
  const nv = Math.ceil(span / o.pv)
  let d = ''
  for (let i = -nu; i <= nu; i++) {
    for (let j = -nv; j <= nv; j++) {
      const w = (o.pu - o.gap) / 2
      const hgt = (o.pv - o.gap) / 2
      const jit = () => (rand() - 0.5) * o.jitter
      const a = i * o.pu
      const b = j * o.pv
      const quad: UV[] = [
        tr(a - w + jit(), b - hgt + jit()), tr(a + w + jit(), b - hgt + jit()),
        tr(a + w + jit(), b + hgt + jit()), tr(a - w + jit(), b + hgt + jit()),
      ]
      const drop = o.skip ? rand() < o.skip : false
      if (drop || !quad.every((p) => inside(p, region))) continue
      d += poly(quad)
    }
  }
  return d
}

// --- Streets ---------------------------------------------------------------

const DIAGONAL: UV[] = [[-3.6, 4.08], [0.04, 2.09], [2.18, 0.92], [3.9, -0.02]]
const MERIDIANA: UV[] = [[1.36, 0.0], [2.18, 0.92], [3.9, 2.64]]
const RAMBLA: UV[] = [[-0.13, 0.64], [-0.28, 0.12], [-0.44, -0.4], [-0.57, -0.76]]
const LAIETANA: UV[] = [[0.2, 0.54], [0.19, 0.0], [0.17, -0.82]]
const FERRAN: UV[] = [[-0.3, 0.03], [0.0, 0.0], [0.19, -0.02], [0.76, -0.13]]
const PARALLEL: UV[] = [[-0.62, -0.78], [-1.34, -0.3], [-2.36, 0.82]]
const GRAN_DE_GRACIA: UV[] = [[-0.03, 2.12], [0.02, 2.7], [0.1, 3.2], [0.3, 3.5]]
const TRAV_DALT: UV[] = [[-0.5, 3.36], [0.4, 3.42], [1.0, 3.38], [1.8, 3.5], [3.9, 3.62]]
const HILL_ROAD: UV[] = [[0.3, 3.5], [0.56, 3.72], [0.5, 3.98], [0.8, 4.2], [1.3, 4.3], [1.9, 4.9]]
const COAST_ROAD: UV[] = [[-0.62, -0.72], [-0.3, -0.73], [0.26, -0.76], [0.62, -0.92], [0.82, -1.3], [1.45, -1.22], [2.3, -1.08], [3.9, -0.86]]
const BREAKWATER: UV[] = [[-0.03, -1.98], [-0.5, -1.9], [-1.3, -1.62], [-2.0, -1.5]]
const PIER: UV[] = [[-0.26, -0.8], [-0.16, -0.8], [-0.1, -1.18], [-0.34, -1.3], [-0.42, -1.2], [-0.24, -1.1]]
const OLYMPIC_PIER: UV[] = [[1.58, -1.44], [1.56, -1.62], [1.84, -1.6], [1.82, -1.52], [1.64, -1.54], [1.64, -1.44]]

const line = (u1: number, v1: number, u2: number, v2: number) => poly([[u1, v1], [u2, v2]], false)

export interface MapLabel {
  text: string
  x: number
  y: number
  /** Degrees. */
  rotate?: number
  tier: 'district' | 'street' | 'water'
}

const label = (text: string, u: number, v: number, tier: MapLabel['tier'], rotate = 0): MapLabel => ({ text, x: X(u), y: Y(v), tier, rotate })

function build() {
  const grid = eixample()
  return {
    bounds: { x: X(-3.6), y: Y(4.9), w: 7500, h: 7600 },
    land: `${smooth(COAST)}L${pt([16, 16])}L${pt([-16, 16])}Z`,
    coast: smooth(COAST),
    beaches: [smooth(BEACH), smooth(BEACH_2)],
    parks: [smooth(MONTJUIC, true), smooth(PARK_GUELL, true), smooth(HILL_A, true), smooth(HILL_B, true), smooth(HILL_C, true), smooth(HILL_D, true)],
    ciutadella: poly(CIUTADELLA),
    oldTownBase: smooth(OLD_TOWN, true),
    oldTown: fabric(OLD_TOWN, { pu: 0.082, pv: 0.064, rot: -0.3, gap: 0.014, jitter: 0.016, seed: 7 }),
    barceloneta: fabric(BARCELONETA, { pu: 0.036, pv: 0.094, rot: -0.33, gap: 0.011, jitter: 0, seed: 3 }),
    gracia: fabric(GRACIA, { pu: 0.086, pv: 0.07, rot: 0.2, gap: 0.014, jitter: 0.012, seed: 11 }),
    uptown: fabric(UPTOWN, { pu: 0.13, pv: 0.1, rot: -0.12, gap: 0.02, jitter: 0.02, seed: 19, skip: 0.08 }),
    pobleSec: fabric(POBLE_SEC, { pu: 0.09, pv: 0.07, rot: -0.82, gap: 0.014, jitter: 0.006, seed: 5 }),
    blocks: grid.blocks,
    yards: grid.yards,
    sagradaBlock: poly([
      [SAGRADA_BLOCK[0] - 0.052, SAGRADA_BLOCK[1] - 0.052], [SAGRADA_BLOCK[0] + 0.052, SAGRADA_BLOCK[1] - 0.052],
      [SAGRADA_BLOCK[0] + 0.052, SAGRADA_BLOCK[1] + 0.052], [SAGRADA_BLOCK[0] - 0.052, SAGRADA_BLOCK[1] + 0.052],
    ]),
    piers: [poly(PIER), poly(OLYMPIC_PIER)],
    breakwater: smooth(BREAKWATER),
    avenues: [
      { d: poly(DIAGONAL, false), w: 52 },
      { d: poly(MERIDIANA, false), w: 44 },
      { d: line(-3.6, GRID_V0, 3.9, GRID_V0), w: 46 }, // Gran Via
      { d: line(GRID_U0, 0.74, GRID_U0, 2.12), w: 56 }, // Passeig de Gracia
      { d: line(GRID_U0 + 6 * PITCH, 0.44, GRID_U0 + 6 * PITCH, 2.24), w: 46 }, // Passeig de Sant Joan
      { d: line(-3.6, GRID_V0 + 3 * PITCH, 3.9, GRID_V0 + 3 * PITCH), w: 30 }, // Arago
      { d: line(GRID_U0 + 11 * PITCH, -1.2, GRID_U0 + 11 * PITCH, 3.17), w: 30 }, // Marina
      { d: smooth(PARALLEL), w: 40 },
      { d: smooth(COAST_ROAD), w: 30 },
      { d: smooth(TRAV_DALT), w: 30 },
    ],
    lanes: [
      { d: smooth(RAMBLA), w: 34 },
      { d: smooth(LAIETANA), w: 26 },
      { d: smooth(FERRAN), w: 13 },
      { d: smooth(GRAN_DE_GRACIA), w: 18 },
      { d: smooth(HILL_ROAD), w: 16 },
    ],
    rambla: smooth(RAMBLA),
    squares: [
      { x: X(-0.13), y: Y(0.69), r: 78 }, // Placa de Catalunya
      { x: X(2.18), y: Y(0.92), r: 105 }, // Glories
      { x: X(-2.36), y: Y(0.84), r: 70 }, // Placa d'Espanya
    ],
    labels: [
      label('EIXAMPLE', -1.25, 1.52, 'district'),
      label('EIXAMPLE', 2.3, 1.55, 'district'),
      label('GÒTIC', -0.06, -0.5, 'district'),
      label('EL RAVAL', -0.66, 0.26, 'district'),
      label('EL BORN', 0.5, -0.56, 'district'),
      label('GRÀCIA', 0.34, 2.74, 'district'),
      label('BARCELONETA', 0.31, -1.34, 'district', 72),
      label('POBLENOU', 2.55, -0.34, 'district'),
      label('MONTJUÏC', -2.35, -0.3, 'district'),
      label('SANT ANTONI', -1.62, 0.58, 'district'),
      label('EL CARMEL', 2.2, 4.25, 'district'),
      label('Mediterranean Sea', 1.75, -2.05, 'water'),
      label('Port Vell', -0.62, -1.42, 'water'),
      label('La Rambla', -0.39, -0.14, 'street', 72.5),
      label('Passeig de Gràcia', GRID_U0 + 0.005, 1.48, 'street', -90),
      label('Avinguda Diagonal', -1.52, 2.99, 'street', 28.6),
      label('Gran Via', 1.52, GRID_V0 - 0.004, 'street'),
      label('Via Laietana', 0.2, 0.22, 'street', 90),
      label('Avinguda Meridiana', 2.95, 1.73, 'street', -45),
    ] as MapLabel[],
  }
}

/** Built once. A few hundred blocks of path data. */
export const MAP = build()

// --- Routes ----------------------------------------------------------------

export interface XY {
  x: number
  y: number
}

export interface Leg {
  a: XY
  c: XY
  b: XY
}

/**
 * A route through the given points, one gently bowed curve per leg. Each leg bows to the
 * left of the direction of travel, so going out and coming back never draw on top of
 * each other.
 */
export function routeLegs(points: { u: number; v: number }[]): Leg[] {
  const legs: Leg[] = []
  for (let i = 1; i < points.length; i++) {
    const a = toWorld(points[i - 1])
    const b = toWorld(points[i])
    const dx = b.x - a.x
    const dy = b.y - a.y
    const len = Math.hypot(dx, dy) || 1
    const bow = Math.min(len * 0.2, 320)
    legs.push({ a, b, c: { x: (a.x + b.x) / 2 + (dy / len) * bow, y: (a.y + b.y) / 2 - (dx / len) * bow } })
  }
  return legs
}

export function legsPath(legs: Leg[], project: (p: XY) => XY): string {
  if (!legs.length) return ''
  const f = (p: XY) => {
    const q = project(p)
    return `${q.x.toFixed(1)} ${q.y.toFixed(1)}`
  }
  let d = `M${f(legs[0].a)}`
  for (const l of legs) d += `Q${f(l.c)} ${f(l.b)}`
  return d
}

/** Point a fraction t (0..1) of the way along a leg. */
export function onLeg(l: Leg, t: number): XY {
  const k = Math.max(0, Math.min(1, t))
  const m = 1 - k
  return { x: m * m * l.a.x + 2 * m * k * l.c.x + k * k * l.b.x, y: m * m * l.a.y + 2 * m * k * l.c.y + k * k * l.b.y }
}
