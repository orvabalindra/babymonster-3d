import { CanvasTexture, SRGBColorSpace } from 'three'
import { drawPending } from '../../three/textures.ts'
import { categoryOf, placeholderAspect, type Photo } from '../../data/gallery.ts'

/** Abstract light study. Deliberately not a photograph of anyone. */
function drawPlaceholder(ctx: CanvasRenderingContext2D, w: number, h: number, photo: Photo) {
  const { accent, label } = categoryOf(photo)
  const n = Number(photo.id.slice(-2))
  const base = ctx.createLinearGradient(0, 0, w, h)
  base.addColorStop(0, '#17141f')
  base.addColorStop(1, '#070709')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)
  const glow = ctx.createRadialGradient(w * (0.2 + n * 0.15), h * 0.3, 0, w * (0.2 + n * 0.15), h * 0.3, Math.max(w, h) * 0.8)
  glow.addColorStop(0, `${accent}cc`)
  glow.addColorStop(1, `${accent}00`)
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)
  // Slanted beams.
  ctx.save()
  ctx.translate(w / 2, h / 2)
  ctx.rotate(-0.5 + n * 0.22)
  for (let i = -3; i <= 3; i++) {
    ctx.fillStyle = `rgba(245,245,245,${0.035 + ((i + n + 6) % 3) * 0.025})`
    ctx.fillRect(i * w * 0.19, -h, w * 0.045, h * 2)
  }
  ctx.restore()
  const unit = Math.min(w, h)
  ctx.fillStyle = '#f5f5f5'
  ctx.font = `700 ${unit * 0.09}px Sora, system-ui, sans-serif`
  ctx.fillText(photo.title.toUpperCase(), unit * 0.07, h - unit * 0.14, w - unit * 0.14)
  ctx.fillStyle = 'rgba(245,245,245,0.7)'
  ctx.font = `500 ${unit * 0.042}px Inter, system-ui, sans-serif`
  ctx.fillText(`${label.toUpperCase()} · PHOTO COMING SOON`, unit * 0.07, h - unit * 0.07, w - unit * 0.14)
}

/**
 * One photo as a texture no larger than `maxSide`, in its own proportions.
 * The full-size file is only held long enough to be scaled down.
 */
export function createPhotoTexture(photo: Photo, maxSide: number, onChange: (aspect: number) => void) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  let live = true
  let image: HTMLImageElement | null = null
  let loaded = false
  let missing = false

  const size = (aspect: number, longest: number) => {
    const w = Math.round(aspect >= 1 ? longest : longest * aspect)
    const h = Math.round(aspect >= 1 ? longest / aspect : longest)
    if (canvas.width !== w || canvas.height !== h) {
      texture.dispose() // A texture cannot change size once uploaded.
      canvas.width = w
      canvas.height = h
    }
  }
  const placeholder = () => {
    const aspect = placeholderAspect(photo)
    size(aspect, Math.min(maxSide, 768))
    if (missing) drawPlaceholder(ctx, canvas.width, canvas.height, photo)
    else drawPending(ctx, canvas.width, canvas.height, categoryOf(photo).accent)
    texture.needsUpdate = true
    onChange(aspect)
  }

  return {
    texture,
    load: () => {
      live = true
      loaded = false
      missing = false
      placeholder()
      document.fonts.load('700 100px Sora').then(() => live && !loaded && placeholder(), () => {})
      image = new Image()
      image.onload = () => {
        if (!live || !image) return
        loaded = true
        const aspect = image.naturalWidth / image.naturalHeight
        size(aspect, Math.min(maxSide, Math.max(image.naturalWidth, image.naturalHeight)))
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
        image = null
        texture.needsUpdate = true
        onChange(aspect)
      }
      image.onerror = () => {
        if (!live) return
        missing = true
        placeholder()
      }
      image.src = `${import.meta.env.BASE_URL}${photo.src}`
    },
    dispose: () => {
      live = false
      if (image) image.onload = image.onerror = null
      image = null
      texture.dispose()
    },
  }
}
