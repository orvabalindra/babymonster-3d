import { useSyncExternalStore } from 'react'

/** The highlighted member, shared by the 3D portraits and the HTML name list. */
let hovered: string | null = null
const listeners = new Set<() => void>()

export function setHovered(id: string | null) {
  if (id === hovered) return
  hovered = id
  listeners.forEach((l) => l())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useHovered() {
  return useSyncExternalStore(subscribe, () => hovered)
}
