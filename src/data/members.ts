/**
 * Member data. Only confirmed facts belong here; leave a field out if unsure.
 *
 * Checked on 22 December 2026. The official YG profile lists stage names, dates of
 * birth and the group's debut date. It gives no full names, positions or
 * biographies, so none are recorded.
 */
export const OFFICIAL_PROFILE = 'https://www.ygfamily.com/en/artists/babymonster/profile'
/** "DEBUT" on the official profile. */
export const GROUP_DEBUT = '2024-04-01'

export const DEFAULT_FOCUS: [number, number] = [0.5, 0.2]

export interface Member {
  id: string
  stageName: string
  /** Only when officially confirmed. */
  fullName?: string
  /** YYYY-MM-DD */
  birthDate: string
  /** Only when supported by a reliable source. */
  description?: string
  /** Path under public/. A missing file shows a placeholder. */
  image: string
  /**
   * Which part of the photo stays visible when it is trimmed to 3:4, as [x, y] from 0 to 1.
   * x: 0 keeps the left side, 1 the right. y: 0 keeps the top, 1 the bottom.
   * Example for one member: focus: [0.4, 0.2]
   */
  focus?: [number, number]
  accent: string
  source: string
  /** A dated, sourced announcement. Do not add one without both. */
  statusNote?: { text: string; sourceLabel: string; sourceUrl: string }
}

const member = (id: string, stageName: string, birthDate: string, accent: string, extra: Partial<Member> = {}): Member => ({
  id,
  stageName,
  birthDate,
  accent,
  image: `images/members/${id}.webp`,
  source: OFFICIAL_PROFILE,
  ...extra,
})

export const MEMBERS: readonly Member[] = [
  member('ruka', 'RUKA', '2002-03-20', '#8b5cf6'),
  member('pharita', 'PHARITA', '2005-08-26', '#647bff'),
  member('asa', 'ASA', '2006-04-17', '#c22a45'),
  member('ahyeon', 'AHYEON', '2007-04-11', '#b9b4d0'),
  member('rami', 'RAMI', '2007-10-17', '#b05ad6', {
    statusNote: {
      text: 'On 9 May 2025, YG Entertainment announced that RAMI would pause activities to focus on her health.',
      sourceLabel: 'Soompi report of the YG statement',
      sourceUrl: 'https://www.soompi.com/article/1743297wpp/babymonsters-rami-to-take-temporary-hiatus-from-activities-due-to-health-concerns',
    },
  }),
  member('rora', 'RORA', '2008-08-14', '#e0607a'),
  member('chiquita', 'CHIQUITA', '2009-02-17', '#8fa0ff'),
]

export const findMember = (id: string | null) => MEMBERS.find((m) => m.id === id)

const MONTHS = 'January February March April May June July August September October November December'.split(' ')

/** Formats without Date objects, so no time zone can shift the day. */
export function formatDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]} ${y}`
}
