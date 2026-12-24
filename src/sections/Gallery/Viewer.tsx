import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { useEffect, useRef } from 'react'
import { useSceneSlot } from '../../app/sceneSlot.ts'
import { categoryOf, type Photo } from '../../data/gallery.ts'
import { Picture } from './Picture.tsx'

gsap.registerPlugin(useGSAP)

interface Props {
  photo: Photo
  /** Photo ids in the current filter, for Previous and Next. */
  order: string[]
  webgl: boolean
  reduced: boolean
}

export function Viewer({ photo, order, webgl, reduced }: Props) {
  const slot = useSceneSlot('gallery-detail')
  const info = useRef<HTMLDivElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const at = order.indexOf(photo.id)
  const step = (by: number) => order[(at + by + order.length) % order.length]
  const previous = step(-1)
  const next = step(1)

  useGSAP(
    () => {
      if (reduced) return
      gsap.from('[data-rise]', { y: 20, opacity: 0, duration: 0.7, delay: 0.4, stagger: 0.07, ease: 'power3.out' })
    },
    { scope: info, dependencies: [photo.id, reduced], revertOnUpdate: true },
  )

  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'Escape') window.location.hash = 'gallery'
      // Replace, so browsing does not fill the Back history.
      if (e.key === 'ArrowLeft') window.location.replace(`#gallery/${previous}`)
      if (e.key === 'ArrowRight') window.location.replace(`#gallery/${next}`)
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [previous, next])

  const link = (id: string) => ({
    href: `#gallery/${id}`,
    onClick: (e: React.MouseEvent) => {
      e.preventDefault()
      window.location.replace(`#gallery/${id}`)
    },
  })

  return (
    <article className="viewer" aria-labelledby="photo-title" style={{ '--accent': categoryOf(photo).accent } as React.CSSProperties}>
      <div
        ref={slot}
        className="viewer__stage"
        onPointerDown={(e) => (swipe.current = { x: e.clientX, y: e.clientY })}
        onPointerCancel={() => (swipe.current = null)}
        onPointerUp={(e) => {
          const from = swipe.current
          swipe.current = null
          if (!from) return
          const dx = e.clientX - from.x
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - from.y) * 1.4) window.location.replace(`#gallery/${dx < 0 ? next : previous}`)
        }}
      >
        {!webgl && <Picture key={photo.id} photo={photo} />}
      </div>

      <div ref={info} className="viewer__info">
        <div className="viewer__controls">
          <a {...link(previous)}>
            <span aria-hidden="true">‹</span> Previous
          </a>
          <span role="status">
            {at + 1} / {order.length}
          </span>
          <a {...link(next)}>
            Next <span aria-hidden="true">›</span>
          </a>
        </div>
        <p className="label" data-rise>
          {categoryOf(photo).label}
        </p>
        <h1 id="photo-title" tabIndex={-1} data-section-heading data-rise>
          {photo.title}
        </h1>
        {photo.description && <p data-rise>{photo.description}</p>}
        {photo.credit && (
          <p className="viewer__credit" data-rise>
            {photo.credit.url ? (
              <a href={photo.credit.url} target="_blank" rel="noreferrer">
                {photo.credit.text}
              </a>
            ) : (
              photo.credit.text
            )}
          </p>
        )}
        <a className="viewer__close" href="#gallery">
          <span aria-hidden="true">×</span> Close
        </a>
      </div>
    </article>
  )
}
