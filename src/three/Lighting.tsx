import { useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { useRef } from 'react'
import { MathUtils, type Group } from 'three'
import { motion } from '../app/motionStore.ts'

export function Lighting() {
  const rig = useRef<Group>(null)

  useFrame(({ scene, camera }) => {
    // The room starts dark and the studio lights come up during the intro.
    scene.environmentIntensity = MathUtils.smoothstep(motion.intro, 0.2, 0.85)
    if (rig.current) {
      rig.current.position.z = camera.position.z - 10
      rig.current.position.x = motion.pointerX * 1.5
    }
  })

  return (
    <>
      {/* Generated on the GPU once: no HDR download, no per-frame cost. */}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#0a0a0d']} />
        <Lightformer form="rect" intensity={3.2} color="#f5f5f5" position={[0, 4, 4]} scale={[10, 1.2, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#c5c5c5" position={[0, 0.2, 6]} scale={[12, 0.25, 1]} />
        {/* Behind the camera: what flat, front-facing metal actually reflects. */}
        <Lightformer form="rect" intensity={2.2} color="#f5f5f5" position={[-1.6, 1.4, 7]} scale={[1.4, 0.5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.8} color="#8b5cf6" position={[-4, 0.4, 6]} scale={[2, 2.5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.8} color="#a71930" position={[4, 0.4, 6]} scale={[2, 2.5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={4} color="#8b5cf6" position={[-6, 1, 2]} scale={[2, 8, 1]} />
        <Lightformer form="rect" intensity={4} color="#a71930" position={[6, -1, 2]} scale={[2, 8, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#647bff" position={[0, -5, 1]} scale={[9, 1, 1]} />
        <Lightformer form="ring" intensity={2} color="#f5f5f5" position={[3, 3, -5]} scale={2} />
      </Environment>

      <ambientLight intensity={0.15} />
      <group ref={rig}>
        <directionalLight position={[2, 4, 6]} intensity={0.7} />
        <pointLight position={[-6, 2, 2]} color="#8b5cf6" intensity={60} distance={18} />
        <pointLight position={[6, -1, 2]} color="#a71930" intensity={60} distance={18} />
      </group>
    </>
  )
}
