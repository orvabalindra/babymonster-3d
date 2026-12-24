import { useEffect } from 'react'
import { motion } from '../app/motionStore.ts'

/** Writes mouse or touch position into the motion store. */
export function useMouseParallax(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const move = (e: PointerEvent) => {
      motion.pointerX = (e.clientX / window.innerWidth) * 2 - 1
      motion.pointerY = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    // A lifted finger has no position, so the view settles back to centre.
    const release = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') motion.pointerX = motion.pointerY = 0
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
      motion.pointerX = 0
      motion.pointerY = 0
    }
  }, [enabled])
}
