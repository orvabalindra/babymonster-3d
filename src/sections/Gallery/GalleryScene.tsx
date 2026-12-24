import { useThree } from '@react-three/fiber'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { useEffect, useMemo } from 'react'
import { BoxGeometry, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry } from 'three'
import { useHall } from '../../app/gallerySlots.ts'
import { useHovered } from '../../app/hoverStore.ts'
import { motion } from '../../app/motionStore.ts'
import { useSlot } from '../../app/sceneSlot.ts'
import type { Quality } from '../../app/useQuality.ts'
import { categoryOf, findPhoto, PHOTOS } from '../../data/gallery.ts'
import { CAMERA_DISTANCE, FOCUS_SECONDS } from '../../three/camera.ts'
import { slotCentre, unitsPerPixel } from '../../three/fit.ts'
import { createGlowTexture } from '../../three/textures.ts'
import { Frame, type FrameAssets, type Target } from './Frame.tsx'
import { Museum } from './Museum.tsx'

gsap.registerPlugin(useGSAP)

const CLOSE = 7.6
const VIEW_Z = 0.3
/** The hall curves: the outer frames stand further back. */
const DEPTH = [-0.7, 0.15, 0.15, -0.7]

interface Props {
  quality: Quality
  selected: string | null
  reduced: boolean
}

export function GalleryScene({ quality, selected, reduced }: Props) {
  const size = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  const hall = useHall()
  const slot = useSlot('gallery-detail')
  const hovered = useHovered()

  const assets = useMemo<FrameAssets>(
    () => ({
      box: new BoxGeometry(1, 1, 1),
      plane: new PlaneGeometry(1, 1),
      chrome: new MeshStandardMaterial({ color: '#c9c9d1', metalness: 1, roughness: 0.22, envMapIntensity: 1.6 }),
      backing: new MeshBasicMaterial({ color: '#08080b' }),
      glow: createGlowTexture(),
    }),
    [],
  )
  useEffect(() => () => Object.values(assets).forEach((a) => a.dispose()), [assets])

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

  const open = findPhoto(selected)
  // Only the hall on the wall, or the open photo and its two neighbours, exist in the scene.
  let ids = Object.keys(hall.boxes)
  if (open) {
    const at = hall.order.indexOf(open.id)
    const near = at < 0 ? [] : [hall.order[(at - 1 + hall.order.length) % hall.order.length], hall.order[(at + 1) % hall.order.length]]
    ids = [...new Set([open.id, ...near])]
  }
  const photos = PHOTOS.filter((p) => ids.includes(p.id))

  const wide = hall.columns >= 4

  const target = (id: string): Target => {
    if (open) {
      const distance = CLOSE - VIEW_Z
      const unit = unitsPerPixel(size.height, distance)
      if (id === open.id) {
        if (!slot) return { x: 0, y: 0, z: VIEW_Z, width: 3, height: 3, yaw: 0 }
        const centre = slotCentre(slot, size, distance)
        return { x: centre.x, y: centre.y + slot.height * unit * 0.02, z: VIEW_Z, width: slot.width * unit * 0.8, height: slot.height * unit * 0.8, yaw: 0 }
      }
      // Neighbours wait in the wings on wide screens.
      const at = hall.order.indexOf(open.id)
      const side = hall.order[(at + 1) % hall.order.length] === id ? 1 : -1
      const centre = slot ? slotCentre(slot, size, CLOSE + 4) : { x: 0, y: 0 }
      const far = unitsPerPixel(size.height, CLOSE + 4)
      // Kept inside the stage, so they never slide under the text.
      const room = (slot?.width ?? size.width) * far
      const show = size.width >= 900 ? 1.7 : 0
      return { x: centre.x + side * (room / 2 - 1), y: centre.y, z: -4, width: show, height: show, yaw: -side * 0.6 }
    }
    const cell = hall.boxes[id]
    if (!cell) return { x: 0, y: 0, z: -8, width: 0, height: 0, yaw: 0 }
    const unit = unitsPerPixel(size.height)
    const centre = slotCentre(cell, size)
    const column = Math.round((cell.x + cell.width / 2) / (size.width / hall.columns) - 0.5)
    const z = wide ? (DEPTH[column] ?? 0) : 0
    // Depth is compensated so each frame still lands on its own place.
    const k = (CAMERA_DISTANCE - z) / CAMERA_DISTANCE
    const across = (cell.x + cell.width / 2) / size.width - 0.5
    return { x: centre.x * k, y: centre.y * k, z, width: cell.width * unit * 0.88 * k, height: cell.height * unit * 0.88 * k, yaw: wide ? -across * 0.85 : -across * 0.25 }
  }

  return (
    <group>
      <Museum plane={assets.plane} glow={assets.glow} />
      {photos.map((photo, i) => (
        <Frame
          // The open photo is reloaded at viewing resolution; the small copy is freed.
          key={`${photo.id}:${photo.id === selected ? 'large' : 'small'}`}
          photo={photo}
          index={i}
          target={target(photo.id)}
          state={open ? (photo.id === open.id ? 'selected' : 'away') : photo.id === hovered ? 'hovered' : 'idle'}
          accent={categoryOf(photo).accent}
          assets={assets}
          maxSide={photo.id === selected ? (quality.tier === 'high' ? 1600 : 1024) : 512}
          reduced={reduced}
        />
      ))}
      {open && <pointLight position={[0, 2, 2.5]} color={categoryOf(open).accent} intensity={8} distance={12} />}
    </group>
  )
}
