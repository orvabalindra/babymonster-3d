import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { AdditiveBlending, type Group, type Texture } from 'three'

/** Set dressing for the chosen release: haze, tilted chrome orbits and two coloured lights. */
export function ArchiveRoom({ accent, glow, reduced }: { accent: string; glow: Texture; reduced: boolean }) {
  const rings = useRef<Group>(null)

  useFrame(({ clock }) => {
    const t = reduced ? 0 : clock.elapsedTime
    rings.current?.children.forEach((ring, i) => (ring.rotation.z = t * (0.05 + i * 0.035) * (i % 2 ? -1 : 1) + i))
  })

  return (
    <group>
      <mesh position={[0.1, 0, -1.6]} scale={[4.2, 4.2, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={glow} color={accent} transparent opacity={0.5} depthWrite={false} blending={AdditiveBlending} />
      </mesh>
      <group ref={rings} position={[0.12, 0, -0.8]}>
        {[0.86, 1.02, 1.2].map((r, i) => (
          <mesh key={r} scale={[1, 0.82 - i * 0.04, 1]}>
            <torusGeometry args={[r, 0.004, 8, 128]} />
            <meshStandardMaterial color="#c5c5c5" emissive={accent} emissiveIntensity={0.4} metalness={1} roughness={0.25} />
          </mesh>
        ))}
      </group>
      <pointLight position={[1.2, 0.8, 0.9]} color={accent} intensity={2.5} distance={8} />
      <pointLight position={[-1.2, -0.6, 0.7]} color="#a71930" intensity={1.6} distance={7} />
    </group>
  )
}
