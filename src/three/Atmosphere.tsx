import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, type Group, type MeshBasicMaterial } from 'three'
import { motion } from '../app/motionStore.ts'
import { createGlowTexture } from './textures.ts'

const HAZE = [
  { color: '#8b5cf6', position: [-7, 2, -9], scale: 15, opacity: 0.22 },
  { color: '#a71930', position: [7.5, -2, -9], scale: 15, opacity: 0.3 },
  { color: '#647bff', position: [1, 5, -12], scale: 12, opacity: 0.12 },
] as const

/** Coloured haze that travels with the camera. */
export function Atmosphere() {
  const group = useRef<Group>(null)
  const glow = useMemo(() => createGlowTexture(), [])
  useEffect(() => () => glow.dispose(), [glow])

  useFrame(({ camera }) => {
    if (!group.current) return
    group.current.position.z = camera.position.z - 10
    group.current.position.x = -motion.pointerX * 0.6
    group.current.children.forEach((child, i) => {
      const material = (child as unknown as { material: MeshBasicMaterial }).material
      material.opacity = HAZE[i].opacity * Math.min(1, motion.intro * 1.6)
    })
  })

  return (
    <group ref={group}>
      {HAZE.map((h) => (
        <mesh key={h.color} position={[...h.position]} scale={h.scale}>
          <planeGeometry />
          <meshBasicMaterial map={glow} color={h.color} transparent opacity={0} depthWrite={false} fog={false} blending={AdditiveBlending} />
        </mesh>
      ))}
    </group>
  )
}
