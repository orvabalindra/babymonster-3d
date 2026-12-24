import { useLayoutEffect, useRef, useState } from 'react'
import { setCells } from '../../app/cellStore.ts'
import { setHovered, useHovered } from '../../app/hoverStore.ts'
import { measure } from '../../app/sceneSlot.ts'
import { RELEASES, type Category, type Release } from '../../data/discography.ts'
import { formatDate } from '../../data/members.ts'
import { Artwork } from './Artwork.tsx'
import './discography.css'
import { ReleaseDetail } from './ReleaseDetail.tsx'

type Filter = 'all' | Category
type Order = 'newest' | 'oldest'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All Releases' },
  { id: 'full', label: 'Full Album' },
  { id: 'mini', label: 'Mini Album' },
  { id: 'single', label: 'Singles' },
]
const inFilter = (filter: Filter) => (r: Release) => filter === 'all' || r.category === filter

interface ArchiveProps {
  webgl: boolean
  filter: Filter
  order: Order
  onFilter: (f: Filter) => void
  onOrder: (o: Order) => void
}

function Archive({ webgl, filter, order, onFilter, onOrder }: ArchiveProps) {
  const hovered = useHovered()
  const section = useRef<HTMLElement>(null)
  const grid = useRef<HTMLUListElement>(null)
  const shown = RELEASES.filter(inFilter(filter))
  if (order === 'oldest') shown.reverse()

  // Tell the 3D scene where each album belongs.
  useLayoutEffect(() => {
    const list = grid.current
    if (!list || !section.current) return
    const update = () => {
      const boxes: Record<string, NonNullable<ReturnType<typeof measure>>> = {}
      list.querySelectorAll<HTMLElement>('[data-cell]').forEach((el) => {
        const box = measure(el)
        if (box) boxes[el.dataset.cell!] = box
      })
      setCells({ columns: getComputedStyle(list).gridTemplateColumns.split(' ').length, boxes })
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
  }, [filter, order])

  return (
    <section ref={section} className={`archive${webgl ? '' : ' archive--flat'}`} aria-labelledby="archive-title">
      <header className="archive__head">
        <p className="label">THE DIMENSION</p>
        <h1 id="archive-title" tabIndex={-1} data-section-heading>
          Sound Archive
        </h1>
      </header>

      <div className="archive__tools">
        <div className="chips" role="group" aria-label="Filter releases">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => onFilter(f.id)}>
              {f.label} <span>{RELEASES.filter(inFilter(f.id)).length}</span>
            </button>
          ))}
        </div>
        <div className="chips" role="group" aria-label="Order by release date">
          {(['newest', 'oldest'] as const).map((o) => (
            <button key={o} type="button" aria-pressed={order === o} onClick={() => onOrder(o)}>
              {o === 'newest' ? 'Newest first' : 'Oldest first'}
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status">
        {shown.length} {shown.length === 1 ? 'release' : 'releases'} shown
      </p>

      <ul ref={grid} className="shelf">
        {shown.map((r) => (
          <li key={r.id}>
            <a
              href={`#discography/${r.id}`}
              data-release={r.id}
              className={r.id === hovered ? 'is-active' : undefined}
              style={{ '--accent': r.accent } as React.CSSProperties}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(r.id)}
              onPointerLeave={() => setHovered(null)}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && setHovered(r.id)}
              onBlur={() => setHovered(null)}
            >
              <span className="shelf__art" data-cell={r.id}>
                {!webgl && <Artwork release={r} />}
              </span>
              <span className="shelf__title">{r.title}</span>
              <span className="shelf__meta">
                {r.type} · {formatDate(r.date)}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

interface Props {
  release: Release | undefined
  webgl: boolean
  reduced: boolean
}

export function Discography({ release, webgl, reduced }: Props) {
  // Kept here so Back returns to the same filtered view.
  const [filter, setFilter] = useState<Filter>('all')
  const [order, setOrder] = useState<Order>('newest')

  return release ? (
    <ReleaseDetail release={release} webgl={webgl} reduced={reduced} />
  ) : (
    <Archive webgl={webgl} filter={filter} order={order} onFilter={setFilter} onOrder={setOrder} />
  )
}
