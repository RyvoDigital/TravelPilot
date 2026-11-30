import { motion } from 'motion/react'
import type { FriendId } from '../data/types'
import { FRIENDS } from '../data/friends'
import { CountUp } from './CountUp'
import { SPRING_SOFT, useReduced } from '../lib/useReduced'

/** Top of the scale for the ring. Ana's best possible day is 21. */
const FULL = 22

interface Props {
  friend: FriendId
  value: number
  least?: boolean
  /** rem */
  size?: number
  showValue?: boolean
  delay?: number
}

/** A friend's happiness as a ring around their face. The ring animates to each new value. */
export function HappinessRing({ friend, value, least, size = 3.5, showValue = true, delay = 0 }: Props) {
  const f = FRIENDS[friend]
  const reduced = useReduced()
  const pct = Math.max(0, Math.min(1, value / FULL))
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative" style={{ width: `${size}rem`, height: `${size}rem` }}>
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
          <circle cx="50" cy="50" r="46" fill="none" stroke="var(--color-line)" strokeWidth="6" />
          <motion.circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke={f.color}
            strokeWidth="6"
            strokeLinecap="round"
            initial={{ pathLength: reduced ? pct : 0 }}
            animate={{ pathLength: pct }}
            transition={{ ...SPRING_SOFT, duration: 0.9, delay }}
          />
        </svg>
        <img src={f.photo} alt={f.name} draggable={false} className="absolute inset-[13%] h-[74%] w-[74%] rounded-full object-cover" />
      </div>
      {showValue && (
        <div className="text-center leading-none">
          <div className="font-display text-lg font-bold text-ink">
            <CountUp value={value} decimals={1} />
          </div>
          <div className={`mt-1 text-2xs ${least ? 'font-semibold text-ink' : 'font-medium text-ink-3'}`}>{f.name}</div>
        </div>
      )}
    </div>
  )
}
