import { useState } from 'react'
import { DEFAULT_FOCUS, type Member } from '../../data/members.ts'

/** HTML portrait, used only when 3D is unavailable. */
export function Portrait({ member }: { member: Member }) {
  const [missing, setMissing] = useState(false)
  const [x, y] = member.focus ?? DEFAULT_FOCUS
  return (
    <span className="portrait" style={{ '--accent': member.accent } as React.CSSProperties}>
      {missing ? (
        <span className="portrait__empty">Portrait coming soon</span>
      ) : (
        <img src={`${import.meta.env.BASE_URL}${member.image}`} alt={`Portrait of ${member.stageName}`} style={{ objectPosition: `${x * 100}% ${y * 100}%` }} onError={() => setMissing(true)} />
      )}
    </span>
  )
}
