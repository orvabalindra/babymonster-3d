import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { motion } from '../app/motionStore.ts'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/** Feeds the camera from page scroll and reveals [data-reveal] elements. */
export function useScrollAnimation<T extends HTMLElement>(reduced: boolean) {
  const ref = useRef<T>(null)

  useGSAP(
    () => {
      motion.scroll = 0
      if (reduced || !ref.current) return

      ScrollTrigger.create({
        trigger: ref.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          motion.scroll = self.progress
        },
      })

      gsap.utils.toArray<HTMLElement>('[data-reveal]', ref.current).forEach((el) => {
        gsap.from(el, {
          y: 48,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
        })
      })

      return () => {
        motion.scroll = 0
      }
    },
    { scope: ref, dependencies: [reduced], revertOnUpdate: true },
  )

  return ref
}
