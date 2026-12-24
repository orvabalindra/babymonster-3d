import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import { MathUtils, type Group, type Mesh } from 'three'
import { motion } from '../../app/motionStore.ts'
import { useSlot } from '../../app/sceneSlot.ts'
import type { Quality } from '../../app/useQuality.ts'
import { CAMERA_DISTANCE } from '../../three/camera.ts'
import { slotCentre, unitsPerPixel } from '../../three/fit.ts'
import { Wordmark } from './Wordmark.tsx'

const PORTAL_Z = -4.5
const PORTAL_RADIUS = 4.62

/** Seven shards, one per identity: [x, y, z, size]. */
const SHARDS = [
  [-6.4, 2.3, -3, 0.62],
  [-5.0, -1.2, 0.5, 0.4],
  [-3.1, 3.3, -5, 0.34],
  [0.4, -2.2, -2.5, 0.3],
  [3.4, 3.2, -4, 0.46],
  [5.2, -1.0, 0, 0.55],
  [6.8, 1.9, -2.5, 0.36],
] as const

export function HomeScene({ quality }: { quality: Quality }) {
  const shards = useRef<Group>(null)
  const portal = useRef<Group>(null)
  const inner = useRef<Mesh>(null)
  const size = useThree((s) => s.size)
  const slot = useSlot('home')
  const aspect = size.width / size.height
  // Pull the composition inward on narrow screens so shards stay in frame.
  const spread = slot
    ? MathUtils.clamp(aspect * 0.48, 0.18, 1.1)
    : MathUtils.clamp(aspect / 1.7, 0.34, 1.1)
  const shardSize = slot ? 0.8 : 1

  // The portal circles the wordmark and never grows wider than the screen.
  const portalDistance = CAMERA_DISTANCE - PORTAL_Z
  const portalCentre = slot ? slotCentre(slot, size, portalDistance) : { x: 0, y: 0.7 }
  const widestPortal = (size.width * unitsPerPixel(size.height, portalDistance) * 0.94) / 2 / PORTAL_RADIUS
  const portalScale = Math.min(MathUtils.clamp(spread * 1.25, 0.55, 1), slot ? widestPortal : 1)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    shards.current?.children.forEach((shard, i) => {
      const [x, y, z, s] = SHARDS[i]
      const reveal = MathUtils.smootherstep(motion.intro, 0.25 + i * 0.03, 0.7 + i * 0.03)
      const depth = (z + 6) / 6
      shard.position.set(
        x * spread * (1 + motion.scroll * 0.5) + motion.pointerX * depth * 0.35,
        y + Math.sin(t * 0.5 + i * 1.7) * 0.18 + motion.pointerY * depth * 0.25,
        z + (1 - reveal) * -8 + motion.scroll * (i % 2 ? 4 : 1.5),
      )
      shard.rotation.set(0.3 + Math.sin(t * 0.2 + i) * 0.25, t * (0.12 + i * 0.015) + motion.pointerX * 0.6, (i - 3) * 0.16)
      shard.scale.set(0.6, 1.7, 0.6).multiplyScalar(s * reveal * shardSize)
    })

    if (portal.current) {
      const reveal = MathUtils.smootherstep(motion.intro, 0.15, 0.8)
      portal.current.scale.setScalar(Math.max(0.001, reveal) * portalScale)
      portal.current.rotation.set(motion.pointerY * 0.1, -motion.pointerX * 0.16, 0)
    }
    if (inner.current) inner.current.rotation.set(Math.sin(t * 0.17) * 0.5, t * 0.09, t * 0.05)
  })

  return (
    <group>
      <Wordmark quality={quality} />

      <group ref={shards}>
        {SHARDS.map((_, i) => (
          <mesh key={i}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={i % 3 === 0 ? '#8a8598' : '#c5c5c5'} metalness={1} roughness={0.16} flatShading envMapIntensity={1.6} />
          </mesh>
        ))}
      </group>

      <group ref={portal} position={[portalCentre.x, portalCentre.y, PORTAL_Z]}>
        <mesh>
          <torusGeometry args={[4.3, 0.09, 16, 128]} />
          <meshStandardMaterial color="#b9b9c2" metalness={1} roughness={0.2} envMapIntensity={1.6} />
        </mesh>
        <mesh ref={inner}>
          <torusGeometry args={[3.55, 0.025, 8, 128]} />
          <meshStandardMaterial color="#c5c5c5" metalness={1} roughness={0.25} />
        </mesh>
        <mesh>
          <torusGeometry args={[4.62, 0.008, 6, 128]} />
          <meshBasicMaterial color="#8b5cf6" transparent opacity={0.55} />
        </mesh>
      </group>

      <gridHelper args={[60, 60, '#2a2140', '#17131f']} position={[0, -3.4, -8]} />
    </group>
  )
}
