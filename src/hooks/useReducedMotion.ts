import { useCallback, useState, useSyncExternalStore } from 'react'
import { readFlag, writeFlag } from '../app/storage.ts'

const QUERY = '(prefers-reduced-motion: reduce)'
const KEY = 'dimension:pause-motion'

function subscribe(onChange: () => void) {
  const list = window.matchMedia(QUERY)
  list.addEventListener('change', onChange)
  return () => list.removeEventListener('change', onChange)
}

/** True when the operating system asks for less motion, or the visitor paused it here. */
export function useReducedMotion() {
  const system = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches)
  const [paused, setPaused] = useState(() => readFlag('local', KEY))

  const toggle = useCallback(() => {
    setPaused((value) => {
      writeFlag('local', KEY, !value)
      return !value
    })
  }, [])

  return { reduced: system || paused, system, toggle }
}
