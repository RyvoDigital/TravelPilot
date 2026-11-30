/** TravelPilot mark: a heading needle on an ink tile. */
export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="17" fill="var(--color-ink)" />
      <path d="M45.5 17.2 18.6 28.9c-1.5.7-1.4 2.8.2 3.3l9.6 3 3 9.6c.5 1.6 2.6 1.7 3.3.2l11.7-26.9c.4-.9-.5-1.8-1.4-1.4Z" fill="var(--color-cloud)" />
      <path d="m28.4 35.2 3 9.6c.5 1.6 2.6 1.7 3.3.2l11.7-26.9c.2-.5 0-.9-.3-1.2L28.4 35.2Z" fill="var(--color-sky-300)" />
    </svg>
  )
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-display font-extrabold tracking-[-0.03em] ${className}`}>
      Travel<span className="font-medium">Pilot</span>
    </span>
  )
}
