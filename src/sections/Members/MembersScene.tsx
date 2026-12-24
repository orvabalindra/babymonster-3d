import { useThree } from '@react-three/fiber'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { useEffect, useMemo, useState } from 'react'
import { ExtrudeGeometry, MathUtils, Path, Shape } from 'three'
import { useHovered, setHovered } from '../../app/hoverStore.ts'
import { motion } from '../../app/motionStore.ts'
import { useSlot } from '../../app/sceneSlot.ts'
import type { Quality } from '../../app/useQuality.ts'
import { MEMBERS } from '../../data/members.ts'
import { CAMERA_DISTANCE, FOCUS_SECONDS } from '../../three/camera.ts'
import { fitArrangement, unitsPerPixel } from '../../three/fit.ts'
import { createGlowTexture } from '../../three/textures.ts'
import { DetailRoom } from './DetailRoom.tsx'
import { ARRANGEMENTS, PANEL, PORTRAIT, type Place } from './layout.ts'
import { MemberPanel } from './MemberPanel.tsx'

gsap.registerPlugin(useGSAP)

/** A rectangular ring, shared by all seven frames. */
function ring(width: number, height: number, thickness: number, depth: number) {
  const rect = <T extends Path>(path: T, w: number, h: number) => {
    path.moveTo(-w / 2, -h / 2)
    path.lineTo(w / 2, -h / 2)
    path.lineTo(w / 2, h / 2)
    path.lineTo(-w / 2, h / 2)
    path.closePath()
    return path
  }
  const shape = rect(new Shape(), width + thickness * 2, height + thickness * 2)
  shape.holes.push(rect(new Path(), width, height))
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: thickness > 0.02, bevelSize: 0.008, bevelThickness: 0.012, bevelSegments: 2 })
}

interface Props {
  quality: Quality
  selected: string | null
  reduced: boolean
}

export function MembersScene({ quality, selected, reduced }: Props) {
  const size = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  const slot = useSlot('members')
  const detailSlot = useSlot('members-detail')
  const hovered = useHovered()
  const [last, setLast] = useState(selected)
  if (selected && selected !== last) setLast(selected)

  const assets = useMemo(
    () => ({
      frame: ring(PORTRAIT.w, PORTRAIT.h, 0.045, 0.07),
      edge: ring(PORTRAIT.w + 0.16, PORTRAIT.h + 0.16, 0.012, 0.01),
      glow: createGlowTexture(),
    }),
    [],
  )
  useEffect(
    () => () => {
      assets.frame.dispose()
      assets.edge.dispose()
      assets.glow.dispose()
    },
    [assets],
  )

  const fitted = slot ? fitArrangement(ARRANGEMENTS, slot, size, 1.45, 0.94) : null
  const scale = fitted?.scale ?? 0.9
  const offset = { x: fitted?.x ?? 0, y: fitted?.y ?? 0 }
  const places = (fitted?.boxes ?? ARRANGEMENTS[0]) as Place[]
  const chosen = MEMBERS.findIndex((m) => m.id === selected)

  // Where the camera must stand so the chosen portrait fills the detail slot.
  let pose: { x: number; y: number; z: number } | null = null
  if (chosen >= 0 && detailSlot) {
    const place = places[chosen]
    const boxHeight = PANEL.h * scale
    const onScreen = Math.min(detailSlot.height * 0.9, (detailSlot.width * 0.86 * PANEL.h) / PANEL.w)
    const distance = boxHeight / (onScreen * unitsPerPixel(size.height, 1))
    const unit = unitsPerPixel(size.height, distance)
    const portraitZ = (place.z + 0.9) * scale
    pose = {
      x: offset.x + place.x * scale - (detailSlot.x + detailSlot.width / 2 - size.width / 2) * unit,
      y: offset.y + place.y * scale + (detailSlot.y + detailSlot.height / 2 - size.height / 2) * unit,
      z: portraitZ + Math.min(distance, CAMERA_DISTANCE),
    }
  }

  useGSAP(
    () => {
      // PageCamera handles the way back out.
      if (!pose) return
      // From the overview, start at the pose so only the mix travels: one straight flight.
      if (motion.focus.mix < 0.001) Object.assign(motion.focus, pose)
      gsap.to(motion.focus, { ...pose, mix: 1, duration: reduced ? 0 : FOCUS_SECONDS, ease: 'power3.inOut', overwrite: true, onUpdate: () => invalidate() })
      invalidate()
    },
    { dependencies: [pose?.x, pose?.y, pose?.z, reduced] },
  )

  useEffect(
    () => () => {
      setHovered(null)
      document.body.style.cursor = ''
    },
    [],
  )

  const roomPlace = chosen >= 0 ? places[chosen] : null

  return (
    <group position={[offset.x, offset.y, 0]} scale={scale}>
      {MEMBERS.map((member, i) => (
        <MemberPanel
          key={member.id}
          member={member}
          index={i}
          place={places[i]}
          assets={assets}
          textureWidth={quality.tier === 'high' ? 640 : 480}
          state={selected ? (member.id === selected ? 'selected' : 'away') : member.id === hovered ? 'hovered' : 'idle'}
          marked={!selected && member.id === last}
          reduced={reduced}
        />
      ))}
      {roomPlace && (
        <group key={selected ?? ""} position={[roomPlace.x, roomPlace.y - PANEL.offset, MathUtils.clamp(roomPlace.z, -1, 1) + 0.6]}>
          <DetailRoom accent={MEMBERS[chosen].accent} glow={assets.glow} reduced={reduced} />
        </group>
      )}
    </group>
  )
}
