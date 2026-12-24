import { useSyncExternalStore } from 'react'
import { SECTIONS, type SectionId } from './sections.ts'

const parts = () => window.location.hash.slice(1).split('/')

function readSection(): SectionId {
  const [id] = parts()
  return SECTIONS.find((s) => s.id === id)?.id ?? 'home'
}

/** The part after the slash, e.g. "asa" in #members/asa. */
function readDetail(): string | null {
  return parts()[1] || null
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/** Hash-based routing: works with browser Back/Forward and needs no server rules. */
export function useSection(): SectionId {
  return useSyncExternalStore(subscribe, readSection)
}

export function useDetail(): string | null {
  return useSyncExternalStore(subscribe, readDetail)
}
