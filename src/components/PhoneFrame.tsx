import type { ReactNode } from 'react'

export function StatusBar({ tone }: { tone: 'dark' | 'light' }) {
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 top-0 z-[70] flex h-[3.375rem] items-end justify-between px-[2.1rem] pb-[0.8rem] transition-colors duration-500 ${
        tone === 'light' ? 'text-white' : 'text-ink'
      }`}
    >
      <span className="w-14 text-center text-[1.0625rem] font-semibold tracking-[-0.02em]" style={{ fontFamily: 'var(--font-sans)' }}>
        9:41
      </span>
      <span className="flex items-center gap-[0.35rem]">
        <svg viewBox="0 0 18 12" className="h-[0.72rem] w-[1.1rem]" fill="currentColor" aria-hidden>
          <rect x="0" y="8" width="3" height="4" rx="0.8" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="0.8" />
          <rect x="10" y="3" width="3" height="9" rx="0.8" />
          <rect x="15" y="0" width="3" height="12" rx="0.8" />
        </svg>
        <svg viewBox="0 0 17 12" className="h-[0.72rem] w-[1.02rem]" fill="currentColor" aria-hidden>
          <path d="M8.5 2.3c2.3 0 4.4.9 6 2.4.2.2.5.2.7 0l.9-.9c.2-.2.2-.5 0-.7A11 11 0 0 0 8.5 0C5.600 0 2.900 1.100.900 3.100c-.2.2-.2.500 0 .700l.900.900c.2.2.5.2.7 0a8.700 8.700 0 0 1 6-2.400Z" />
          <path d="M8.5 6.300c1.300 0 2.400.500 3.300 1.300.2.2.5.2.7 0l.9-.9c.2-.2.2-.500 0-.700a7.100 7.100 0 0 0-9.800 0c-.2.2-.2.500 0 .700l.900.900c.2.2.5.2.7 0 .9-.800 2-1.300 3.300-1.300Z" />
          <path d="M10.800 9.700c.2-.2.2-.500 0-.700a3.400 3.400 0 0 0-4.600 0c-.2.2-.2.500 0 .700l1.900 1.900c.2.2.6.2.800 0l1.900-1.900Z" />
        </svg>
        <svg viewBox="0 0 27 13" className="h-[0.78rem] w-[1.62rem]" aria-hidden>
          <rect x="0.5" y="0.5" width="23" height="12" rx="3.8" fill="none" stroke="currentColor" opacity="0.4" />
          <rect x="2" y="2" width="20" height="9" rx="2.4" fill="currentColor" />
          <path d="M25 4.4c.8.3 1.400 1.100 1.400 2.100s-.6 1.800-1.400 2.100V4.400Z" fill="currentColor" opacity="0.45" />
        </svg>
      </span>
    </div>
  )
}

/** A realistic iPhone around the app, for showing it on a big screen. 393 x 852 points. */
export function PhoneFrame({ children, statusTone }: { children: ReactNode; statusTone: 'dark' | 'light' }) {
  return (
    <div className="relative shrink-0" style={{ width: '26.0625rem', height: '54.75rem' }}>
      {/* Side buttons */}
      <span className="absolute -left-[0.19rem] top-[7.4rem] h-[2rem] w-[0.25rem] rounded-l-[0.125rem] bg-[oklch(0.3_0.012_255)]" />
      <span className="absolute -left-[0.19rem] top-[10.6rem] h-[3.9rem] w-[0.25rem] rounded-l-[0.125rem] bg-[oklch(0.3_0.012_255)]" />
      <span className="absolute -left-[0.19rem] top-[15.3rem] h-[3.9rem] w-[0.25rem] rounded-l-[0.125rem] bg-[oklch(0.3_0.012_255)]" />
      <span className="absolute -right-[0.19rem] top-[12.4rem] h-[6.2rem] w-[0.25rem] rounded-r-[0.125rem] bg-[oklch(0.3_0.012_255)]" />

      {/* Body */}
      <div
        className="absolute inset-0 rounded-[4.25rem]"
        style={{
          background: 'linear-gradient(145deg, oklch(0.42 0.012 255), oklch(0.2 0.012 255) 38%, oklch(0.14 0.012 255) 62%, oklch(0.36 0.012 255))',
          boxShadow:
            '0 0 0 1px oklch(0.12 0.01 255), 0 3.5rem 5rem -2rem oklch(0.3 0.07 250 / 0.45), 0 1.5rem 2.5rem -1rem oklch(0.3 0.07 250 / 0.3), inset 0 0 0 0.125rem oklch(0.5 0.012 255 / 0.5)',
        }}
      />
      <div className="absolute inset-[0.3125rem] rounded-[3.95rem] bg-[oklch(0.08_0.005_255)]" />

      {/* Screen */}
      <div
        className="phone-screen absolute left-[0.75rem] top-[0.75rem] overflow-hidden rounded-[3.45rem] bg-sky-50"
        style={{ width: '24.5625rem', height: '53.25rem', transform: 'translateZ(0)' }}
      >
        {children}
        <StatusBar tone={statusTone} />
        {/* Dynamic Island */}
        <div className="pointer-events-none absolute left-1/2 top-[0.7rem] z-[71] h-[2.3rem] w-[7.8rem] -translate-x-1/2 rounded-full bg-black">
          <span className="absolute right-[1.25rem] top-1/2 h-[0.65rem] w-[0.65rem] -translate-y-1/2 rounded-full bg-[oklch(0.2_0.03_265)] shadow-[inset_0_0_0.125rem_oklch(0.5_0.1_265)]" />
        </div>
        {/* Home indicator */}
        <div
          className={`pointer-events-none absolute bottom-[0.5rem] left-1/2 z-[71] h-[0.3125rem] w-[8.6rem] -translate-x-1/2 rounded-full transition-colors duration-500 ${
            statusTone === 'light' ? 'bg-white/85' : 'bg-ink/85'
          }`}
        />
      </div>
    </div>
  )
}
