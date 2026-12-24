import { useState } from 'react'

export interface Quality {
  tier: 'high' | 'low'
  maxDpr: number
  particles: number
  textDetail: { curve: number; bevel: number }
  antialias: boolean
}

const HIGH: Quality = { tier: 'high', maxDpr: 1.5, particles: 1500, textDetail: { curve: 8, bevel: 4 }, antialias: true }
const LOW: Quality = { tier: 'low', maxDpr: 1.25, particles: 500, textDetail: { curve: 5, bevel: 2 }, antialias: true }

/** Chosen once per visit, so geometry is not rebuilt while a window is resized. */
export function useQuality(): Quality {
  const [quality] = useState(() => {
    if (window.matchMedia('(pointer: coarse), (max-width: 767px)').matches) return LOW
    // Large screens are capped at about three million pixels.
    const room = Math.max(1, Math.sqrt(3_000_000 / (window.screen.width * window.screen.height)))
    return { ...HIGH, maxDpr: Math.min(HIGH.maxDpr, room) }
  })
  return quality
}
