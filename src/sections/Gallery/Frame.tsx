import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { MathUtils, type BoxGeometry, type Group, type Material, type MeshBasicMaterial, type PlaneGeometry, type Texture } from 'three'
import { placeholderAspect, type Photo } from '../../data/gallery.ts'
import { createPhotoTexture } from './photoTexture.ts'

/** Geometry and materials made once and used by every frame. */
export interface FrameAssets {
  box: BoxGeometry
  plane: PlaneGeometry
  chrome: Material
  backing: Material
  glow: Texture
}

/** Where a frame belongs. It is fitted inside width x height, keeping the photo's shape. */
export interface Target {
  x: number
  y: number
  z: number
  width: number
  height: number
  yaw: number
}

interface Props {
  photo: Photo
  index: number
  target: Target
  state: 'idle' | 'hovered' | 'selected' | 'away'
  accent: string
  assets: FrameAssets
  maxSide: number
  reduced: boolean
}

const BAR = 0.022

export function Frame({ photo, index, target, state, accent, assets, maxSide, reduced }: Props) {
  const invalidate = useThree((s) => s.invalidate)
  const [aspect, setAspect] = useState(() => placeholderAspect(photo))
  const root = useRef<Group>(null)
  const body = useRef<Group>(null)
  const light = useRef<MeshBasicMaterial>(null)
  const mirror = useRef<MeshBasicMaterial>(null)
  const placed = useRef(false)

  const art = useMemo(
    () =>
      createPhotoTexture(photo, maxSide, (next) => {
        setAspect(next)
        invalidate()
      }),
    [photo, maxSide, invalidate],
  )
  useEffect(() => {
    art.load()
    return art.dispose
  }, [art])
  useEffect(() => invalidate(), [target, state, aspect, invalidate])

  // The frame is one unit on its longer side; this fits it in the target box.
  const w = aspect >= 1 ? 1 : aspect
  const h = aspect >= 1 ? 1 / aspect : 1
  const fit = Math.min(target.width / w, target.height / h)

  useFrame(({ clock, pointer }, delta) => {
    const g = root.current
    const b = body.current
    if (!g || !b) return
    const step = Math.min(delta, 0.05)
    const to = (from: number, goal: number, speed = 4.2) => (reduced ? goal : MathUtils.damp(from, goal, speed, step))

    if (!placed.current) {
      g.position.set(target.x, target.y, target.z - (reduced ? 0 : 3 + index * 0.5))
      g.scale.setScalar(reduced ? Math.max(fit, 0.001) : 0.001)
      placed.current = true
    }
    g.position.set(to(g.position.x, target.x), to(g.position.y, target.y), to(g.position.z, target.z))
    g.scale.setScalar(Math.max(0.001, to(g.scale.x, fit)))
    g.visible = g.scale.x > 0.03

    const selected = state === 'selected'
    const hovered = state === 'hovered'
    const t = reduced ? 0 : clock.elapsedTime
    b.position.y = to(b.position.y, Math.sin(t * 0.6 + index * 1.7) * (selected ? 0.008 : 0.025))
    b.position.z = to(b.position.z, hovered ? 0.22 : 0)
    const sway = selected ? pointer.x * 0.07 : hovered ? pointer.x * 0.16 : Math.sin(t * 0.25 + index) * 0.035
    b.rotation.y = to(b.rotation.y, target.yaw + (reduced ? 0 : sway), 3)
    b.rotation.x = to(b.rotation.x, reduced || !(selected || hovered) ? 0 : -pointer.y * 0.05)

    if (light.current) light.current.opacity = to(light.current.opacity, hovered || selected ? 0.5 : state === 'away' ? 0 : 0.22)
    if (mirror.current) mirror.current.opacity = to(mirror.current.opacity, selected ? 0.12 : 0, 2.5)
  })

  return (
    <group ref={root}>
      <group ref={body}>
        {/* Coloured light spilling from behind. */}
        <mesh geometry={assets.plane} position={[0, 0.05, -0.2]} scale={[w * 2, h * 1.9, 1]}>
          <meshBasicMaterial ref={light} map={assets.glow} color={accent} transparent opacity={0.22} depthWrite={false} />
        </mesh>
        <mesh geometry={assets.box} material={assets.backing} position={[0, 0, -0.045]} scale={[w + 0.07, h + 0.07, 0.05]} />
        <mesh geometry={assets.plane} position={[0, 0, 0]} scale={[w, h, 1]}>
          <meshBasicMaterial map={art.texture} toneMapped={false} />
        </mesh>
        {[
          [0, h / 2 + BAR, w + BAR * 4, BAR * 2],
          [0, -h / 2 - BAR, w + BAR * 4, BAR * 2],
          [-w / 2 - BAR, 0, BAR * 2, h],
          [w / 2 + BAR, 0, BAR * 2, h],
        ].map(([x, y, bw, bh], i) => (
          <mesh key={i} geometry={assets.box} material={assets.chrome} position={[x, y, 0]} scale={[bw, bh, 0.07]} />
        ))}
        <mesh geometry={assets.plane} position={[0, -h - 0.1, 0]} scale={[w, -h, 1]}>
          <meshBasicMaterial ref={mirror} map={art.texture} transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}
