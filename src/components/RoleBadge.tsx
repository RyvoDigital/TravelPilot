import { Function as FunctionIcon, HandTap, Sparkle } from '@phosphor-icons/react'
import type { Role } from '../data/types'

/**
 * The rule the product stands on, made visible:
 * AI chooses the words. Code and data choose the facts. People make the final decision.
 * Human is solid ink, the same ink as the buttons a person presses.
 */
export const ROLE: Record<Role, { label: string; short: string; line: string }> = {
  ai: { label: 'AI model', short: 'AI', line: 'chooses the words' },
  code: { label: 'Code and data', short: 'Code', line: 'choose the facts' },
  human: { label: 'Human decision', short: 'Human', line: 'makes the final call' },
}

const TONE: Record<Role, string> = {
  ai: 'bg-iris-soft text-iris',
  code: 'bg-ocean-soft text-ocean',
  human: 'bg-ink text-cloud',
}

const TONE_ON_DARK: Record<Role, string> = {
  ai: 'bg-white/12 text-[oklch(0.86_0.09_292)]',
  code: 'bg-white/12 text-[oklch(0.86_0.08_245)]',
  human: 'bg-cloud text-ink',
}

export function RoleGlyph({ role, className = 'h-3 w-3' }: { role: Role; className?: string }) {
  if (role === 'ai') return <Sparkle weight="fill" className={className} />
  if (role === 'code') return <FunctionIcon weight="bold" className={className} />
  return <HandTap weight="fill" className={className} />
}

interface Props {
  role: Role
  /** Override the words, e.g. "Written by the AI model". */
  label?: string
  /** Glyph only, for tight rows. */
  compact?: boolean
  onDark?: boolean
  className?: string
}

export function RoleBadge({ role, label, compact, onDark, className = '' }: Props) {
  const tone = (onDark ? TONE_ON_DARK : TONE)[role]
  if (compact) {
    return (
      <span title={ROLE[role].label} aria-label={ROLE[role].label} className={`inline-grid h-5 w-5 shrink-0 place-items-center rounded-full ${tone} ${className}`}>
        <RoleGlyph role={role} className="h-2.5 w-2.5" />
      </span>
    )
  }
  return (
    <span className={`inline-flex h-5.5 shrink-0 items-center gap-1 rounded-full pl-1.5 pr-2 text-2xs font-semibold tracking-[0.01em] ${tone} ${className}`}>
      <RoleGlyph role={role} />
      {label ?? ROLE[role].label}
    </span>
  )
}
