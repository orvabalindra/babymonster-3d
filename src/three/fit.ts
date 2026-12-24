import { MathUtils } from 'three'
import type { Slot } from '../app/sceneSlot.ts'
import { CAMERA_DISTANCE, CAMERA_FOV } from './camera.ts'

/** A flat rectangle of content, centred on x/y, in world units. */
export interface Box {
  x: number
  y: number
  w: number
  h: number
}

/** World units per screen pixel on a plane `distance` in front of the camera. */
export function unitsPerPixel(canvasHeight: number, distance = CAMERA_DISTANCE) {
  return (2 * Math.tan(MathUtils.degToRad(CAMERA_FOV / 2)) * distance) / canvasHeight
}

/** World position of the slot's centre on that plane. */
export function slotCentre(slot: Slot, canvas: { width: number; height: number }, distance = CAMERA_DISTANCE) {
  const unit = unitsPerPixel(canvas.height, distance)
  return {
    x: (slot.x + slot.width / 2 - canvas.width / 2) * unit,
    y: (canvas.height / 2 - slot.y - slot.height / 2) * unit,
  }
}

/**
 * Picks whichever arrangement of boxes can be drawn largest inside the slot,
 * and returns the scale and offset that centre it there.
 */
export function fitArrangement(
  arrangements: Box[][],
  slot: Slot,
  canvas: { width: number; height: number },
  maxScale = 1,
  fill = 0.9,
) {
  const unit = unitsPerPixel(canvas.height)
  const centre = slotCentre(slot, canvas)

  const fitted = arrangements.map((boxes, index) => {
    const left = Math.min(...boxes.map((b) => b.x - b.w / 2))
    const right = Math.max(...boxes.map((b) => b.x + b.w / 2))
    const bottom = Math.min(...boxes.map((b) => b.y - b.h / 2))
    const top = Math.max(...boxes.map((b) => b.y + b.h / 2))
    const scale = Math.min(
      (slot.width * unit * fill) / (right - left),
      (slot.height * unit * fill) / (top - bottom),
      maxScale,
    )
    return {
      index,
      boxes,
      scale,
      x: centre.x - ((left + right) / 2) * scale,
      y: centre.y - ((bottom + top) / 2) * scale,
    }
  })

  return fitted.reduce((best, next) => (next.scale > best.scale ? next : best))
}
