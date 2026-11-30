import { motion } from 'motion/react'
import { ArrowUpRight } from '@phosphor-icons/react'
import hero from '../assets/photos/hero-welcome.webp'
import { useApp } from '../state/store'
import { LogoMark, Wordmark } from '../components/Logo'
import { EASE_OUT, SPRING, useReduced } from '../lib/useReduced'

/** Screen 1. A few seconds of pure brand: one image, the name, one line, one button. */
export function WelcomeScreen() {
  const go = useApp((s) => s.go)
  const reduced = useReduced()
  const rise = (delay: number) => ({
    initial: reduced ? { opacity: 0 } : { opacity: 0, y: 22, filter: 'blur(8px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 0.9, delay, ease: EASE_OUT },
  })
  return (
    <div className="absolute inset-0 overflow-hidden bg-sky-100">
      <motion.img
        src={hero}
        alt="Barcelona under a wide pale sky"
        draggable={false}
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.14 }}
        animate={{ opacity: 1, scale: 1.02 }}
        transition={{ opacity: { duration: 0.8 }, scale: { duration: 3.2, ease: EASE_OUT } }}
        className="absolute inset-x-0 -top-[40%] h-[130%] w-full object-cover"
        style={{ transformOrigin: '50% 62%' }}
      />
      {/* A soft floor of cloud-white below for the words. The sky above is left alone. */}
      <div className="absolute inset-x-0 bottom-0 h-[31rem] bg-[linear-gradient(0deg,var(--color-sky-50)_52%,oklch(0.975_0.012_240/0.8)_68%,oklch(0.975_0.012_240/0))]" />

      <motion.div {...rise(0.25)} className="absolute left-6 flex items-center gap-2.5" style={{ top: 'calc(var(--safe-top) + 1rem)' }}>
        <LogoMark className="h-9 w-9" />
        <Wordmark className="text-xl text-ink" />
      </motion.div>

      <div className="absolute inset-x-6" style={{ bottom: 'calc(max(var(--safe-bottom), 1rem) + 1.25rem)' }}>
        <motion.p {...rise(0.55)} className="text-sm font-medium text-ink-2">
          Barcelona, for three
        </motion.p>
        <h1 className="font-display mt-2 text-[2.75rem] font-extrabold leading-[2.7rem] tracking-[-0.03em]">
          <motion.span {...rise(0.65)} className="block text-ink-3">
            Not a trip planner.
          </motion.span>
          <motion.span {...rise(0.8)} className="block text-ink">
            A travel companion for the whole group.
          </motion.span>
        </h1>
        <motion.button
          type="button"
          onClick={() => go('describe')}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 26, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ ...SPRING, duration: 0.8, delay: 1.1 }}
          className="btn-ink mt-7 h-[3.75rem] w-full justify-between pl-7 pr-2 text-lg"
        >
          Plan a trip together
          <span className="grid h-11 w-11 place-items-center rounded-full bg-cloud text-ink">
            <ArrowUpRight weight="bold" className="h-5 w-5" />
          </span>
        </motion.button>
      </div>
    </div>
  )
}
