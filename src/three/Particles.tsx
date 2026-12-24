import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, type Points, type ShaderMaterial } from 'three'
import { motion } from '../app/motionStore.ts'

/** Small seeded generator: the same field every visit, and pure during render. */
function createField(count: number) {
  let seed = 7
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const positions = new Float32Array(count * 3)
  const seeds = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    positions.set([(random() - 0.5) * 30, (random() - 0.5) * 16, (random() - 0.5) * 30], i * 3)
    seeds[i] = random()
  }
  return { positions, seeds }
}

const vertexShader = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uCameraZ;
  varying float vSeed;
  varying float vFade;
  void main() {
    vSeed = aSeed;
    vec3 p = position;
    p.x += sin(uTime * 0.12 + aSeed * 40.0) * 0.6;
    p.y = mod(p.y + uTime * (0.08 + aSeed * 0.12) + 8.0, 16.0) - 8.0;
    // Wrap depth around the camera so travelling between sections streams past.
    p.z = mod(p.z - uCameraZ + 15.0, 30.0) - 15.0 + uCameraZ - 8.0;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.0 + aSeed * aSeed * 3.5) * uPixelRatio * (12.0 / -mv.z);
    vFade = smoothstep(0.5, 4.0, -mv.z) * (1.0 - smoothstep(18.0, 30.0, -mv.z));
  }
`

const fragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying float vSeed;
  varying float vFade;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    vec3 silver = vec3(0.78);
    vec3 tint = vSeed > 0.85 ? vec3(0.55, 0.36, 0.96) : (vSeed < 0.08 ? vec3(0.8, 0.14, 0.25) : silver);
    gl_FragColor = vec4(tint, a * vFade * uOpacity);
    #include <colorspace_fragment>
  }
`

export function Particles({ count }: { count: number }) {
  const field = useMemo(() => createField(count), [count])
  const points = useRef<Points>(null)
  const material = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uPixelRatio: { value: 1 }, uOpacity: { value: 0 }, uCameraZ: { value: 10 } }),
    [],
  )

  useFrame((state, delta) => {
    const u = material.current?.uniforms
    if (!u) return
    if (state.frameloop === 'always') u.uTime.value += Math.min(delta, 0.05)
    u.uPixelRatio.value = state.gl.getPixelRatio()
    u.uCameraZ.value = state.camera.position.z
    u.uOpacity.value = Math.min(1, motion.intro * 4) * 0.8
    if (points.current) points.current.position.x = -motion.pointerX * 0.35
  })

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[field.positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[field.seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  )
}
