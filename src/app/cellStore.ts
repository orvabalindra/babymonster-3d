/** Where the HTML grid wants each album drawn, in page pixels. */
import { useSyncExternalStore } from 'react'
import type { Slot } from './sceneSlot.ts'

export interface Cells {
  columns: number
  boxes: Record<string, Slot>
}

let cells: Cells = { columns: 0, boxes: {} }
const listeners = new Set<() => void>()

export function setCells(next: Cells) {
  if (JSON.stringify(next) === JSON.stringify(cells)) return
  cells = next
  listeners.forEach((l) => l())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useCells() {
  return useSyncExternalStore(subscribe, () => cells)
}
