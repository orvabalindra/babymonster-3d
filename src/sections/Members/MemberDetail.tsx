import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { useEffect, useRef } from 'react'
import { useSceneSlot } from '../../app/sceneSlot.ts'
import { formatDate, GROUP_DEBUT, MEMBERS, type Member } from '../../data/members.ts'
import { Portrait } from './Portrait.tsx'

gsap.registerPlugin(useGSAP)

interface Props {
  member: Member
  webgl: boolean
  reduced: boolean
}

export function MemberDetail({ member, webgl, reduced }: Props) {
  const slot = useSceneSlot('members-detail')
  const info = useRef<HTMLDivElement>(null)
  const index = MEMBERS.indexOf(member)
  const neighbour = (step: number) => MEMBERS[(index + step + MEMBERS.length) % MEMBERS.length]

  useGSAP(
    () => {
      if (reduced) return
      gsap.from('[data-rise]', { y: 26, opacity: 0, duration: 0.8, delay: 0.7, stagger: 0.09, ease: 'power3.out' })
    },
    { scope: info, dependencies: [member.id, reduced], revertOnUpdate: true },
  )

  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') window.location.hash = 'members'
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [])

  return (
    <article className="detail" aria-labelledby="member-name" style={{ '--accent': member.accent } as React.CSSProperties}>
      <div ref={slot} className="detail__stage">
        {!webgl && <Portrait key={member.id} member={member} />}
      </div>

      <div ref={info} className="detail__info">
        <a className="detail__back" href="#members">
          <span aria-hidden="true">←</span> Back to all seven
        </a>
        <p className="label" data-rise>
          {String(index + 1).padStart(2, '0')} / 07 · BABYMONSTER
        </p>
        <h1 id="member-name" tabIndex={-1} data-section-heading data-rise>
          {member.stageName}
        </h1>
        <dl className="facts" data-rise>
          {member.fullName && (
            <div>
              <dt>Full name</dt>
              <dd>{member.fullName}</dd>
            </div>
          )}
          <div>
            <dt>Date of birth</dt>
            <dd>{formatDate(member.birthDate)}</dd>
          </div>
          <div>
            <dt>Group debut</dt>
            <dd>{formatDate(GROUP_DEBUT)}</dd>
          </div>
        </dl>
        {member.description && <p data-rise>{member.description}</p>}
        {member.statusNote && (
          <p className="detail__note" data-rise>
            {member.statusNote.text}{' '}
            <a href={member.statusNote.sourceUrl} target="_blank" rel="noreferrer">
              {member.statusNote.sourceLabel}
            </a>
          </p>
        )}
        <p className="detail__source" data-rise>
          Profile source:{' '}
          <a href={member.source} target="_blank" rel="noreferrer">
            YG Entertainment official profile
          </a>
        </p>

        <nav className="switcher" aria-label="Choose another member" data-rise>
          <div className="switcher__step">
            <a href={`#members/${neighbour(-1).id}`}>
              <span aria-hidden="true">‹</span> {neighbour(-1).stageName}
              <span className="sr-only"> (previous)</span>
            </a>
            <a href={`#members/${neighbour(1).id}`}>
              {neighbour(1).stageName} <span aria-hidden="true">›</span>
              <span className="sr-only"> (next)</span>
            </a>
          </div>
          <ul>
            {MEMBERS.map((m) => (
              <li key={m.id}>
                <a href={`#members/${m.id}`} aria-current={m.id === member.id ? 'true' : undefined}>
                  {m.stageName}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </article>
  )
}
