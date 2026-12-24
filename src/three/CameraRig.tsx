import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { MathUtils, Vector3 } from 'three'
import { motion } from '../app/motionStore.ts'
import { CAMERA_DISTANCE, TRAVEL_SECONDS } from './camera.ts'
import { unitsPerPixel } from './fit.ts'

gsap.registerPlugin(useGSAP)

interface Props {
  targetZ: number
  reduced: boolean
  onArrive: () => void
}

export function CameraRig({ targetZ, reduced, onArrive }: Props) {
  const invalidate = useThree((s) => s.invalidate)
  const smooth = useRef({ x: 0, y: 0, scroll: 0 })
  const target = useRef(new Vector3())

  useGSAP(
    () => {
      if (reduced || motion.intro < 1) {
        gsap.killTweensOf(motion.travel)
        motion.travel.z = targetZ
        onArrive()
        invalidate()
        return
      }
      gsap.to(motion.travel, { z: targetZ, duration: TRAVEL_SECONDS, ease: 'power3.inOut', overwrite: true, onComplete: onArrive })
    },
    { dependencies: [targetZ, reduced] },
  )

  useFrame(({ camera, size }, delta) => {
    const s = smooth.current
    const ease = (from: number, to: number) => (reduced ? to : MathUtils.damp(from, to, 3, Math.min(delta, 0.05)))
    s.x = ease(s.x, reduced ? 0 : motion.pointerX)
    s.y = ease(s.y, reduced ? 0 : motion.pointerY)
    s.scroll = ease(s.scroll, reduced ? 0 : motion.scroll)

    const approach = Math.pow(1 - motion.intro, 2) * 9
    // Sideways parallax shrinks on narrow screens, where it would push content out of view.
    const reach = Math.min(1, size.width / size.height / 1.6)
    const { x, y, z, mix } = motion.focus
    const still = 1 - mix
    // Distance to the content, used to turn page scroll into world units.
    const distance = MathUtils.lerp(CAMERA_DISTANCE, z, mix)
    const scrolled = motion.followPage ? window.scrollY * unitsPerPixel(size.height, distance) : 0
    const px = MathUtils.lerp(s.x * 0.7 * reach + Math.sin(s.scroll * Math.PI) * 1.6, x + s.x * 0.12 * reach, mix)
    const py = MathUtils.lerp(s.y * 0.4 * reach + s.scroll * 0.9, y + s.y * 0.08 * reach, mix) - scrolled
    const pz = MathUtils.lerp(CAMERA_DISTANCE + approach - s.scroll * 3, z, mix)
    camera.position.set(px, py, motion.travel.z + pz)
    target.current.set(
      MathUtils.lerp(s.x * 0.12 * reach, x, mix),
      MathUtils.lerp(s.scroll * 0.5, y, mix) - scrolled,
      motion.travel.z - s.scroll * 2 * still,
    )
    camera.lookAt(target.current)
  })

  return null
}
