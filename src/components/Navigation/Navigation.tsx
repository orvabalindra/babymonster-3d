import { SECTIONS, type SectionId } from '../../app/sections.ts'

export function Navigation({ current }: { current: SectionId }) {
  // A link to the address already shown does nothing by itself.
  const toTop = (id: SectionId) => () => {
    if (id === current && (id === 'home' || window.location.hash === `#${id}`)) window.scrollTo({ top: 0 })
  }

  return (
    <header className="topbar">
      <a className="brand" href="#home" onClick={toTop('home')}>
        The Dimension
      </a>
      <nav aria-label="Sections">
        <ul className="nav">
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a className="nav__link" href={`#${s.id}`} aria-current={s.id === current ? 'page' : undefined} onClick={toTop(s.id)}>
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
