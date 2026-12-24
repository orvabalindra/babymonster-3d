/**
 * Release data, checked 22 December 2026 against the official YG Entertainment pages:
 * https://www.ygfamily.com/en/artists/babymonster/discography (and each release page).
 *
 * - `titleTrack` is set only where the release page names a title track.
 * - `videoId` is the video embedded on that release page. DESERVE's page embeds none.
 * - The pages link no Spotify, Apple Music or other streaming releases, so none are listed.
 */
export const OFFICIAL_DISCOGRAPHY = 'https://www.ygfamily.com/en/artists/babymonster/discography'
export const OFFICIAL_YOUTUBE = 'https://www.youtube.com/@BABYMONSTER'

export type Category = 'full' | 'mini' | 'single'

export interface Track {
  title: string
  titleTrack?: boolean
}

export interface Release {
  /** Also the artwork file name. */
  id: string
  title: string
  /** YYYY-MM-DD, as printed on the release page. */
  date: string
  type: string
  category: Category
  tracks: Track[]
  pageId: number
  videoId?: string
  accent: string
}

const t = (...titles: string[]): Track[] => titles.map((title) => ({ title }))
const lead = (title: string): Track => ({ title, titleTrack: true })

/** Newest first. */
export const RELEASES: readonly Release[] = [
  { id: 'deserve', title: 'DESERVE', date: '2026-10-23', type: 'Digital Single', category: 'single', tracks: t('DESERVE'), pageId: 1672, accent: '#8fa0ff' },
  { id: 'sugar-honey-ice-tea', title: 'SUGAR HONEY ICE TEA', date: '2026-06-08', type: 'Digital Single', category: 'single', tracks: t('SUGAR HONEY ICE TEA'), pageId: 1664, videoId: 'naoGk-Zjc1s', accent: '#e08a5c' },
  { id: 'choom', title: '춤 (CHOOM)', date: '2026-05-04', type: '3rd Mini Album', category: 'mini', tracks: [...t('MOON'), lead('CHOOM'), ...t('I LIKE IT', 'LOCKED IN')], pageId: 1656, videoId: 'x3eqqoZPV_E', accent: '#b05ad6' },
  { id: 'we-go-up', title: 'WE GO UP', date: '2025-10-10', type: '2nd Mini Album', category: 'mini', tracks: [lead('WE GO UP'), ...t('PSYCHO', 'SUPA DUPA LUV', 'WILD')], pageId: 1644, videoId: 'wlHwjkYpSr0', accent: '#647bff' },
  { id: 'hot-sauce', title: 'HOT SAUCE', date: '2025-07-01', type: 'Digital Single', category: 'single', tracks: t('HOT SAUCE'), pageId: 1628, videoId: 'xn8mQqz2xmM', accent: '#d9363e' },
  {
    id: 'drip', title: 'DRIP', date: '2024-11-01', type: '1st Full Album', category: 'full',
    tracks: [lead('CLIK CLAK'), lead('DRIP'), ...t('Love, Maybe', 'Really Like You', 'BILLIONAIRE', 'Love In My Heart', 'Woke Up In Tokyo (RUKA & ASA)', 'FOREVER', 'BATTER UP (Remix)')],
    pageId: 1615, videoId: 'Zp-Jhuhq0bQ', accent: '#8b5cf6',
  },
  { id: 'forever', title: 'FOREVER', date: '2024-07-01', type: 'Digital Single', category: 'single', tracks: t('FOREVER'), pageId: 1606, videoId: 'eJCHKjt0MPw', accent: '#e0607a' },
  {
    id: 'babymons7er', title: 'BABYMONS7ER', date: '2024-04-01', type: '1st Mini Album', category: 'mini',
    tracks: [...t('MONSTERS (Intro)'), lead('SHEESH'), ...t('LIKE THAT', 'Stuck In The Middle (7 ver.)', 'BATTER UP (7 ver.)', 'DREAM', 'Stuck In The Middle (Remix)')],
    pageId: 1594, videoId: '2wA_b6YHjqQ', accent: '#a71930',
  },
  { id: 'stuck-in-the-middle', title: 'Stuck In The Middle', date: '2024-02-01', type: 'Pre-release Single', category: 'single', tracks: t('Stuck In The Middle'), pageId: 1591, videoId: 'GsV1i0QHi-o', accent: '#b9b4d0' },
  { id: 'batter-up', title: 'BATTER UP', date: '2023-11-27', type: 'Debut Digital Single', category: 'single', tracks: t('BATTER UP'), pageId: 1578, videoId: 'olDWm2veCrM', accent: '#c22a45' },
]

export const artworkPath = (release: Release) => `images/discography/${release.id}.webp`
export const releasePage = (release: Release) => `${OFFICIAL_DISCOGRAPHY}/${release.pageId}`
export const findRelease = (id: string | null) => RELEASES.find((r) => r.id === id)
