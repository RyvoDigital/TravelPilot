import { useEffect, type ReactNode } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useApp, TAB_SCREENS, type Screen } from './state/store'
import { simulatedIos, useLayoutMode } from './lib/useLayoutMode'
import { ModeContext } from './lib/mode'
import { useReduced } from './lib/useReduced'
import { PhoneFrame, StatusBar } from './components/PhoneFrame'
import { ControlRail, StoryRail } from './components/PresenterRail'
import { TabBar } from './components/TabBar'
import { Notification, Toast } from './components/Notification'
import { Rain, Sky } from './components/Atmosphere'
import { WelcomeScreen } from './screens/Welcome'
import { DescribeScreen } from './screens/Describe'
import { ClarifyScreen } from './screens/Clarify'
import { GroupScreen } from './screens/Group'
import { SolvingScreen } from './screens/Solving'
import { PlanScreen } from './screens/Plan'
import { VoteScreen } from './screens/Vote'
import { BookScreen } from './screens/Book'
import { TodayScreen } from './screens/Today'
import { TripPassScreen } from './screens/TripPass'
import { StopDetail } from './screens/StopDetail'
import { TrustSheet } from './screens/TrustSheet'

const SCREENS: Record<Screen, () => ReactNode> = {
  welcome: WelcomeScreen,
  describe: DescribeScreen,
  clarify: ClarifyScreen,
  group: GroupScreen,
  solving: SolvingScreen,
  plan: PlanScreen,
  vote: VoteScreen,
  book: BookScreen,
  today: TodayScreen,
  pass: TripPassScreen,
}

function useStatusTone(): 'dark' | 'light' {
  const light = useApp((s) => s.aiDark || s.detail !== null || (s.screen === 'today' && s.atmo === 'rain'))
  return light ? 'light' : 'dark'
}

/** Presenter shortcuts: 1 rain, 2 museum closed, 3 flight late, R reset, arrows to step the story. */
function useShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const s = useApp.getState()
      switch (e.key) {
        case '1':
          return s.fire('rain')
        case '2':
          return s.fire('closed')
        case '3':
          return s.fire('late')
        case 'r':
        case 'R':
          return s.reset()
        case 'ArrowRight':
          e.preventDefault()
          return s.step(1)
        case 'ArrowLeft':
          e.preventDefault()
          return s.step(-1)
        case 'Escape':
          if (s.trustOpen) return s.setTrust(false)
          if (s.detail) return s.openDetail(null)
          if (s.demoOpen) return s.setDemo(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}

function AppScreens() {
  const screen = useApp((s) => s.screen)
  const dir = useApp((s) => s.dir)
  const tabs = useApp((s) => TAB_SCREENS.includes(s.screen) && !s.detail && !s.aiDark && !s.modal)
  const floor = tabs && screen !== 'plan' && screen !== 'today'
  const reduced = useReduced()
  const Current = SCREENS[screen]
  const shift = reduced ? 0 : 28 * dir
  return (
    <div className="absolute inset-0 overflow-hidden bg-sky-50">
      <AnimatePresence initial={false} custom={shift}>
        <motion.div
          key={screen}
          custom={shift}
          variants={{
            enter: (x: number) => ({ opacity: 0, x, filter: 'blur(6px)' }),
            center: { opacity: 1, x: 0, filter: 'blur(0px)' },
            exit: (x: number) => ({ opacity: 0, x: -x * 0.6, filter: 'blur(6px)', transition: { duration: 0.24, ease: [0.4, 0, 1, 1] } }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ type: 'spring', duration: 0.55, bounce: 0.06 }}
          className="absolute inset-0"
        >
          <Current />
        </motion.div>
      </AnimatePresence>
      {/* A soft floor so content fades out under the floating tab bar */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-[25] h-28 bg-[linear-gradient(0deg,var(--color-sky-50)_22%,oklch(0.975_0.012_240/0))] transition-opacity duration-500 ${floor ? 'opacity-100' : 'opacity-0'}`}
      />
      <AnimatePresence>{tabs && <TabBar key="tabs" />}</AnimatePresence>
      <StopDetail />
      <TrustSheet />
      <Toast />
      <Notification />
    </div>
  )
}

/** The calm backdrop behind the phone. It shares the day's weather with the app. */
function Stage({ children }: { children: ReactNode }) {
  const atmo = useApp((s) => s.atmo)
  return (
    <div className="stage fixed inset-0 overflow-hidden" data-weather={atmo}>
      <Sky weather={atmo} dim={atmo === 'rain' ? 0.3 : 0.62} className="transition-opacity" />
      <Rain on={atmo === 'rain'} density={0.5} />
      <div className="relative grid h-full grid-cols-[1fr_auto_1fr] items-center gap-[4.5rem] px-10">
        {children}
      </div>
    </div>
  )
}

export default function App() {
  const mode = useLayoutMode()
  const tone = useStatusTone()
  const reduced = useReduced()
  useShortcuts()

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tone === 'light' ? '#10141f' : '#f1f6fb')
  }, [tone])

  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <ModeContext.Provider value={mode}>
        {mode === 'framed' ? (
          <Stage>
            <div className="flex justify-end">
              <StoryRail />
            </div>
            <PhoneFrame statusTone={tone}>
              <AppScreens />
            </PhoneFrame>
            <div className="flex justify-start">
              <ControlRail />
            </div>
          </Stage>
        ) : (
          <div className="fixed inset-0">
            <AppScreens />
            {/*
              On an installed iPhone the app runs behind the status bar and iOS draws the clock
              in white. This tint keeps it readable on light screens without reading as a bar:
              a deeper sky at the very top that fades away. On dark screens it is a faint shadow.
            */}
            <div aria-hidden className="status-tint" data-tone={tone} />
            {simulatedIos() && (
              <>
                <StatusBar tone="light" />
                <div className="pointer-events-none absolute left-1/2 top-[0.7rem] z-[71] h-[2.3rem] w-[7.8rem] -translate-x-1/2 rounded-full bg-black" />
                <div className="pointer-events-none absolute bottom-[0.5rem] left-1/2 z-[71] h-[0.3125rem] w-[8.6rem] -translate-x-1/2 rounded-full bg-ink/85" />
              </>
            )}
          </div>
        )}
      </ModeContext.Provider>
    </MotionConfig>
  )
}
