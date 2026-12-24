import { Canvas, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { gsap } from 'gsap'
import { useEffect, useState } from 'react'
import { motion } from '../app/motionStore.ts'
import { getSection, type SectionId } from '../app/sections.ts'
import type { Quality } from '../app/useQuality.ts'
import { DiscographyScene } from '../sections/Discography/DiscographyScene.tsx'
import { GalleryScene } from '../sections/Gallery/GalleryScene.tsx'
import { HomeScene } from '../sections/Home/HomeScene.tsx'
import { MembersScene } from '../sections/Members/MembersScene.tsx'
import { Atmosphere } from './Atmosphere.tsx'
import { CAMERA_DISTANCE, CAMERA_FOV, FOCUS_SECONDS } from './camera.ts'
import { CameraRig } from './CameraRig.tsx'
import { Lighting } from './Lighting.tsx'
import { Particles } from './Particles.tsx'

interface Props {
  section: SectionId
  memberId: string | null
  releaseId: string | null
  photoId: string | null
  quality: Quality
  reduced: boolean
  onReady: () => void
  onLost: () => void
}

/** Reports the first rendered frame, and a lost graphics context. */
function Lifecycle({ onReady, onLost }: Pick<Props, 'onReady' | 'onLost'>) {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    const canvas = gl.domElement
    const lost = (e: Event) => {
      e.preventDefault()
      onLost()
    }
    canvas.addEventListener('webglcontextlost', lost)
    const frame = requestAnimationFrame(onReady)
    return () => {
      canvas.removeEventListener('webglcontextlost', lost)
      cancelAnimationFrame(frame)
    }
  }, [gl, onReady, onLost])
  return null
}

/** Camera state shared by the sections that have scrolling pages and detail views. */
function PageCamera({ section, detail, reduced }: { section: SectionId; detail: boolean; reduced: boolean }) {
  const invalidate = useThree((s) => s.invalidate)
  const scrolls = section !== 'home'

  useEffect(() => {
    if (!scrolls) return
    // The 3D content scrolls with the page.
    motion.followPage = true
    const redraw = () => invalidate()
    window.addEventListener('scroll', redraw, { passive: true })
    return () => {
      window.removeEventListener('scroll', redraw)
      motion.followPage = false
    }
  }, [scrolls, invalidate])

  // Pulls the camera back out whenever no detail view is open.
  useEffect(() => {
    if (detail) return
    gsap.to(motion.focus, { mix: 0, duration: reduced ? 0 : FOCUS_SECONDS, ease: 'power3.inOut', overwrite: true, onUpdate: () => invalidate() })
    invalidate()
  }, [detail, reduced, invalidate])

  return null
}

/** The single shared canvas. Only the current scene (and the one being left) is mounted. */
export default function Stage({ section, memberId, releaseId, photoId, quality, reduced, onReady, onLost }: Props) {
  const [settled, setSettled] = useState(section)
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, quality.maxDpr))
  const mounted = reduced ? [section] : [...new Set([settled, section])]
  const step = (delta: number) =>
    setDpr((value) => Math.max(0.85, Math.min(value + delta, window.devicePixelRatio, quality.maxDpr)))

  return (
    <Canvas
      // Pointer events come from the page, so portraits stay clickable beneath the HTML layer.
      eventSource={document.getElementById('root')!}
      eventPrefix="client"
      dpr={dpr}
      frameloop={reduced ? 'demand' : 'always'}
      camera={{ fov: CAMERA_FOV, position: [0, 0, CAMERA_DISTANCE], near: 0.1, far: 80 }}
      gl={{ antialias: quality.antialias, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={['#050505']} />
      <fog attach="fog" args={['#050505', 12, 34]} />
      {!reduced && <PerformanceMonitor onDecline={() => step(-0.25)} onIncline={() => step(0.25)} flipflops={3} />}
      <Lifecycle onReady={onReady} onLost={onLost} />
      <CameraRig targetZ={getSection(section).z} reduced={reduced} onArrive={() => setSettled(section)} />
      <PageCamera section={section} detail={Boolean(memberId || releaseId || photoId)} reduced={reduced} />
      <Lighting />
      <Atmosphere />
      <Particles count={quality.particles} />
      {mounted.map((id) => (
        <group key={id} position={[0, 0, getSection(id).z]}>
          {id === 'home' ? (
            <HomeScene quality={quality} />
          ) : id === 'members' ? (
            <MembersScene quality={quality} selected={section === 'members' ? memberId : null} reduced={reduced} />
          ) : id === 'discography' ? (
            <DiscographyScene quality={quality} selected={section === 'discography' ? releaseId : null} reduced={reduced} />
          ) : (
            <GalleryScene quality={quality} selected={section === 'gallery' ? photoId : null} reduced={reduced} />
          )}
        </group>
      ))}
    </Canvas>
  )
}
