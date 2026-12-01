import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, SealCheck } from '@phosphor-icons/react'
import type { FriendId } from '../data/types'
import { FRIEND_IDS, FRIENDS } from '../data/friends'
import { STOPS } from '../data/stops'
import { fmt1, fmtTime, planFor } from '../data/planner'
import { TRIP } from '../data/trip'
import { useApp } from '../state/store'
import { useTrip } from '../state/trip'
import { LogoMark } from '../components/Logo'
import { RoleBadge } from '../components/RoleBadge'
import { TrustAndDemo } from '../components/Chrome'
import { Sky } from '../components/Atmosphere'
import { SPRING, useReduced } from '../lib/useReduced'

type Item =
  | { kind: 'day' }
  | { kind: 'msg'; from: FriendId; text: string }
  | { kind: 'plan' }
  | { kind: 'poll' }
  | { kind: 'typing'; from: FriendId }
  | { kind: 'approved' }

const INTRO: Item[] = [
  { kind: 'day' },
  { kind: 'msg', from: 'carla', text: 'ok who is planning Saturday. I only ask for one proper night out' },
  { kind: 'msg', from: 'ben', text: 'and I only ask for tapas. a lot of tapas' },
  { kind: 'msg', from: 'ana', text: 'TravelPilot made us a day. It is fair to all three, I checked the numbers.' },
  { kind: 'plan' },
  { kind: 'poll' },
]

function Bubble({ from, text }: { from: FriendId; text: string }) {
  const me = from === 'ana'
  return (
    <div className={`flex items-end gap-2 ${me ? 'flex-row-reverse' : ''}`}>
      {!me && <img src={FRIENDS[from].photo} alt={FRIENDS[from].name} className="h-7 w-7 rounded-full object-cover" />}
      <div
        className={`max-w-[78%] px-3.5 py-2.5 text-base leading-[1.3rem] ${
          me
            ? 'rounded-[1.4rem] rounded-br-md bg-ink text-cloud shadow-[0_0.75rem_1.25rem_-0.75rem_var(--color-ink)]'
            : 'glass rounded-[1.4rem] rounded-bl-md text-ink'
        }`}
      >
        {!me && <span className="mb-0.5 block text-2xs font-semibold" style={{ color: `color-mix(in oklch, ${FRIENDS[from].color} 70%, var(--color-ink))` }}>{FRIENDS[from].name}</span>}
        {text}
      </div>
    </div>
  )
}

function Typing({ from }: { from: FriendId }) {
  return (
    <div className="flex items-end gap-2">
      <img src={FRIENDS[from].photo} alt="" className="h-7 w-7 rounded-full object-cover" />
      <div className="glass flex h-10 items-center gap-1 rounded-[1.4rem] rounded-bl-md px-4" aria-label={`${FRIENDS[from].name} is typing`}>
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-1.5 w-1.5 rounded-full bg-ink-2" style={{ animation: `typing-dot 1.1s ease-in-out ${i * 0.16}s infinite` }} />
        ))}
      </div>
    </div>
  )
}

/** Screen 8 (Approve). The plan goes to the group chat, the group votes, a person decides. */
export function VoteScreen() {
  const day = useApp((s) => s.day)
  const voted = useApp((s) => s.voted)
  const setVoted = useApp((s) => s.setVoted)
  const go = useApp((s) => s.go)
  const openDetail = useApp((s) => s.openDetail)
  const reduced = useReduced()
  const trip = useTrip()
  const plan = useMemo(() => planFor(day), [day])
  const [shown, setShown] = useState(voted ? INTRO.length : 0)
  const [votes, setVotes] = useState<FriendId[]>(voted ? [...FRIEND_IDS] : [])
  const [tail, setTail] = useState<Item[]>(
    voted
      ? [
          { kind: 'msg', from: 'ben', text: 'a market AND tapas. I am in' },
          { kind: 'msg', from: 'carla', text: 'rooftop at eight. yes.' },
          { kind: 'approved' },
        ]
      : [],
  )
  const scroller = useRef<HTMLDivElement>(null)
  const startedVoted = useRef(voted)

  // The conversation arrives one message at a time.
  useEffect(() => {
    if (startedVoted.current) return
    const timers = INTRO.map((_, i) => window.setTimeout(() => setShown(i + 1), reduced ? 0 : 350 + i * 520))
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [reduced])

  // After Ana votes, Ben and Carla answer in their own time.
  useEffect(() => {
    if (!votes.includes('ana') || startedVoted.current || votes.length === 3) return
    const k = reduced ? 0.2 : 1
    const timers = [
      window.setTimeout(() => setTail([{ kind: 'typing', from: 'ben' }]), 500 * k),
      window.setTimeout(() => {
        setTail([{ kind: 'msg', from: 'ben', text: 'a market AND tapas. I am in' }])
        setVotes((v) => [...v, 'ben'])
      }, 1900 * k),
      window.setTimeout(() => setTail((t) => [...t.filter((x) => x.kind !== 'typing'), { kind: 'typing', from: 'carla' }]), 2500 * k),
      window.setTimeout(() => {
        setTail((t) => [...t.filter((x) => x.kind !== 'typing'), { kind: 'msg', from: 'carla', text: 'rooftop at eight. yes.' }])
        setVotes((v) => [...v, 'carla'])
      }, 4000 * k),
      window.setTimeout(() => {
        setTail((t) => [...t, { kind: 'approved' }])
        setVoted(true)
      }, 4800 * k),
    ]
    return () => timers.forEach((t) => window.clearTimeout(t))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [votes.includes('ana')])

  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduced ? 'auto' : 'smooth' })
  }, [shown, tail, votes.length, reduced])

  const items = [...INTRO.slice(0, shown), ...tail]
  const myVote = votes.includes('ana')

  return (
    <div className="absolute inset-0 bg-sky-50">
      <Sky weather="sunny" dim={0.5} />

      <div
        ref={scroller}
        className="no-scrollbar absolute inset-0 overflow-y-auto overscroll-contain px-4"
        style={{ paddingTop: 'calc(var(--safe-top) + 4.5rem)', paddingBottom: 'calc(max(var(--safe-bottom), 0.75rem) + 5.5rem)' }}
      >
        <div className="flex min-h-full flex-col justify-end gap-2.5">
          <AnimatePresence initial={false} mode="popLayout">
            {items.map((it) => {
              const key = it.kind === 'msg' ? `m-${it.from}-${it.text.length}` : it.kind === 'typing' ? `t-${it.from}` : it.kind
              return (
                <motion.div
                  key={key}
                  layout={reduced ? false : 'position'}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.96, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.12 } }}
                  transition={{ ...SPRING, duration: 0.55 }}
                  style={{ transformOrigin: it.kind === 'msg' && it.from === 'ana' ? 'bottom right' : 'bottom left' }}
                >
                  {it.kind === 'day' && <p className="py-1 text-center text-2xs font-medium text-ink-3">Today, 09:41</p>}
                  {it.kind === 'msg' && <Bubble from={it.from} text={it.text} />}
                  {it.kind === 'typing' && <Typing from={it.from} />}

                  {it.kind === 'plan' && (
                    <div className="card ml-9 overflow-hidden rounded-[1.75rem]">
                      <div className="flex h-24 gap-0.5">
                        {plan.order.map((id) => (
                          <button key={id} type="button" aria-label={STOPS[id].name} onClick={() => openDetail(id)} className="press min-w-0 flex-1">
                            <img src={STOPS[id].thumb} alt="" draggable={false} className="h-full w-full object-cover" />
                          </button>
                        ))}
                      </div>
                      <div className="p-4 pt-3.5">
                        <div className="flex items-center gap-2">
                          <LogoMark className="h-5 w-5" />
                          <span className="text-xs font-semibold text-ink-2">TravelPilot</span>
                          <RoleBadge role="code" label="Solved by code" className="ml-auto" />
                        </div>
                        <h3 className="font-display mt-2 text-2xl font-extrabold leading-7 text-ink">
                          {trip.weekday} <span className="text-ink-3">in {TRIP.city}</span>
                        </h3>
                        <p className="mt-1 text-sm leading-5 text-ink-2">
                          {plan.order.map((id) => STOPS[id].short).join(', ')}. {fmtTime(plan.stops[0].start)} to {fmtTime(plan.stops[plan.stops.length - 1].end)}.
                        </p>
                        <dl className="mt-3 grid grid-cols-3 divide-x divide-line border-t border-line pt-3">
                          {[
                            { k: 'Least happy', v: fmt1(plan.leastHappy) },
                            { k: 'Walking', v: `${fmt1(plan.walkKm)} km` },
                            { k: 'Each', v: `EUR ${plan.spend}` },
                          ].map((s, n) => (
                            <div key={s.k} className={n === 0 ? 'pr-3' : 'px-3'}>
                              <dt className="text-2xs text-ink-3">{s.k}</dt>
                              <dd className="font-display tnum text-lg font-bold leading-6 text-ink">{s.v}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    </div>
                  )}

                  {it.kind === 'poll' && (
                    <div className="card ml-9 rounded-[1.75rem] p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-2xs font-semibold uppercase tracking-[0.14em] text-ink-3">Group vote</span>
                        <RoleBadge role="human" />
                      </div>
                      <h3 className="font-display mt-2 text-2xl font-extrabold leading-7 text-ink">Go with this plan?</h3>
                      <div className="mt-3 flex flex-col gap-2">
                        {[
                          { id: 'yes', label: 'Yes, this works', voters: votes },
                          { id: 'no', label: 'Change something', voters: [] as FriendId[] },
                        ].map((o) => {
                          const pct = o.voters.length / 3
                          const mine = o.id === 'yes' && myVote
                          return (
                            <button
                              key={o.id}
                              type="button"
                              disabled={myVote}
                              onClick={() => o.id === 'yes' && setVotes(['ana'])}
                              className={`press relative flex h-[3.25rem] items-center overflow-hidden rounded-2xl px-3.5 text-left ${mine ? 'shadow-[0_0_0_0.09rem_var(--color-ink)]' : 'shadow-[0_0_0_1px_var(--color-line)]'}`}
                            >
                              <motion.span
                                aria-hidden
                                className="absolute inset-0 origin-left bg-ocean-soft"
                                initial={false}
                                animate={{ scaleX: pct }}
                                transition={{ type: 'spring', duration: 0.8, bounce: 0.1 }}
                              />
                              <span className="relative flex-1 text-base font-semibold text-ink">{o.label}</span>
                              <span className="relative flex items-center gap-2">
                                <span className="flex -space-x-1.5">
                                  <AnimatePresence>
                                    {o.voters.map((f) => (
                                      <motion.img
                                        key={f}
                                        src={FRIENDS[f].photo}
                                        alt={FRIENDS[f].name}
                                        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.4, x: -8 }}
                                        animate={{ opacity: 1, scale: 1, x: 0 }}
                                        transition={{ type: 'spring', duration: 0.5, bounce: 0.4 }}
                                        className="h-6 w-6 rounded-full object-cover ring-2 ring-cloud"
                                      />
                                    ))}
                                  </AnimatePresence>
                                </span>
                                <span className="font-display tnum w-3 text-right text-lg font-bold text-ink">{o.voters.length}</span>
                              </span>
                            </button>
                          )
                        })}
                      </div>
                      <p className="mt-3 text-xs text-ink-3">{myVote ? (votes.length === 3 ? 'All three voted.' : 'You voted. Waiting for the others.') : 'Tap to vote. Nothing is booked until all three agree.'}</p>
                    </div>
                  )}

                  {it.kind === 'approved' && (
                    <div className="ml-9 overflow-hidden rounded-[1.75rem] bg-ink p-4 text-cloud shadow-[0_1.5rem_2.5rem_-1.25rem_var(--color-ink)]">
                      <div className="flex items-center gap-3">
                        <motion.span
                          initial={reduced ? false : { scale: 0.3, rotate: -40 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: 'spring', duration: 0.7, bounce: 0.45, delay: 0.15 }}
                          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cloud text-ink"
                        >
                          <SealCheck weight="fill" className="h-6 w-6" />
                        </motion.span>
                        <div>
                          <h3 className="font-display text-xl font-extrabold leading-6">Approved, 3 of 3</h3>
                          <p className="text-sm text-cloud/65">The group decided. Now a person books.</p>
                        </div>
                      </div>
                      <button type="button" onClick={() => go('book')} className="press mt-3.5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-cloud text-base font-semibold text-ink">
                        Book the trip
                        <ArrowRight weight="bold" className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      </div>

      <header
        className="absolute inset-x-0 top-0 flex items-center justify-between bg-[linear-gradient(180deg,oklch(0.975_0.012_240/0.94)_55%,transparent)] px-4 pb-6"
        style={{ paddingTop: 'calc(var(--safe-top) + 0.375rem)' }}
      >
        <div className="glass-thin flex h-12 items-center gap-2.5 rounded-full pl-1.5 pr-4">
          <span className="flex -space-x-2.5">
            {FRIEND_IDS.map((f) => (
              <img key={f} src={FRIENDS[f].photo} alt="" className="h-9 w-9 rounded-full object-cover ring-2 ring-cloud" />
            ))}
          </span>
          <span className="whitespace-nowrap leading-tight">
            <span className="block text-sm font-semibold text-ink">Barcelona crew</span>
            <span className="block text-2xs text-ink-3">3 friends, 1 pilot</span>
          </span>
        </div>
        <TrustAndDemo />
      </header>
    </div>
  )
}
