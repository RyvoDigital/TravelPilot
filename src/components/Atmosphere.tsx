import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import type { Weather } from '../data/types'
import skySunny from '../assets/photos/sky-sunny.webp'
import skyRain from '../assets/photos/sky-rain.webp'
import { useReduced } from '../lib/useReduced'

/** Falling rain on a canvas. Only runs while it is raining. */
export function Rain({ on, density = 1, className = '' }: { on: boolean; density?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduced = useReduced()

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || !on) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let w = 0
    let h = 0
    const resize = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const unit = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16
    const count = Math.round(((w * h) / 5200) * density)
    const drops = Array.from({ length: count }, () => ({
      x: Math.random() * (w + 80) - 40,
      y: Math.random() * h,
      z: 0.35 + Math.random() * 0.65,
    }))

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, w, h)
      ctx.lineCap = 'round'
      for (const d of drops) {
        const len = (10 + 16 * d.z) * unit
        const speed = (520 + 620 * d.z) * unit
        d.y += speed * dt
        d.x -= speed * dt * 0.16
        if (d.y - len > h) {
          d.y = -len
          d.x = Math.random() * (w + 80) - 20
        }
        ctx.strokeStyle = `rgba(225, 236, 250, ${0.1 + d.z * 0.32})`
        ctx.lineWidth = (0.7 + d.z * 0.7) * unit
        ctx.beginPath()
        ctx.moveTo(d.x, d.y)
        ctx.lineTo(d.x + len * 0.16, d.y - len)
        ctx.stroke()
      }
    }

    if (reduced) {
      draw(0)
      return () => ro.disconnect()
    }
    let raf = 0
    let last = performance.now()
    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000)
      last = t
      draw(dt)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [on, density, reduced])

  return (
    <motion.canvas
      ref={ref}
      aria-hidden
      initial={false}
      animate={{ opacity: on ? 1 : 0 }}
      transition={{ duration: on ? 1.2 : 0.6, ease: 'easeOut' }}
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  )
}

/**
 * Weather as atmosphere. A real sky fills the backdrop; when rain is triggered the whole
 * scene re-lights: the sunny sky dissolves into rain cloud and the rain starts to fall.
 */
export function Sky({ weather, className = '', dim = 0 }: { weather: Weather; className?: string; dim?: number }) {
  const rain = weather === 'rain'
  return (
    <div aria-hidden className={`absolute inset-0 overflow-hidden ${className}`}>
      <img
        src={skySunny}
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full scale-110 object-cover"
        style={{ animation: 'drift 60s ease-in-out infinite alternate' }}
      />
      <motion.img
        src={skyRain}
        alt=""
        draggable={false}
        initial={false}
        animate={{ opacity: rain ? 1 : 0 }}
        transition={{ duration: 1.4, ease: [0.4, 0, 0.2, 1] }}
        className="absolute inset-0 h-full w-full scale-110 object-cover"
        style={{ animation: 'drift 44s ease-in-out infinite alternate-reverse' }}
      />
      <motion.div
        initial={false}
        animate={{ opacity: rain ? 1 : 0 }}
        transition={{ duration: 1.4 }}
        className="absolute inset-0 bg-[linear-gradient(180deg,oklch(0.3_0.05_255/0.5),oklch(0.42_0.05_250/0.3)_55%,oklch(0.55_0.04_245/0.2))]"
      />
      {dim > 0 && <div className="absolute inset-0 bg-sky-50" style={{ opacity: dim }} />}
    </div>
  )
}
