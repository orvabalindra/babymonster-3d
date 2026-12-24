import { useThree } from '@react-three/fiber'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { useEffect, useMemo } from 'react'
import { useCells } from '../../app/cellStore.ts'
import { useHovered } from '../../app/hoverStore.ts'
import { motion } from '../../app/motionStore.ts'
import { useSlot } from '../../app/sceneSlot.ts'
import type { Quality } from '../../app/useQuality.ts'
import { RELEASES } from '../../data/discography.ts'
import { CAMERA_DISTANCE, FOCUS_SECONDS } from '../../three/camera.ts'
import { slotCentre, unitsPerPixel } from '../../three/fit.ts'
import { createGlowTexture } from '../../three/textures.ts'
import { createAlbumShapes } from './albumShapes.ts'
import { Album, type Target } from './Album.tsx'
import { ArchiveRoom } from './ArchiveRoom.tsx'
import { createDiscTexture } from './artworkTexture.ts'

gsap.registerPlugin(useGSAP)

/** The camera steps closer for a release. */
const CLOSE = 7.6
const ALBUM_Z = 0.3
/** Gentle depth for the wide layout. */
const DEPTH = [-0.55, 0.05, 0.3, 0.05, -0.55]
/** Positions behind a detail view: x as a fraction of the stage column, y of the screen. */
const BACKDROP = [
  [0.07, 0.2], [0.14, 0.52], [0.08, 0.82], [0.28, 0.16], [0.27, 0.9],
  [0.58, 0.14], [0.6, 0.92], [0.82, 0.17], [0.88, 0.8], [0.92, 0.48],
]

interface Props {
  quality: Quality
  selected: string | null
  reduced: boolean
}

export function DiscographyScene({ quality, selected, reduced }: Props) {
  const size = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  const cells = useCells()
  const slot = useSlot('discography-detail')
  const hovered = useHovered()

  const assets = useMemo(
    () => ({
      disc: createDiscTexture(),
      glow: createGlowTexture(),
      shapes: createAlbumShapes(),
    }),
    [],
  )
  useEffect(
    () => () => {
      assets.disc.dispose()
      assets.glow.dispose()
      Object.values(assets.shapes).forEach((g) => g.dispose())
    },
    [assets],
  )

  useGSAP(
    () => {
      if (!selected) return
      const pose = { x: 0, y: 0, z: CLOSE }
      if (motion.focus.mix < 0.001) Object.assign(motion.focus, pose)
      gsap.to(motion.focus, { ...pose, mix: 1, duration: reduced ? 0 : FOCUS_SECONDS, ease: 'power3.inOut', overwrite: true, onUpdate: () => invalidate() })
      invalidate()
    },
    { dependencies: [selected, reduced] },
  )

  // Where the chosen album sits: fitted to the detail slot, seen from the close camera.
  let chosen: Target | null = null
  if (selected && slot) {
    const distance = CLOSE - ALBUM_Z
    const centre = slotCentre(slot, size, distance)
    const side = Math.min((slot.width * 0.84) / 1.55, slot.height * 0.64) * unitsPerPixel(size.height, distance)
    chosen = { x: centre.x - side * 0.23, y: centre.y + side * 0.06, z: ALBUM_Z, size: side, yaw: -0.22 }
  }

  const wide = cells.columns >= 4
  const unit = unitsPerPixel(size.height)

  const targets = RELEASES.map((release, i): Target => {
    if (selected) {
      if (release.id === selected && chosen) return chosen
      // The rest of the archive drifts far behind, clear of the text column (wide screens only).
      const [fraction, sy] = BACKDROP[i]
      // Stretched over the stage column only, so none of them sits under the text.
      const sx = fraction * (slot ? (slot.x + slot.width) / size.width : 0.6)
      const far = unitsPerPixel(size.height, CLOSE + 13)
      return {
        x: (sx - 0.5) * size.width * far,
        y: (0.5 - sy) * size.height * far,
        z: -13,
        size: size.width / size.height > 1.2 && size.width >= 900 ? 1.2 : 0,
        yaw: (0.5 - sx) * 1.1,
      }
    }
    const cell = cells.boxes[release.id]
    if (!cell) return { x: 0, y: 0, z: -8, size: 0, yaw: 0 }
    const centre = slotCentre(cell, size)
    const side = Math.min(cell.width / 1.3, cell.height * 0.84) * unit
    // Depth is compensated so each album still lands on its own grid cell.
    const column = Math.round((cell.x + cell.width / 2) / (size.width / cells.columns) - 0.5)
    const z = wide ? (DEPTH[column] ?? 0) : 0
    const k = (CAMERA_DISTANCE - z) / CAMERA_DISTANCE
    const across = (cell.x + cell.width / 2) / size.width - 0.5
    return { x: (centre.x - side * 0.1) * k, y: centre.y * k, z, size: side * k, yaw: wide ? -across * 0.75 : -across * 0.3 }
  })

  const index = RELEASES.findIndex((r) => r.id === selected)

  return (
    <group>
      {RELEASES.map((release, i) => (
        <Album
          key={release.id}
          release={release}
          index={i}
          target={targets[i]}
          state={selected ? (release.id === selected ? 'selected' : 'away') : release.id === hovered ? 'hovered' : 'idle'}
          disc={assets.disc}
          shapes={assets.shapes}
          glow={assets.glow}
          textureSize={quality.tier === 'high' ? 640 : 512}
          reduced={reduced}
        />
      ))}
      {chosen && index >= 0 && (
        <group position={[chosen.x, chosen.y, chosen.z]} scale={chosen.size}>
          <ArchiveRoom accent={RELEASES[index].accent} glow={assets.glow} reduced={reduced} />
        </group>
      )}
    </group>
  )
}
