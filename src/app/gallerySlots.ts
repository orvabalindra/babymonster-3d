/** Which photos the hall shows, and where the HTML layout wants each one. */
import { useSyncExternalStore } from 'react'
import type { Slot } from './sceneSlot.ts'

export interface Hall {
  columns: number
  boxes: Record<string, Slot>
  /** The photos either side of the open one, within the current filter. */
  order: string[]
}

let hall: Hall = { columns: 0, boxes: {}, order: [] }
const listeners = new Set<() => void>()

export function setHall(next: Partial<Hall>) {
  const merged = { ...hall, ...next }
  if (JSON.stringify(merged) === JSON.stringify(hall)) return
  hall = merged
  listeners.forEach((l) => l())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useHall() {
  return useSyncExternalStore(subscribe, () => hall)
}
