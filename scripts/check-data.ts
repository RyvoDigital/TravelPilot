/**
 * Checks that the fact layer reproduces every number in the brief.
 * Run with: npm run check:data
 * Photos are not needed here, so stub the image imports.
 */
import { register } from 'node:module'
register(
  'data:text/javascript,' +
    encodeURIComponent(
      'export async function resolve(s,c,n){if(s.endsWith(".webp"))return{url:"data:text/javascript,export default %22%22",shortCircuit:true};return n(s,c)}',
    ),
  import.meta.url,
)

const { evaluate, planFor, viewPlan, describeChange, fmtTime, SOLVE_CANDIDATES, SUNNY_DAY } = await import('../src/data/planner.ts')

let failed = 0
const eq = (label: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want)
  if (!ok) failed++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}: ${JSON.stringify(got)}${ok ? '' : `  (want ${JSON.stringify(want)})`}`)
}
const times = (p: { stops: { id: string; start: number; end: number }[] }) => p.stops.map((s) => `${s.id} ${fmtTime(s.start)}-${fmtTime(s.end)}`)

const A = planFor({ ...SUNNY_DAY })
eq('A times', times(A), ['gothic 09:09-10:09', 'boqueria 10:18-11:03', 'tapas 13:00-14:15', 'picasso 14:19-15:49', 'rooftop 20:00-21:30'])
eq('A numbers', [A.leastHappy, A.total, A.walkKm, A.spend, A.happiness], [16, 54, 4.2, 49, { ana: 16, ben: 19, carla: 19 }])

const B = planFor({ ...SUNNY_DAY, scenario: 'rain' })
eq('B times', times(B), ['gothic 09:09-10:09', 'boqueria 10:18-11:03', 'picasso 11:18-12:48', 'tapas 13:00-14:15', 'sagrada 14:53-16:23'])
eq('B numbers', [B.leastHappy, B.total, B.walkKm, B.spend, B.happiness], [13.6, 45, 5.6, 60, { ana: 16.8, ben: 13.6, carla: 14.6 }])
eq('B kept sunny plan total', evaluate(A.order, 'rain').total, 37.2)

const C = planFor({ ...SUNNY_DAY, scenario: 'closed' })
eq('C stops', C.order, ['gothic', 'boqueria', 'tapas', 'sagrada', 'guell'])
eq('C walking, feasible', [C.walkKm, C.feasible], [8.4, true])

const D = planFor({ ...SUNNY_DAY, scenario: 'late' })
eq('D same five stops', [...D.order].sort(), [...A.order].sort())
eq('D start, least happy, feasible', [D.dayStart, D.stops[0].start >= 750, D.leastHappy, D.feasible], [750, true, 16, true])

const E = planFor({ ...SUNNY_DAY, skipped: ['gothic'] })
eq('E stops', E.order, ['sagrada', 'boqueria', 'tapas', 'picasso', 'rooftop'])
eq('E least happy', [E.leastHappy, E.feasible], [17, true])

const ana = viewPlan('ana', { ...SUNNY_DAY })
eq('Only Ana', [ana.happiness.ana, ana.happiness.ben, ana.total, ana.feasible], [21, 13, 50, true])
const near = viewPlan('nearest', { ...SUNNY_DAY })
eq('Nearest', [near.order, near.walkKm, near.leastHappy], [['tapas', 'picasso', 'gothic', 'rooftop'], 1.9, 13])

console.log('\nInvented values (for SAMPLE_DATA_NOTES.md):')
for (const [name, p] of Object.entries({ C, D, E, 'Only Ana': ana, Nearest: near })) {
  console.log(`${name}: ${times(p).join(' | ')}\n   happy ${JSON.stringify(p.happiness)} least ${p.leastHappy} total ${p.total} walk ${p.walkKm} spend ${p.spend} feasible ${p.feasible}`)
}
console.log('Sunny plan kept in rain:', JSON.stringify(evaluate(A.order, 'rain').happiness))
for (const skip of ['boqueria', 'tapas', 'picasso', 'rooftop'] as const) {
  const p = planFor({ ...SUNNY_DAY, skipped: [skip] })
  console.log(`skip ${skip}: ${times(p).join(' | ')} least ${p.leastHappy} total ${p.total} walk ${p.walkKm} spend ${p.spend} feasible ${p.feasible}`)
}
for (const sc of ['rain', 'closed', 'late'] as const) {
  for (const skip of planFor({ ...SUNNY_DAY, scenario: sc }).order) {
    const p = planFor({ ...SUNNY_DAY, scenario: sc, skipped: [skip] })
    console.log(`${sc} skip ${skip}: ${p.order.join(',')} least ${p.leastHappy} walk ${p.walkKm} feasible ${p.feasible}`)
  }
}
console.log('Solve candidates:', SOLVE_CANDIDATES.map((o) => { const p = evaluate(o); return `${p.leastHappy}${p.feasible ? '' : '!'}` }).join(' -> '))
console.log(JSON.stringify(describeChange({ ...SUNNY_DAY }, { ...SUNNY_DAY, scenario: 'rain' }), null, 1).slice(0, 900))
const custom = planFor({ ...SUNNY_DAY, tastes: { ana: 'Culture', ben: 'Food', carla: 'Culture' } })
console.log('Custom tastes (Carla wants culture):', times(custom).join(' | '), JSON.stringify(custom.happiness), 'walk', custom.walkKm)
console.log(failed ? `\n${failed} CHECK(S) FAILED` : '\nAll checks passed')
process.exit(failed ? 1 : 0)
