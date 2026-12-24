import { useState } from 'react'
import { artworkPath, type Release } from '../../data/discography.ts'

/** HTML cover, used only when 3D is unavailable. */
export function Artwork({ release }: { release: Release }) {
  const [missing, setMissing] = useState(false)
  return missing ? (
    <span className="cover cover--empty">Placeholder artwork</span>
  ) : (
    <img className="cover" src={`${import.meta.env.BASE_URL}${artworkPath(release)}`} alt={`Cover artwork for ${release.title}`} onError={() => setMissing(true)} />
  )
}
