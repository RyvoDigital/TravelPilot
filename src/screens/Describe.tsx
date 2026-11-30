import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUp, FilmReel, Heart, ImageSquare, Microphone, PaperPlaneTilt, Stop, X } from '@phosphor-icons/react'
import type { StopId } from '../data/types'
import { FRIEND_IDS, FRIENDS } from '../data/friends'
import { STOPS } from '../data/stops'
import { REQUEST } from '../data/trip'
import { useApp } from '../state/store'
import { Orb, OrbMini } from '../components/Orb'
import { Sky } from '../components/Atmosphere'
import { BackButton, TrustAndDemo } from '../components/Chrome'
import { RoleBadge } from '../components/RoleBadge'
import { useTypewriter } from '../lib/useTypewriter'
import { EASE_OUT, SPRING, useReduced } from '../lib/useReduced'

const FULL_REQUEST = `${REQUEST.context} ${REQUEST.tastes}`

const SAMPLES: { id: StopId; kind: 'Reel' | 'Screenshot'; user: string; lead: string; place: string; likes: string }[] = [
  { id: 'guell', kind: 'Reel', user: 'marta.viaja', lead: 'sunrise at', place: 'Park Guell', likes: '18.4k' },
  { id: 'boqueria', kind: 'Screenshot', user: 'comer.bcn', lead: 'breakfast inside', place: 'La Boqueria', likes: '6,210' },
]

type Mode = 'idle' | 'voice' | 'thinking' | 'picker' | 'vision'

function Waveform({ live }: { live: boolean }) {
  return (
    <div className="flex h-10 items-center justify-center gap-[0.22rem]" aria-hidden>
      {Array.from({ length: 31 }, (_, i) => {
        const centre = 1 - Math.abs(i - 15) / 15
        return (
          <span
            key={i}
            className="w-[0.19rem] rounded-full bg-white/80"
            style={{
              height: `${0.3 + centre * 2.1}rem`,
              opacity: 0.35 + centre * 0.65,
              transformOrigin: 'center',
              animation: live ? `wave ${0.7 + ((i * 37) % 9) / 14}s ease-in-out ${((i * 53) % 11) / -10}s infinite alternate` : undefined,
              transform: live ? undefined : 'scaleY(0.18)',
              transition: 'transform 400ms var(--ease-out)',
            }}
          />
        )
      })}
    </div>
  )
}

function SampleTile({ s, layout, onPick, found }: { s: (typeof SAMPLES)[number]; layout: string; onPick?: () => void; found?: boolean }) {
  const stop = STOPS[s.id]
  const Tag = onPick ? motion.button : motion.div
  return (
    <Tag
      layoutId={layout}
      type={onPick ? 'button' : undefined}
      onClick={onPick}
      transition={{ type: 'spring', duration: 0.6, bounce: 0.12 }}
      className="relative block aspect-[9/14] w-full overflow-hidden text-left text-white shadow-[0_1.5rem_2.5rem_-1.25rem_oklch(0.2_0.05_255/0.6)]"
      style={{ borderRadius: '1.5rem' }}
    >
      <img src={stop.photo} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
      <span className="absolute inset-0 bg-[linear-gradient(180deg,oklch(0.2_0.03_255/0.45),transparent_28%,transparent_55%,oklch(0.16_0.03_255/0.8))]" />
      <span className="absolute left-3 right-[5.5rem] top-3 flex items-center gap-1.5 text-[0.6875rem] font-semibold">
        <span className="h-5 w-5 shrink-0 rounded-full bg-[linear-gradient(135deg,var(--color-saffron),var(--color-rose))] ring-1 ring-white/70" />
        <span className="truncate">{s.user}</span>
      </span>
      <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/35 px-2 py-0.5 text-[0.625rem] font-semibold">
        {s.kind === 'Reel' ? <FilmReel weight="fill" className="h-3 w-3" /> : <ImageSquare weight="fill" className="h-3 w-3" />}
        {s.kind}
      </span>
      <span className="absolute inset-x-3 bottom-3">
        <span className="block text-[0.6875rem] font-medium text-white/80">{s.lead}</span>
        <span className="relative mt-0.5 inline-block">
          <span className="font-display text-xl font-extrabold leading-6">{s.place}</span>
          {found !== undefined && (
            <motion.span
              aria-hidden
              initial={{ opacity: 0, scale: 1.25 }}
              animate={found ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.25 }}
              transition={{ type: 'spring', duration: 0.5, bounce: 0.3 }}
              className="absolute -inset-x-2 -inset-y-1 rounded-lg ring-2 ring-[oklch(0.82_0.12_230)] shadow-[0_0_1rem_oklch(0.7_0.15_240/0.8)]"
            />
          )}
        </span>
        <span className="mt-1.5 flex items-center gap-1 text-[0.625rem] text-white/75">
          <Heart weight="fill" className="h-3 w-3" /> {s.likes}
          <PaperPlaneTilt weight="fill" className="ml-2 h-3 w-3" /> saved
        </span>
      </span>
    </Tag>
  )
}

/** Screen 2 (Listen). One inviting input and three ways in: type, speak, or add a saved reel or screenshot. */
export function DescribeScreen() {
  const go = useApp((s) => s.go)
  const setAiDark = useApp((s) => s.setAiDark)
  const savedPlace = useApp((s) => s.savedPlace)
  const savePlace = useApp((s) => s.savePlace)
  const reduced = useReduced()
  const [mode, setMode] = useState<Mode>('idle')
  const [text, setText] = useState('')
  const [example, setExample] = useState(false)
  const [sample, setSample] = useState<(typeof SAMPLES)[number] | null>(null)
  const [found, setFound] = useState(false)
  const box = useRef<HTMLTextAreaElement>(null)

  const typedExample = useTypewriter(FULL_REQUEST, example, 22)
  const spoken = useTypewriter(FULL_REQUEST, mode === 'voice', 46, 900)

  useEffect(() => {
    if (example) setText(typedExample.typed)
  }, [example, typedExample.typed])

  useEffect(() => {
    setAiDark(mode === 'voice' || mode === 'thinking')
    return () => setAiDark(false)
  }, [mode, setAiDark])

  // Voice: once the sentence has been heard, the orb tightens and thinks.
  useEffect(() => {
    if (mode !== 'voice' || !spoken.done) return
    const t = window.setTimeout(() => {
      setText(FULL_REQUEST)
      setMode('thinking')
    }, 650)
    return () => window.clearTimeout(t)
  }, [mode, spoken.done])

  useEffect(() => {
    if (mode !== 'thinking') return
    const t = window.setTimeout(() => go('clarify'), reduced ? 600 : 2100)
    return () => window.clearTimeout(t)
  }, [mode, go, reduced])

  // Vision: scan, find the place name, then fly the place into the trip.
  useEffect(() => {
    if (mode !== 'vision' || !sample) return
    setFound(false)
    const a = window.setTimeout(() => setFound(true), reduced ? 100 : 1500)
    const b = window.setTimeout(() => {
      savePlace(sample.id)
      setMode('idle')
    }, reduced ? 900 : 3300)
    return () => {
      window.clearTimeout(a)
      window.clearTimeout(b)
    }
  }, [mode, sample, savePlace, reduced])

  const submit = () => {
    if (!text.trim()) {
      setExample(true)
      return
    }
    setExample(false)
    box.current?.blur()
    setMode('thinking')
  }

  const dark = mode === 'voice' || mode === 'thinking'
  const canSend = text.trim().length > 0 && (!example || typedExample.done)

  return (
    <div className="absolute inset-0 overflow-hidden bg-sky-50">
      <div className="absolute inset-x-0 top-0 h-[22rem]" style={{ maskImage: 'linear-gradient(180deg, black 30%, transparent)', WebkitMaskImage: 'linear-gradient(180deg, black 30%, transparent)' }}>
        <Sky weather="sunny" dim={0.35} />
      </div>

      <header className="absolute inset-x-4 flex items-center justify-between" style={{ top: 'calc(var(--safe-top) + 0.375rem)' }}>
        <BackButton onClick={() => go('welcome')} />
        <TrustAndDemo />
      </header>

      <div className="absolute inset-x-5 flex flex-col" style={{ top: 'calc(var(--safe-top) + 4.75rem)', bottom: 'calc(max(var(--safe-bottom), 1rem) + 1rem)' }}>
        <motion.div initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.1 }}>
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {FRIEND_IDS.map((f) => (
                <img key={f} src={FRIENDS[f].photo} alt={FRIENDS[f].name} className="h-7 w-7 rounded-full object-cover ring-2 ring-sky-50" />
              ))}
            </div>
            <span className="text-sm text-ink-2">Ana, Ben and Carla</span>
          </div>
          <h1 className="font-display mt-4 text-[2.6rem] font-extrabold leading-[2.6rem] tracking-[-0.03em] text-ink">
            Tell me about <span className="text-ink-3">the trip.</span>
          </h1>
          <p className="mt-2.5 text-base text-ink-2">Say it your own way. I will only ask for what is missing.</p>
        </motion.div>

        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 26, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ ...SPRING, duration: 0.8, delay: 0.22 }}
          className="glass mt-6 rounded-[2rem] p-2"
        >
          <AnimatePresence>
            {savedPlace && (
              <motion.div
                layoutId="saved-place"
                transition={{ type: 'spring', duration: 0.65, bounce: 0.14 }}
                className="mb-1 flex items-center gap-3 bg-cloud/80 p-1.5 pr-3 shadow-[0_0_0_1px_var(--color-line)]"
                style={{ borderRadius: '1.4rem' }}
              >
                <img src={STOPS[savedPlace].thumb} alt="" className="h-11 w-11 rounded-[1rem] object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">{STOPS[savedPlace].name}</span>
                  <span className="block text-xs text-ink-3">Added to the trip from your image</span>
                </span>
                <button type="button" aria-label="Remove" onClick={() => savePlace(null)} className="press grid h-7 w-7 place-items-center rounded-full bg-ink/6 text-ink-2">
                  <X weight="bold" className="h-3 w-3" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          <label className="block px-3 pt-2.5">
            <span className="sr-only">Describe your trip</span>
            <textarea
              ref={box}
              value={text}
              onChange={(e) => {
                setExample(false)
                setText(e.target.value)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  submit()
                }
              }}
              rows={4}
              placeholder="A long weekend in Barcelona, three of us..."
              className="block w-full resize-none bg-transparent text-lg leading-[1.6rem] text-ink outline-none placeholder:text-ink-4"
              style={{ userSelect: 'text', WebkitUserSelect: 'text' }}
            />
          </label>
          <div className="flex items-center gap-2 p-1.5 pt-2">
            <button type="button" onClick={() => setMode('voice')} className="press hairline flex h-11 items-center gap-2 rounded-full bg-cloud/70 pl-3 pr-4 text-sm font-semibold text-ink">
              <Microphone weight="fill" className="h-[1.125rem] w-[1.125rem]" />
              Speak
            </button>
            <button type="button" onClick={() => setMode('picker')} className="press hairline flex h-11 items-center gap-2 rounded-full bg-cloud/70 pl-3 pr-4 text-sm font-semibold text-ink">
              <ImageSquare weight="fill" className="h-[1.125rem] w-[1.125rem]" />
              Reel or screenshot
            </button>
            <button type="button" aria-label="Send" onClick={submit} disabled={!canSend} className="btn-ink ml-auto h-11 w-11 shrink-0">
              <ArrowUp weight="bold" className="h-[1.125rem] w-[1.125rem]" />
            </button>
          </div>
        </motion.div>

        <AnimatePresence>
          {!text && (
            <motion.button
              type="button"
              onClick={() => setExample(true)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={{ duration: 0.5, delay: 0.5, ease: EASE_OUT }}
              className="press mt-3 self-start rounded-2xl px-3 py-2 text-left"
            >
              <span className="block text-2xs font-semibold uppercase tracking-[0.14em] text-ink-3">Try the example</span>
              <span className="mt-0.5 block text-sm text-ink-2">
                <span className="text-ink">Art</span> for Ana, <span className="text-ink">tapas</span> for Ben, <span className="text-ink">nightlife</span> for Carla.
              </span>
            </motion.button>
          )}
        </AnimatePresence>

        <p className="mt-auto flex items-center gap-2 text-xs text-ink-3">
          <RoleBadge role="ai" compact />
          The AI model reads your words. It never picks a place, a price or a time.
        </p>
      </div>

      {/* The dark AI moment: listening, then thinking */}
      <AnimatePresence>
        {dark && (
          <motion.div
            key="ai"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.35 } }}
            transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
            className="ai-surface absolute inset-0 z-[45] flex flex-col items-center text-white"
          >
            <div className="flex w-full items-center justify-between px-4" style={{ paddingTop: 'calc(var(--safe-top) + 0.375rem)' }}>
              <button type="button" aria-label="Cancel" onClick={() => setMode('idle')} className="press glass-smoke grid h-10 w-10 place-items-center rounded-full">
                <X weight="bold" className="h-4 w-4" />
              </button>
              <RoleBadge role="ai" onDark />
            </div>
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', duration: 1.1, bounce: 0.15, delay: 0.1 }}
              className="mt-4"
            >
              <Orb state={mode === 'voice' ? 'listening' : 'thinking'} className="h-[19rem] w-[19rem]" />
            </motion.div>
            <AnimatePresence mode="wait">
              <motion.p
                key={mode}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3 }}
                className="-mt-3 text-sm font-medium tracking-[0.02em] text-white/60"
              >
                {mode === 'voice' ? 'Listening' : 'Working out what you asked for'}
              </motion.p>
            </AnimatePresence>
            <p className="font-display mt-4 min-h-[8.5rem] px-7 text-center text-2xl font-bold leading-[1.9rem] text-white">
              {mode === 'voice' ? (
                <>
                  {spoken.typed}
                  {!spoken.done && <span className="ml-0.5 inline-block h-6 w-[0.14rem] translate-y-1 bg-white/80" style={{ animation: 'caret 1s steps(1) infinite' }} />}
                </>
              ) : (
                <span className="text-white/45">{text}</span>
              )}
            </p>
            <div className="mt-auto flex flex-col items-center gap-6" style={{ paddingBottom: 'calc(max(var(--safe-bottom), 1rem) + 1.5rem)' }}>
              <Waveform live={mode === 'voice' && !spoken.done} />
              <button
                type="button"
                aria-label="Stop listening"
                onClick={() => {
                  setText(FULL_REQUEST)
                  setMode('thinking')
                }}
                className={`press grid h-16 w-16 place-items-center rounded-full bg-cloud text-ink shadow-[0_0_0_0.5rem_rgb(255_255_255/0.08),0_0_3rem_oklch(0.6_0.16_250/0.6)] transition-opacity duration-300 ${mode === 'voice' ? '' : 'pointer-events-none opacity-0'}`}
              >
                <Stop weight="fill" className="h-6 w-6" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reel or screenshot */}
      <AnimatePresence>
        {(mode === 'picker' || mode === 'vision') && (
          <motion.div key="media" className="absolute inset-0 z-[45]" initial={{ opacity: 1 }} exit={{ opacity: 1, transition: { duration: 0.45 } }}>
            <motion.button
              type="button"
              aria-label="Close"
              onClick={() => mode === 'picker' && setMode('idle')}
              className="absolute inset-0 cursor-default bg-[oklch(0.19_0.03_255/0.42)] backdrop-blur-[0.5rem]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
            />
            {mode === 'picker' && (
              <motion.div
                initial={reduced ? { opacity: 0 } : { y: '104%' }}
                animate={reduced ? { opacity: 1 } : { y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                transition={{ type: 'spring', duration: 0.55, bounce: 0.1 }}
                className="absolute inset-x-0 bottom-0 rounded-t-[2.25rem] bg-cloud px-5 pt-3"
                style={{ paddingBottom: 'calc(max(var(--safe-bottom), 1rem) + 1rem)' }}
              >
                <span className="mx-auto block h-[0.3125rem] w-9 rounded-full bg-ink/15" />
                <h2 className="font-display mt-4 text-2xl font-extrabold text-ink">Add something you saved</h2>
                <p className="mt-1 text-sm text-ink-2">Pick an image. The model reads the place name from it.</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {SAMPLES.map((s) => (
                    <SampleTile
                      key={s.id}
                      s={s}
                      layout={`sample-${s.id}`}
                      onPick={() => {
                        setSample(s)
                        setMode('vision')
                      }}
                    />
                  ))}
                </div>
                <p className="mt-4 text-center text-xs text-ink-3">No scraping, no account access. Only the image you choose is read.</p>
              </motion.div>
            )}
            {mode === 'vision' && sample && (
              <div className="absolute inset-0 flex flex-col items-center justify-center px-12">
                <div className="relative w-full">
                  <SampleTile s={sample} layout={`sample-${sample.id}`} found={found} />
                  {!found && !reduced && (
                    <motion.span
                      aria-hidden
                      initial={{ top: '0%', opacity: 0 }}
                      animate={{ top: ['0%', '96%', '0%'], opacity: [0, 1, 1, 0] }}
                      transition={{ duration: 1.5, ease: 'easeInOut', delay: 0.35 }}
                      className="absolute inset-x-0 h-10 -translate-y-1/2 bg-[linear-gradient(180deg,transparent,oklch(0.85_0.1_230/0.55),transparent)] mix-blend-screen"
                    />
                  )}
                </div>
                <div className="mt-5 flex h-16 w-full flex-col items-center">
                  <AnimatePresence mode="wait">
                    {!found ? (
                      <motion.div key="scan" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2 text-sm font-medium text-white">
                        <OrbMini busy className="h-5 w-5" />
                        Reading the image
                      </motion.div>
                    ) : (
                      <motion.div
                        key="found"
                        layoutId="saved-place"
                        transition={{ type: 'spring', duration: 0.65, bounce: 0.14 }}
                        className="flex items-center gap-3 bg-cloud p-1.5 pr-4 shadow-[0_1rem_2rem_-0.75rem_oklch(0.2_0.05_255/0.6)]"
                        style={{ borderRadius: '1.4rem' }}
                      >
                        <img src={STOPS[sample.id].thumb} alt="" className="h-11 w-11 rounded-[1rem] object-cover" />
                        <span>
                          <span className="block text-sm font-semibold text-ink">{STOPS[sample.id].name}</span>
                          <span className="block text-xs text-ink-3">{STOPS[sample.id].area}, matched to a real place</span>
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
