import { useState } from 'react'
import { categoryOf, type Photo } from '../../data/gallery.ts'

/** HTML image, used only when 3D is unavailable. */
export function Picture({ photo, lazy }: { photo: Photo; lazy?: boolean }) {
  const [missing, setMissing] = useState(false)
  return missing ? (
    <span className="picture picture--empty" style={{ '--accent': categoryOf(photo).accent } as React.CSSProperties}>
      Photo coming soon
    </span>
  ) : (
    <img className="picture" src={`${import.meta.env.BASE_URL}${photo.src}`} alt={photo.title} loading={lazy ? 'lazy' : undefined} onError={() => setMissing(true)} />
  )
}
