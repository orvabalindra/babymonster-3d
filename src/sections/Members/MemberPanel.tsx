import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, MathUtils, type BufferGeometry, type Group, type MeshBasicMaterial, type Texture } from 'three'
import { setHovered } from '../../app/hoverStore.ts'
import { motion } from '../../app/motionStore.ts'
import type { Member } from '../../data/members.ts'
import { PANEL, PORTRAIT, type Place } from './layout.ts'
import { createNameplate, createPortrait } from './portraitTexture.ts'

export interface PanelAssets {
  frame: BufferGeometry
  edge: BufferGeometry
  glow: Texture
}

interface Props {
  member: Member
  index: number
  place: Place
  assets: PanelAssets
  textureWidth: number
  state: 'idle' | 'hovered' | 'selected' | 'away'
  marked: boolean
  reduced: boolean
}

export function MemberPanel({ member, index, place, assets, textureWidth, state, marked, reduced }: Props) {
  const invalidate = useThree((s) => s.invalidate)
  const root = useRef<Group>(null)
  const tilt = useRef<Group>(null)
  const edge = useRef<MeshBasicMaterial>(null)
  const glare = useRef<MeshBasicMaterial>(null)
  const nameplate = useRef<MeshBasicMaterial>(null)
  const current = useRef({ lift: 0, presence: 1, turn: place.turn })

  const portrait = useMemo(() => createPortrait(member, index, textureWidth, () => invalidate()), [member, index, textureWidth, invalidate])
  const plate = useMemo(() => createNameplate(member.stageName, () => invalidate()), [member, invalidate])
  useEffect(() => {
    portrait.load()
    plate.load()
    return () => {
      portrait.dispose()
      plate.dispose()
    }
  }, [portrait, plate])

  // In still mode frames are only drawn on request.
  useEffect(() => invalidate(), [state, marked, place, invalidate])

  useFrame(({ clock, pointer }, delta) => {
    const g = root.current
    if (!g || !tilt.current) return
    const c = current.current
    const to = (from: number, target: number, speed = 6) =>
      reduced ? target : MathUtils.damp(from, target, speed, Math.min(delta, 0.05))
    const active = state === 'hovered' || state === 'selected'

    c.lift = to(c.lift, state === 'hovered' ? 0.6 : state === 'selected' ? 0.9 : 0)
    c.presence = to(c.presence, state === 'away' ? 0 : 1, 8)
    c.turn = to(c.turn, state === 'selected' ? 0 : place.turn)

    const float = reduced || state === 'selected' ? 0 : Math.sin(clock.elapsedTime * 0.7 + index * 1.4) * 0.06
    g.visible = c.presence > 0.12
    g.position.set(place.x, place.y - PANEL.offset + float, place.z + c.lift - (1 - c.presence) * 7)
    g.rotation.y = c.turn
    g.scale.setScalar((0.55 + c.presence * 0.45) * c.presence)

    const steer = active && !reduced ? (state === 'selected' ? 0.45 : 1) : 0
    tilt.current.rotation.x = to(tilt.current.rotation.x, -pointer.y * 0.09 * steer)
    tilt.current.rotation.y = to(tilt.current.rotation.y, (pointer.x * 0.16 + motion.pointerX * 0.04) * steer)

    if (edge.current) edge.current.opacity = to(edge.current.opacity, active ? 1 : marked ? 0.85 : 0.28)
    if (glare.current) glare.current.opacity = to(glare.current.opacity, state === 'hovered' ? 0.22 : 0)
    if (nameplate.current) nameplate.current.opacity = to(nameplate.current.opacity, state === 'selected' ? 0 : active || marked ? 1 : 0.9)
  })

  const selectable = state === 'idle' || state === 'hovered'
  /** Ignores clicks meant for the HTML lying on top of the canvas, and finger drags. */
  const ours = (e: ThreeEvent<PointerEvent | MouseEvent>) =>
    selectable && !(e.nativeEvent.target as Element).closest?.('a, button')

  return (
    <group ref={root}>
      <group ref={tilt}>
        <mesh
          position={[0, 0, -0.04]}
          onPointerOver={(e) => {
            if (!ours(e) || e.pointerType === 'touch') return
            e.stopPropagation()
            setHovered(member.id)
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            setHovered(null)
            document.body.style.cursor = ''
          }}
          onClick={(e) => {
            if (!ours(e) || e.delta > 8) return
            e.stopPropagation()
            document.body.style.cursor = ''
            window.location.hash = `members/${member.id}`
          }}
        >
          <planeGeometry args={[PORTRAIT.w + 0.08, PORTRAIT.h + 0.08]} />
          <meshBasicMaterial color="#08080b" />
        </mesh>
        <mesh>
          <planeGeometry args={[PORTRAIT.w, PORTRAIT.h]} />
          <meshBasicMaterial map={portrait.texture} toneMapped={false} />
        </mesh>
        <mesh geometry={assets.frame} position={[0, 0, 0.01]}>
          <meshStandardMaterial color="#c9c9d1" emissive={member.accent} emissiveIntensity={0.12} metalness={1} roughness={0.2} envMapIntensity={1.7} />
        </mesh>
        <mesh geometry={assets.edge} position={[0, 0, -0.22]}>
          <meshBasicMaterial ref={edge} color={member.accent} transparent opacity={0.28} />
        </mesh>
        <mesh position={[-0.2, 0.3, 0.12]} scale={[1.5, 2.1, 1]}>
          <planeGeometry />
          <meshBasicMaterial ref={glare} map={assets.glow} transparent opacity={0} depthWrite={false} blending={AdditiveBlending} />
        </mesh>
      </group>
      <mesh position={[0, -PORTRAIT.h / 2 - 0.27, 0.05]}>
        <planeGeometry args={[1.28, 0.28]} />
        <meshBasicMaterial ref={nameplate} map={plate.texture} transparent toneMapped={false} />
      </mesh>
    </group>
  )
}
