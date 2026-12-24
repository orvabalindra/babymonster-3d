import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, DoubleSide, MathUtils, type Group, type MeshBasicMaterial, type Texture } from 'three'
import type { Release } from '../../data/discography.ts'
import type { createAlbumShapes } from './albumShapes.ts'
import { createArtwork } from './artworkTexture.ts'

/** Where an album should be. `size` is the side of the sleeve in world units; 0 hides it. */
export interface Target {
  x: number
  y: number
  z: number
  size: number
  yaw: number
}

interface Props {
  release: Release
  index: number
  target: Target
  state: 'idle' | 'hovered' | 'selected' | 'away'
  disc: Texture
  shapes: ReturnType<typeof createAlbumShapes>
  glow: Texture
  textureSize: number
  reduced: boolean
}

export function Album({ release, index, target, state, disc, shapes, glow, textureSize, reduced }: Props) {
  const invalidate = useThree((s) => s.invalidate)
  const root = useRef<Group>(null)
  const body = useRef<Group>(null)
  const record = useRef<Group>(null)
  const spin = useRef<Group>(null)
  const edge = useRef<MeshBasicMaterial>(null)
  const reflection = useRef<MeshBasicMaterial>(null)
  const placed = useRef(false)

  const art = useMemo(() => createArtwork(release, index, textureSize, () => invalidate()), [release, index, textureSize, invalidate])
  useEffect(() => {
    art.load()
    return art.dispose
  }, [art])
  useEffect(() => invalidate(), [target, state, invalidate])

  useFrame(({ clock, pointer }, delta) => {
    const g = root.current
    if (!g || !body.current || !record.current || !spin.current) return
    const step = Math.min(delta, 0.05)
    const to = (from: number, goal: number, speed = 4.2) => (reduced ? goal : MathUtils.damp(from, goal, speed, step))

    if (!placed.current) {
      // First appearance: rise out of the depth, one after another.
      g.position.set(target.x, target.y, target.z - (reduced ? 0 : 4 + index * 0.6))
      g.scale.setScalar(reduced ? target.size : 0.001)
      placed.current = true
    }
    g.position.set(to(g.position.x, target.x), to(g.position.y, target.y), to(g.position.z, target.z))
    g.scale.setScalar(Math.max(0.001, to(g.scale.x, target.size)))
    g.visible = g.scale.x > 0.03

    const selected = state === 'selected'
    const hovered = state === 'hovered'
    const t = reduced ? 0 : clock.elapsedTime
    const b = body.current
    b.position.y = to(b.position.y, Math.sin(t * 0.7 + index) * (selected ? 0.015 : 0.03))
    b.position.z = to(b.position.z, hovered ? 0.25 : 0)
    const sway = selected ? Math.sin(t * 0.35) * 0.12 + pointer.x * 0.14 : hovered ? pointer.x * 0.18 : Math.sin(t * 0.3 + index * 2) * 0.05
    b.rotation.y = to(b.rotation.y, target.yaw + (reduced ? 0 : sway), 3)
    b.rotation.x = to(b.rotation.x, reduced || !(selected || hovered) ? 0 : -pointer.y * 0.09)

    record.current.position.x = to(record.current.position.x, selected ? 0.48 : hovered ? 0.3 : 0.13)
    if (!reduced) spin.current.rotation.z -= step * (selected ? 0.9 : hovered ? 0.5 : 0)

    if (edge.current) edge.current.opacity = to(edge.current.opacity, hovered || selected ? 1 : 0.35)
    if (reflection.current) reflection.current.opacity = to(reflection.current.opacity, selected ? 0.16 : 0, 2.5)
  })

  return (
    <group ref={root}>
      <group ref={body}>
        {/* Sleeve: a chrome-sided slab with the artwork on its face. */}
        <mesh geometry={shapes.sleeve}>
          <meshStandardMaterial color="#8d8d98" emissive={release.accent} emissiveIntensity={0.18} metalness={1} roughness={0.24} envMapIntensity={1.5} />
        </mesh>
        <mesh geometry={shapes.face} position={[0, 0, 0.037]}>
          <meshBasicMaterial map={art.texture} toneMapped={false} />
        </mesh>
        <mesh geometry={shapes.face} position={[0, 0, 0.039]}>
          <meshBasicMaterial map={glow} transparent opacity={0.07} depthWrite={false} blending={AdditiveBlending} />
        </mesh>
        <mesh geometry={shapes.edge} position={[0, 0, -0.14]}>
          <meshBasicMaterial ref={edge} color={release.accent} transparent opacity={0.35} side={DoubleSide} />
        </mesh>

        <group ref={record} position={[0.13, 0, -0.06]}>
          <group ref={spin}>
            <mesh geometry={shapes.record}>
              <meshBasicMaterial map={disc} toneMapped={false} />
            </mesh>
            <mesh geometry={shapes.label} position={[0, 0, 0.002]}>
              <meshBasicMaterial map={art.texture} toneMapped={false} />
            </mesh>
            <mesh geometry={shapes.hole} position={[0, 0, 0.004]}>
              <meshBasicMaterial color="#050505" />
            </mesh>
          </group>
          <mesh geometry={shapes.rim}>
            <meshStandardMaterial color="#d8d8e0" emissive={release.accent} emissiveIntensity={0.3} metalness={1} roughness={0.2} />
          </mesh>
        </group>

        {/* A faint mirror image, only in the detail room. */}
        <mesh geometry={shapes.face} position={[0, -1.06, 0]} scale={[1, -0.55, 1]}>
          <meshBasicMaterial ref={reflection} map={art.texture} transparent opacity={0} depthWrite={false} side={DoubleSide} />
        </mesh>
      </group>
    </group>
  )
}
