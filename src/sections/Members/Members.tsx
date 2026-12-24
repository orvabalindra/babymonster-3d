import { setHovered, useHovered } from '../../app/hoverStore.ts'
import { useSceneSlot } from '../../app/sceneSlot.ts'
import { MEMBERS, type Member } from '../../data/members.ts'
import { MemberDetail } from './MemberDetail.tsx'
import './members.css'
import { Portrait } from './Portrait.tsx'

interface Props {
  member: Member | undefined
  webgl: boolean
  reduced: boolean
}

function Selection({ webgl }: { webgl: boolean }) {
  const slot = useSceneSlot('members')
  const hovered = useHovered()

  return (
    <section className={`members${webgl ? '' : ' members--flat'}`} aria-labelledby="members-title">
      <header className="members__head">
        <p className="label">BABYMONSTER</p>
        <h1 id="members-title" tabIndex={-1} data-section-heading>
          Meet the Seven
        </h1>
        <p>Choose a portrait to enter a profile.</p>
      </header>

      <div ref={slot} className="members__stage" />

      <ul className="roster" aria-label="Members">
        {MEMBERS.map((m, i) => (
          <li key={m.id}>
            <a
              href={`#members/${m.id}`}
              data-member={m.id}
              className={m.id === hovered ? 'is-active' : undefined}
              style={{ '--accent': m.accent } as React.CSSProperties}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(m.id)}
              onPointerLeave={() => setHovered(null)}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && setHovered(m.id)}
              onBlur={() => setHovered(null)}
            >
              {!webgl && <Portrait member={m} />}
              <span className="roster__number" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              {m.stageName}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Members({ member, webgl, reduced }: Props) {
  return member ? <MemberDetail member={member} webgl={webgl} reduced={reduced} /> : <Selection webgl={webgl} />
}
