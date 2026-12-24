import { CanvasTexture, SRGBColorSpace } from 'three'
import { drawPending } from '../../three/textures.ts'
import { artworkPath, type Release } from '../../data/discography.ts'

function canvasTexture(size: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return { ctx: canvas.getContext('2d')!, texture }
}

/** Abstract studio art, deliberately unlike any real cover. */
function drawPlaceholder(ctx: CanvasRenderingContext2D, s: number, release: Release, index: number) {
  ctx.fillStyle = '#0a0a0d'
  ctx.fillRect(0, 0, s, s)
  const glow = ctx.createRadialGradient(s * 0.72, s * 0.28, 0, s * 0.72, s * 0.28, s)
  glow.addColorStop(0, `${release.accent}cc`)
  glow.addColorStop(0.5, `${release.accent}33`)
  glow.addColorStop(1, `${release.accent}00`)
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, s, s)

  ctx.save()
  ctx.translate(s * 0.62, s * 0.38)
  ctx.rotate(index * 0.63)
  ctx.strokeStyle = 'rgba(245,245,245,0.3)'
  ctx.lineWidth = s * 0.0025
  for (let i = 1; i <= 9; i++) {
    ctx.beginPath()
    ctx.ellipse(0, 0, s * 0.05 * i, s * 0.05 * i * (0.3 + (index % 4) * 0.2), i * 0.06, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()

  // Title, wrapped and shrunk to stay inside the sleeve.
  const words = release.title.split(' ')
  let size = s * 0.13
  let lines: string[] = []
  for (; size > s * 0.05; size -= s * 0.005) {
    ctx.font = `800 ${size}px Sora, system-ui, sans-serif`
    lines = []
    for (const word of words) {
      const joined = lines.length ? `${lines[lines.length - 1]} ${word}` : word
      if (lines.length && ctx.measureText(joined).width <= s * 0.84) lines[lines.length - 1] = joined
      else lines.push(word)
    }
    if (lines.length <= 3 && lines.every((l) => ctx.measureText(l).width <= s * 0.84)) break
  }
  const metal = ctx.createLinearGradient(0, s * 0.5, 0, s * 0.85)
  metal.addColorStop(0, '#ffffff')
  metal.addColorStop(0.55, '#b9b6c6')
  metal.addColorStop(1, '#eceaf2')
  ctx.fillStyle = metal
  ctx.textBaseline = 'alphabetic'
  lines.forEach((line, i) => ctx.fillText(line, s * 0.08, s * 0.82 - (lines.length - 1 - i) * size * 1.08))

  ctx.fillStyle = 'rgba(245,245,245,0.75)'
  ctx.font = `500 ${s * 0.036}px Inter, system-ui, sans-serif`
  ctx.fillText(release.date.slice(0, 4), s * 0.08, s * 0.12)
  ctx.fillText('PLACEHOLDER ARTWORK', s * 0.08, s * 0.92)
}

/** Draws the placeholder now, then swaps in the artwork if the file exists. */
export function createArtwork(release: Release, index: number, size: number, onChange: () => void) {
  const { ctx, texture } = canvasTexture(size)
  let live = true
  let art: HTMLImageElement | null = null
  let missing = false

  const draw = () => {
    if (art) {
      ctx.fillStyle = '#0a0a0d'
      ctx.fillRect(0, 0, size, size)
      const scale = Math.min(size / art.naturalWidth, size / art.naturalHeight)
      const w = art.naturalWidth * scale
      const h = art.naturalHeight * scale
      ctx.drawImage(art, (size - w) / 2, (size - h) / 2, w, h)
    } else if (missing) drawPlaceholder(ctx, size, release, index)
    else drawPending(ctx, size, size, release.accent)
    texture.needsUpdate = true
    onChange()
  }

  return {
    texture,
    load: () => {
      live = true
      draw()
      document.fonts.load('800 100px Sora').then(() => live && draw(), () => {})
      const image = new Image()
      image.onload = () => {
        if (!live) return
        art = image
        draw()
      }
      image.onerror = () => {
        if (!live) return
        missing = true
        draw()
      }
      image.src = `${import.meta.env.BASE_URL}${artworkPath(release)}`
    },
    dispose: () => {
      live = false
      texture.dispose()
    },
  }
}

/** Grooves and a soft rainbow sheen, shared by every disc. */
export function createDiscTexture() {
  const { ctx, texture } = canvasTexture(512)
  const c = 256
  const sheen = ctx.createConicGradient(0, c, c)
  for (const [stop, colour] of [[0, '#15151b'], [0.12, '#6d6a82'], [0.2, '#2a2440'], [0.34, '#121217'], [0.5, '#15151b'], [0.62, '#77717f'], [0.7, '#3a1f2b'], [0.84, '#121217'], [1, '#15151b']] as const) {
    sheen.addColorStop(stop, colour)
  }
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, 512, 512)
  for (let r = 100; r < 250; r += 5) {
    ctx.beginPath()
    ctx.arc(c, c, r, 0, Math.PI * 2)
    ctx.strokeStyle = r % 2 ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.09)'
    ctx.lineWidth = 1.5
    ctx.stroke()
  }
  return texture
}
