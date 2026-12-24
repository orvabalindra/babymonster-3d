import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

/** Soft radial gradient used for haze. Replaces a bloom post-processing pass. */
export function createGlowTexture() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.35, 'rgba(255,255,255,0.35)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/**
 * Chrome banding for the flat letter faces: a flat mirror facing the camera
 * reflects one patch of the room, so the horizon line is painted in.
 * TextGeometry uses the letter's x/y as UVs, so v runs up the cap height.
 */
export function createChromeTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const base = ctx.createLinearGradient(0, 0, 0, canvas.height)
  for (const [stop, color] of [
    [0, '#ffffff'],
    [0.3, '#d9d6e6'],
    [0.49, '#77728a'],
    [0.52, '#24202e'],
    [0.66, '#6f6a80'],
    [0.86, '#f2f0f8'],
    [1, '#a9a4b8'],
  ] as const) {
    base.addColorStop(stop, color)
  }
  ctx.fillStyle = base
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Slanted streaks of light, kept away from the edges so the texture tiles.
  ctx.globalCompositeOperation = 'screen'
  for (const [x, width, alpha] of [
    [200, 90, 0.75],
    [330, 26, 0.55],
    [720, 130, 0.45],
  ]) {
    const streak = ctx.createLinearGradient(x, 0, x + width, width * 0.45)
    streak.addColorStop(0, 'rgba(255,255,255,0)')
    streak.addColorStop(0.5, `rgba(255,255,255,${alpha})`)
    streak.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = streak
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = RepeatWrapping
  texture.repeat.set(1 / 7, 1 / 0.76)
  return texture
}

/** Shown while an image is on its way: a dark surface with a hint of the accent colour. */
export function drawPending(ctx: CanvasRenderingContext2D, w: number, h: number, accent: string) {
  ctx.fillStyle = '#0c0b11'
  ctx.fillRect(0, 0, w, h)
  const glow = ctx.createRadialGradient(w / 2, h * 0.4, 0, w / 2, h * 0.4, Math.max(w, h) * 0.7)
  glow.addColorStop(0, `${accent}55`)
  glow.addColorStop(1, `${accent}00`)
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)
}
