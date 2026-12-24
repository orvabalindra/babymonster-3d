import type { Box } from '../../three/fit.ts'

/** Portrait plane size (3:4) in world units. */
export const PORTRAIT = { w: 1.35, h: 1.8 }
/** Portrait plus the nameplate under it. */
export const PANEL = { w: 1.43, h: 2.22, offset: -0.18 }

export interface Place extends Box {
  z: number
  turn: number
}

const place = (x: number, y: number, z = 0, turn = 0): Place => ({ x, y: y + PANEL.offset, w: PANEL.w, h: PANEL.h, z, turn })

/** Wide screens: a concave arc with staggered heights. */
const ARC = Array.from({ length: 7 }, (_, i) =>
  place((i - 3) * 1.52, i % 2 ? -0.24 : 0.2, Math.abs(i - 3) * 0.34 - 0.9, (3 - i) * 0.12),
)
/** Narrow screens: four above three, so every portrait stays large enough to tap. */
const STACK = Array.from({ length: 7 }, (_, i) =>
  place(i < 4 ? (i - 1.5) * 1.55 : (i - 5) * 1.55, i < 4 ? 1.18 : -1.18, i % 2 ? -0.2 : 0),
)

/** Tall phones: three, three and one, for larger portraits. */
const TALL = Array.from({ length: 7 }, (_, i) =>
  place(i < 6 ? ((i % 3) - 1) * 1.55 : 0, (1 - Math.floor(i / 3)) * 2.34, i % 2 ? -0.2 : 0),
)

export const ARRANGEMENTS = [ARC, STACK, TALL]
