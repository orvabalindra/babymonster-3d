import { CanvasTexture, SRGBColorSpace } from 'three'
import { drawPending } from '../../three/textures.ts'
import { DEFAULT_FOCUS, type Member } from '../../data/members.ts'

function canvasTexture(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return { canvas, ctx: canvas.getContext('2d')!, texture }
}

/** Abstract studio art. Deliberately not a person, so it cannot be mistaken for one. */
function drawPlaceholder(ctx: CanvasRenderingContext2D, w: number, h: number, member: Member, index: number, caption: boolean) {
  const base = ctx.createLinearGradient(0, 0, 0, h)
  base.addColorStop(0, '#191622')
  base.addColorStop(1, '#060608')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)

  const glow = ctx.createRadialGradient(w * 0.5, h * 0.36, 0, w * 0.5, h * 0.36, w * 0.85)
  glow.addColorStop(0, `${member.accent}aa`)
  glow.addColorStop(0.45, `${member.accent}30`)
  glow.addColorStop(1, `${member.accent}00`)
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)

  // Orbit lines, tilted differently for each member.
  ctx.save()
  ctx.translate(w * 0.5, h * 0.4)
  ctx.rotate((index - 3) * 0.19)
  for (let i = 0; i < 5; i++) {
    ctx.beginPath()
    ctx.ellipse(0, 0, w * (0.22 + i * 0.09), w * (0.22 + i * 0.09) * (0.34 + (index % 3) * 0.14), 0, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(245,245,245,${0.28 - i * 0.045})`
    ctx.lineWidth = w * 0.003
    ctx.stroke()
  }
  ctx.restore()

  const metal = ctx.createLinearGradient(0, h * 0.24, 0, h * 0.56)
  for (const [stop, color] of [[0, '#ffffff'], [0.46, '#a9a5b8'], [0.52, '#383445'], [1, '#e9e7f0']] as const) {
    metal.addColorStop(stop, color)
  }
  ctx.fillStyle = metal
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `800 ${w * 0.42}px Sora, system-ui, sans-serif`
  ctx.fillText(String(index + 1).padStart(2, '0'), w / 2, h * 0.41)

  // Beam of light across the glass.
  const beam = ctx.createLinearGradient(0, 0, w, h * 0.6)
  beam.addColorStop(0.3, 'rgba(255,255,255,0)')
  beam.addColorStop(0.5, 'rgba(255,255,255,0.09)')
  beam.addColorStop(0.62, 'rgba(255,255,255,0)')
  ctx.fillStyle = beam
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = 'rgba(245,245,245,0.72)'
  ctx.font = `500 ${w * 0.04}px Inter, system-ui, sans-serif`
  ctx.letterSpacing = `${w * 0.012}px`
  if (caption) ctx.fillText('PORTRAIT COMING SOON', w / 2, h * 0.9)
  ctx.letterSpacing = '0px'
}

/** Draws the placeholder now, then swaps in the photo if the file exists. */
export function createPortrait(member: Member, index: number, width: number, onChange: () => void) {
  const height = Math.round((width * 4) / 3)
  const { canvas, ctx, texture } = canvasTexture(width, height)
  let live = true
  let photo: HTMLImageElement | null = null
  let missing = false

  const draw = () => {
    if (missing) drawPlaceholder(ctx, width, height, member, index, true)
    else drawPending(ctx, width, height, member.accent)
    if (photo) {
      // Fill the 3:4 frame in proportion; the overflow is trimmed evenly around the focus point.
      const [fx, fy] = member.focus ?? DEFAULT_FOCUS
      const scale = Math.max(width / photo.naturalWidth, height / photo.naturalHeight)
      const w = photo.naturalWidth * scale
      const h = photo.naturalHeight * scale
      ctx.drawImage(photo, (width - w) * fx, (height - h) * fy, w, h)
    }
    texture.needsUpdate = true
    onChange()
  }

  const load = () => {
    draw()
    document.fonts.load(`800 100px Sora`).then(() => live && draw(), () => {})
    const image = new Image()
    image.onload = () => {
      if (!live) return
      photo = image
      draw()
    }
    // A missing file gets the placeholder.
    image.onerror = () => {
      if (!live) return
      missing = true
      draw()
    }
    image.src = `${import.meta.env.BASE_URL}${member.image}`
  }

  return {
    texture,
    canvas,
    load: () => {
      live = true
      load()
    },
    dispose: () => {
      live = false
      texture.dispose()
    },
  }
}

export function createNameplate(name: string, onChange: () => void) {
  const { ctx, texture } = canvasTexture(512, 112)
  let live = true
  const draw = () => {
    ctx.clearRect(0, 0, 512, 112)
    ctx.fillStyle = '#f5f5f5'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '600 56px Sora, system-ui, sans-serif'
    ctx.letterSpacing = '10px'
    ctx.fillText(name, 261, 58)
    texture.needsUpdate = true
    onChange()
  }
  return {
    texture,
    load: () => {
      live = true
      draw()
      document.fonts.load('600 56px Sora').then(() => live && draw(), () => {})
    },
    dispose: () => {
      live = false
      texture.dispose()
    },
  }
}
