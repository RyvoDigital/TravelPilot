import { AnimatePresence, motion } from 'motion/react'
import { useApp } from '../state/store'
import { LogoMark } from './Logo'
import { useReduced } from '../lib/useReduced'

/** An iOS-style banner. Drops in from above with a soft overshoot, leaves the way it came. */
export function Notification() {
  const notice = useApp((s) => s.notice)
  const dismiss = useApp((s) => s.dismissNotice)
  const showCard = useApp((s) => s.showCard)
  const reduced = useReduced()
  return (
    <AnimatePresence>
      {notice && (
        <motion.button
          key={notice.id}
          type="button"
          onClick={() => {
            showCard()
            dismiss()
          }}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: '-130%', scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: '-130%', scale: 0.96, transition: { duration: 0.28, ease: [0.4, 0, 1, 1] } }}
          transition={{ type: 'spring', duration: 0.62, bounce: 0.26 }}
          drag={reduced ? false : 'y'}
          dragConstraints={{ top: -200, bottom: 0 }}
          dragElastic={{ top: 0.6, bottom: 0.08 }}
          onDragEnd={(_, info) => {
            if (info.offset.y < -24 || info.velocity.y < -200) dismiss()
          }}
          className="glass absolute inset-x-2.5 z-[60] flex items-center gap-3 rounded-[1.6rem] p-3 text-left"
          style={{ top: 'calc(var(--safe-top) + 0.25rem)' }}
        >
          <LogoMark className="h-10 w-10 shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-2">
              <span className="truncate text-sm font-semibold text-ink">{notice.title}</span>
              <span className="shrink-0 text-2xs text-ink-3">now</span>
            </span>
            <span className="mt-0.5 block text-sm leading-[1.125rem] text-ink-2">{notice.body}</span>
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  )
}

export function Toast() {
  const toast = useApp((s) => s.toast)
  const reduced = useReduced()
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
          transition={{ type: 'spring', duration: 0.45, bounce: 0.2 }}
          className="pointer-events-none absolute inset-x-0 z-[58] flex justify-center"
          style={{ bottom: 'calc(max(var(--safe-bottom), 0.75rem) + 5rem)' }}
        >
          <span className="rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-cloud shadow-[0_1rem_2rem_-0.75rem_var(--color-ink)]">{toast}</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
