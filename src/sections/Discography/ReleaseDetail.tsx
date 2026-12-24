import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { useEffect, useRef } from 'react'
import { useSceneSlot } from '../../app/sceneSlot.ts'
import { OFFICIAL_YOUTUBE, RELEASES, releasePage, type Release } from '../../data/discography.ts'
import { formatDate } from '../../data/members.ts'
import { Artwork } from './Artwork.tsx'

gsap.registerPlugin(useGSAP)

interface Props {
  release: Release
  webgl: boolean
  reduced: boolean
}

export function ReleaseDetail({ release, webgl, reduced }: Props) {
  const slot = useSceneSlot('discography-detail')
  const info = useRef<HTMLDivElement>(null)
  const index = RELEASES.indexOf(release)
  // The data is newest first.
  const older = RELEASES[index + 1]
  const newer = RELEASES[index - 1]

  useGSAP(
    () => {
      if (reduced) return
      gsap.from('[data-rise]', { y: 26, opacity: 0, duration: 0.8, delay: 0.6, stagger: 0.08, ease: 'power3.out' })
    },
    { scope: info, dependencies: [release.id, reduced], revertOnUpdate: true },
  )

  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') window.location.hash = 'discography'
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [])

  return (
    <article className="release" aria-labelledby="release-title" style={{ '--accent': release.accent } as React.CSSProperties}>
      <div ref={slot} className="release__stage">
        {!webgl && <Artwork key={release.id} release={release} />}
      </div>

      <div ref={info} className="release__info">
        <a className="release__back" href="#discography">
          <span aria-hidden="true">←</span> Back to the archive
        </a>
        <p className="label" data-rise>
          {release.type} · {formatDate(release.date)}
        </p>
        <h1 id="release-title" tabIndex={-1} data-section-heading data-rise>
          {release.title}
        </h1>

        <div className="release__block" data-rise>
          <h2>
            Tracklist <span>{release.tracks.length === 1 ? '1 track' : `${release.tracks.length} tracks`}</span>
          </h2>
          <ol className="tracks">
            {release.tracks.map((track, i) => (
              <li key={track.title}>
                <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <span>{track.title}</span>
                {track.titleTrack && <em>Title track</em>}
              </li>
            ))}
          </ol>
        </div>

        <div className="release__block" data-rise>
          <h2>Official links</h2>
          <ul className="links">
            {release.videoId && (
              <li>
                <a href={`https://www.youtube.com/watch?v=${release.videoId}`} target="_blank" rel="noreferrer">
                  Official video on YouTube ↗
                </a>
              </li>
            )}
            <li>
              <a href={OFFICIAL_YOUTUBE} target="_blank" rel="noreferrer">
                BABYMONSTER YouTube channel ↗
              </a>
            </li>
            <li>
              <a href={releasePage(release)} target="_blank" rel="noreferrer">
                YG Entertainment release page ↗
              </a>
            </li>
          </ul>
        </div>

        <nav className="pager" aria-label="Choose another release" data-rise>
          <div className="pager__step">
            {older ? (
              <a href={`#discography/${older.id}`}>
                <span aria-hidden="true">‹</span> Older<span className="sr-only">: {older.title}</span>
              </a>
            ) : (
              <span />
            )}
            {newer && (
              <a href={`#discography/${newer.id}`}>
                Newer<span className="sr-only">: {newer.title}</span> <span aria-hidden="true">›</span>
              </a>
            )}
          </div>
          <ul>
            {RELEASES.map((r) => (
              <li key={r.id}>
                <a href={`#discography/${r.id}`} aria-current={r.id === release.id ? 'true' : undefined}>
                  {r.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </article>
  )
}
