import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { motion } from '../../app/motionStore.ts'

gsap.registerPlugin(useGSAP)

export type IntroPhase = 'playing' | 'gate' | 'done'

interface Props {
  phase: IntroPhase
  ready: boolean
  onRevealed: () => void
  onEnter: () => void
}

export function Intro({ phase, ready, onRevealed, onEnter }: Props) {
  const enter = useRef<HTMLButtonElement>(null)

  useGSAP(
    () => {
      if (!ready || phase !== 'playing') return
      gsap.to(motion, { intro: 1, duration: 4.2, ease: 'power1.inOut', overwrite: 'auto', onComplete: onRevealed })
    },
    { dependencies: [ready] },
  )

  useEffect(() => {
    if (phase === 'gate') enter.current?.focus()
  }, [phase])

  useEffect(() => {
    const escape = (e: KeyboardEvent) => e.key === 'Escape' && onEnter()
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [onEnter])

  return (
    <div className="intro" role="region" aria-label="Introduction">
      {phase === 'gate' && (
        <button ref={enter} type="button" className="button button--enter" onClick={onEnter}>
          Enter the Dimension
        </button>
      )}
      <button type="button" className="intro__skip" onClick={onEnter}>
        Skip intro
      </button>
    </div>
  )
}
