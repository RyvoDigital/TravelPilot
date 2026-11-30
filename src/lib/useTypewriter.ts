import { useEffect, useState } from 'react'
import { useReduced } from './useReduced'

/** Types `text` out while `active`. Returns what has been typed so far and whether it is done. */
export function useTypewriter(text: string, active: boolean, msPerChar = 26, startDelay = 0): { typed: string; done: boolean } {
  const [n, setN] = useState(0)
  const reduced = useReduced()

  useEffect(() => {
    if (!active) {
      setN(0)
      return
    }
    if (reduced) {
      setN(text.length)
      return
    }
    let i = 0
    let timer = 0
    const tick = () => {
      i += 1
      setN(i)
      if (i < text.length) {
        // Pause a touch longer after punctuation, like a person would.
        const ch = text[i - 1]
        timer = window.setTimeout(tick, msPerChar * (ch === '.' || ch === ',' ? 5 : 1) * (0.7 + Math.random() * 0.6))
      }
    }
    timer = window.setTimeout(tick, startDelay)
    return () => window.clearTimeout(timer)
  }, [text, active, msPerChar, startDelay, reduced])

  return { typed: text.slice(0, n), done: n >= text.length }
}
