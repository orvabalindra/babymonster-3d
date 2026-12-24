import { useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, type PlaneGeometry, type Texture } from 'three'
import { unitsPerPixel } from '../../three/fit.ts'

/** The room itself: a perspective floor and two tall light columns. */
export function Museum({ plane, glow }: { plane: PlaneGeometry; glow: Texture }) {
  const size = useThree((s) => s.size)
  const unit = unitsPerPixel(size.height)
  const halfW = (size.width * unit) / 2
  const floorY = -(size.height * unit) / 2 - 0.2

  const floor = useMemo(() => {
    const points: number[] = []
    for (let x = -14; x <= 14; x += 2) points.push(x, 0, 2, x, 0, -16)
    for (let z = -16; z <= 2; z += 2) points.push(-14, 0, z, 14, 0, z)
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
    return geometry
  }, [])
  useEffect(() => () => floor.dispose(), [floor])

  return (
    <group>
      <lineSegments geometry={floor} position={[0, floorY, 0]}>
        <lineBasicMaterial color="#8d87a8" transparent opacity={0.16} />
      </lineSegments>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * halfW * 1.1, 0, -2.5]}>
          <mesh geometry={plane} scale={[2.4, 13, 1]}>
            <meshBasicMaterial map={glow} color={side < 0 ? '#8b5cf6' : '#a71930'} transparent opacity={0.5} depthWrite={false} blending={AdditiveBlending} />
          </mesh>
          <mesh geometry={plane} scale={[0.025, 8, 1]}>
            <meshBasicMaterial color={side < 0 ? '#b9a6ff' : '#ff7a90'} transparent opacity={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
