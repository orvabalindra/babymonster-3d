/**
 * The HTML layout tells the 3D scene where it may draw.
 *
 * On small or narrow screens, CSS shows an empty `.scene-slot` element in the
 * space left over by the navigation and text. Its rectangle is published here
 * and the scene fits itself inside. On desktop the slot is `display: none`,
 * nothing is published, and the scene keeps its original composition.
 */
import { useCallback, useSyncExternalStore } from 'react'
import type { SectionId } from './sections.ts'

export type SlotId = SectionId | 'members-detail' | 'discography-detail' | 'gallery-detail'

export interface Slot {
  x: number
  y: number
  width: number
  height: number
}

const slots = new Map<SlotId, Slot | null>()
const listeners = new Set<() => void>()

function publish(id: SlotId, next: Slot | null) {
  const prev = slots.get(id) ?? null
  if (prev?.x === next?.x && prev?.y === next?.y && prev?.width === next?.width && prev?.height === next?.height) return
  slots.set(id, next)
  listeners.forEach((l) => l())
}

/** Offsets ignore CSS transforms, so an entrance animation cannot skew the result. */
export function measure(el: HTMLElement): Slot | null {
  if (!el.offsetWidth || !el.offsetHeight) return null
  let x = 0
  let y = 0
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) {
    x += node.offsetLeft
    y += node.offsetTop
  }
  return { x, y, width: el.offsetWidth, height: el.offsetHeight }
}

/** Ref for the element that reserves room for a section's 3D scene. */
export function useSceneSlot(id: SlotId) {
  return useCallback(
    (el: HTMLDivElement | null) => {
      if (!el) return
      const update = () => publish(id, measure(el))
      const observer = new ResizeObserver(update)
      observer.observe(el)
      if (el.parentElement) observer.observe(el.parentElement)
      window.addEventListener('resize', update)
      update()
      // The last value is kept on unmount: the scene being left must not jump.
      return () => {
        observer.disconnect()
        window.removeEventListener('resize', update)
      }
    },
    [id],
  )
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useSlot(id: SlotId) {
  return useSyncExternalStore(subscribe, () => slots.get(id) ?? null)
}
