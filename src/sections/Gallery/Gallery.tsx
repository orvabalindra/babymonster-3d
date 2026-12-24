import { useLayoutEffect, useRef, useState } from 'react'
import { setHall } from '../../app/gallerySlots.ts'
import { setHovered, useHovered } from '../../app/hoverStore.ts'
import { measure, type Slot } from '../../app/sceneSlot.ts'
import { CATEGORIES, PHOTOS, type CategoryId, type Photo } from '../../data/gallery.ts'
import './gallery.css'
import { Picture } from './Picture.tsx'
import { Viewer } from './Viewer.tsx'

type Filter = 'all' | CategoryId

/** Frames per hall: a limit on how much is drawn and held in memory at once. */
const PER_HALL = 8

const matching = (filter: Filter) => PHOTOS.filter((p) => filter === 'all' || p.category === filter)
/** Only categories that have photos get a button. */
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  ...CATEGORIES.filter((c) => matching(c.id).length > 0),
]

interface HallProps {
  webgl: boolean
  filter: Filter
  page: number
  onFilter: (f: Filter) => void
  onPage: (p: number) => void
  onOpen: () => void
  restore: React.RefObject<number | null>
}

function HallView({ webgl, filter, page, onFilter, onPage, onOpen, restore }: HallProps) {
  const hovered = useHovered()
  const section = useRef<HTMLElement>(null)
  const wall = useRef<HTMLUListElement>(null)
  const all = matching(filter)
  const pages = Math.ceil(all.length / PER_HALL)
  const shown = all.slice(page * PER_HALL, (page + 1) * PER_HALL)

  // Tell the 3D scene where each frame belongs.
  useLayoutEffect(() => {
    const list = wall.current
    if (!list || !section.current) return
    const update = () => {
      const boxes: Record<string, Slot> = {}
      list.querySelectorAll<HTMLElement>('[data-frame]').forEach((el) => {
        const box = measure(el)
        if (box) boxes[el.dataset.frame!] = box
      })
      setHall({ columns: getComputedStyle(list).gridTemplateColumns.split(' ').length, boxes })
    }
    const observer = new ResizeObserver(update)
    observer.observe(list)
    observer.observe(section.current)
    window.addEventListener('resize', update)
    update()
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
      setHovered(null)
    }
  }, [filter, page])

  // Back from the viewer: return to the same scroll position.
  useLayoutEffect(() => {
    const top = restore.current
    if (top === null) return
    const frame = requestAnimationFrame(() => {
      restore.current = null
      window.scrollTo({ top, behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [restore])

  return (
    <section ref={section} className={`hall${webgl ? '' : ' hall--flat'}`} aria-labelledby="gallery-title">
      <header className="hall__head">
        <p className="label">Memories in Another Dimension</p>
        <h1 id="gallery-title" tabIndex={-1} data-section-heading>
          Visual Archive
        </h1>
      </header>

      <div className="chips" role="group" aria-label="Filter photographs">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => onFilter(f.id)}>
            {f.label} <span>{matching(f.id).length}</span>
          </button>
        ))}
      </div>

      <ul ref={wall} className="wall">
        {shown.map((p) => (
          <li key={p.id}>
            <a
              href={`#gallery/${p.id}`}
              data-photo={p.id}
              className={p.id === hovered ? 'is-active' : undefined}
              onClick={onOpen}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(p.id)}
              onPointerLeave={() => setHovered(null)}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && setHovered(p.id)}
              onBlur={() => setHovered(null)}
            >
              <span className="wall__frame" data-frame={p.id}>
                {!webgl && <Picture photo={p} lazy />}
              </span>
              <span className="wall__title">{p.title}</span>
            </a>
          </li>
        ))}
      </ul>

      {pages > 1 && (
        <nav className="halls" aria-label="Gallery halls">
          <button type="button" onClick={() => onPage(page - 1)} disabled={page === 0}>
            <span aria-hidden="true">‹</span> Previous hall
          </button>
          <span role="status">
            Hall {page + 1} of {pages}
          </span>
          <button type="button" onClick={() => onPage(page + 1)} disabled={page === pages - 1}>
            Next hall <span aria-hidden="true">›</span>
          </button>
        </nav>
      )}
    </section>
  )
}

interface Props {
  photo: Photo | undefined
  webgl: boolean
  reduced: boolean
}

export function Gallery({ photo, webgl, reduced }: Props) {
  // Kept here so closing the viewer returns to the same hall and filter.
  const [filter, setFilter] = useState<Filter>('all')
  const [page, setPage] = useState(0)
  const scroll = useRef<number | null>(null)

  // A direct link, or arrow keys, may land outside the current filter or hall.
  let list = matching(filter)
  if (photo) {
    const inFilter = list.some((p) => p.id === photo.id)
    if (!inFilter) {
      list = matching('all')
      setFilter('all')
    }
    const home = Math.floor(list.findIndex((p) => p.id === photo.id) / PER_HALL)
    if (home !== page) {
      setPage(home)
    }
  }
  const order = list.map((p) => p.id)
  const key = order.join()
  useLayoutEffect(() => setHall({ order: key.split(',') }), [key])

  return photo ? (
    <Viewer photo={photo} order={order} webgl={webgl} reduced={reduced} />
  ) : (
    <HallView
      webgl={webgl}
      filter={filter}
      page={page}
      restore={scroll}
      onOpen={() => (scroll.current = window.scrollY)}
      onPage={setPage}
      onFilter={(f) => {
        setFilter(f)
        setPage(0)
      }}
    />
  )
}
