import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { AdditiveBlending, MathUtils, type Group, type Texture } from 'three'

/** Set dressing around the chosen portrait: halo rings, accent haze and light. */
export function DetailRoom({ accent, glow, reduced }: { accent: string; glow: Texture; reduced: boolean }) {
  const root = useRef<Group>(null)
  const rings = useRef<Group>(null)

  useFrame(({ clock }, delta) => {
    if (!root.current || !rings.current) return
    const size = reduced ? 1 : MathUtils.damp(root.current.scale.x, 1, 2.2, Math.min(delta, 0.05))
    root.current.scale.setScalar(size)
    const t = reduced ? 0 : clock.elapsedTime
    // Ellipses that turn in the picture plane stay behind the portrait, never across the face.
    rings.current.children.forEach((ring, i) => (ring.rotation.z = t * (0.08 + i * 0.05) * (i % 2 ? -1 : 1) + i * 1.3))
  })

  return (
    <group ref={root} scale={reduced ? 1 : 0.4}>
      <mesh position={[0, 0.1, -1.2]} scale={[4.6, 5.2, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={glow} color={accent} transparent opacity={0.42} depthWrite={false} blending={AdditiveBlending} />
      </mesh>
      <group ref={rings} position={[0, 0, -0.9]}>
        {[1.45, 1.66].map((r) => (
          <mesh key={r} scale={[1, 0.8, 1]}>
            <torusGeometry args={[r, 0.012, 8, 96]} />
            <meshStandardMaterial color="#c5c5c5" emissive={accent} emissiveIntensity={0.35} metalness={1} roughness={0.25} />
          </mesh>
        ))}
      </group>
      <pointLight position={[1.4, 1, 0.8]} color={accent} intensity={6} distance={6} />
    </group>
  )
}
