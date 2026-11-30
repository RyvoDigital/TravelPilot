import { useEffect, useRef } from 'react'
import { animate } from 'motion/react'
import { useReduced } from '../lib/useReduced'

interface Props {
  value: number
  decimals?: number
  className?: string
  duration?: number
  /** Count from this the first time it appears. */
  from?: number
}

/** A number that counts to its new value instead of jumping. */
export function CountUp({ value, decimals = 0, className, duration = 0.7, from }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  const last = useRef(from ?? value)
  const reduced = useReduced()
  const show = (v: number) => (decimals === 0 && Math.abs(value) >= 1000 ? Math.round(v).toLocaleString('en-GB') : v.toFixed(decimals))

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const start = last.current
    last.current = value
    if (reduced || start === value) {
      el.textContent = show(value)
      return
    }
    const controls = animate(start, value, {
      duration,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: (v) => {
        el.textContent = show(v)
      },
    })
    return () => controls.stop()
  }, [value, decimals, duration, reduced])

  return (
    <span ref={ref} className={`tnum ${className ?? ''}`}>
      {show(from ?? value)}
    </span>
  )
}
