import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { motion } from './app/motionStore.ts'
import { getSection } from './app/sections.ts'
import { findRelease } from './data/discography.ts'
import { findPhoto } from './data/gallery.ts'
import { findMember } from './data/members.ts'
import { readFlag, writeFlag } from './app/storage.ts'
import { useQuality } from './app/useQuality.ts'
import { useDetail, useSection } from './app/useSection.ts'
import { Fallback } from './components/Fallback/Fallback.tsx'
import { PageBoundary } from './components/Fallback/PageBoundary.tsx'
import { SceneBoundary } from './components/Fallback/SceneBoundary.tsx'
import { supportsWebGL } from './components/Fallback/supportsWebGL.ts'
import { LoadingScreen } from './components/LoadingScreen/LoadingScreen.tsx'
import { Navigation } from './components/Navigation/Navigation.tsx'
import { useMouseParallax } from './hooks/useMouseParallax.ts'
import { useReducedMotion } from './hooks/useReducedMotion.ts'
import { Discography } from './sections/Discography/Discography.tsx'
import { Gallery } from './sections/Gallery/Gallery.tsx'
import { Home } from './sections/Home/Home.tsx'
import { Intro, type IntroPhase } from './sections/Home/Intro.tsx'
import { Members } from './sections/Members/Members.tsx'

const Stage = lazy(() => import('./three/Stage.tsx'))
const SEEN_KEY = 'dimension:intro-seen'
/** If the 3D scene has not appeared by now, stop waiting and show the page. */
const LOAD_TIMEOUT = 12000

export default function App() {
  const section = useSection()
  const detail = useDetail()
  const member = section === 'members' ? findMember(detail) : undefined
  const memberId = member?.id ?? null
  const release = section === 'discography' ? findRelease(detail) : undefined
  const releaseId = release?.id ?? null
  const photo = section === 'gallery' ? findPhoto(detail) : undefined
  const photoId = photo?.id ?? null
  const detailId = memberId ?? releaseId ?? photoId
  const detailName = member?.stageName ?? release?.title ?? photo?.title
  const quality = useQuality()
  const motionPref = useReducedMotion()
  const { reduced } = motionPref
  const [webgl, setWebgl] = useState(supportsWebGL)
  const [ready, setReady] = useState(false)
  const [timedOut, setTimedOut] = useState(false)
  const [phase, setPhase] = useState<IntroPhase>(() =>
    reduced || !webgl || section !== 'home' || readFlag('session', SEEN_KEY) ? 'done' : 'playing',
  )
  const main = useRef<HTMLElement>(null)
  const previous = useRef({ section, detailId })

  // Leaving Home during the intro (Back button, typed URL) ends the intro.
  const intro = section === 'home' && !reduced && webgl ? phase : 'done'
  const loading = webgl && !ready && !timedOut

  useMouseParallax(!reduced)

  const onReady = useCallback(() => setReady(true), [])
  const onFail = useCallback(() => {
    setWebgl(false)
    setPhase('done')
  }, [])
  const onRevealed = useCallback(() => setPhase((p) => (p === 'playing' ? 'gate' : p)), [])
  const onEnter = useCallback(() => {
    setPhase('done')
    writeFlag('session', SEEN_KEY, true)
  }, [])

  // Whenever the intro is not running, the scene must be fully revealed.
  useEffect(() => {
    if (intro === 'done') {
      gsap.killTweensOf(motion, 'intro')
      motion.intro = 1
    }
  }, [intro])

  useEffect(() => {
    if (ready) return
    const timer = window.setTimeout(() => setTimedOut(true), LOAD_TIMEOUT)
    return () => window.clearTimeout(timer)
  }, [ready])

  useEffect(() => {
    const name = detailName ?? (section === 'home' ? null : getSection(section).heading)
    document.title = `${name ? `${name} — The Dimension` : 'BABYMONSTER — The Dimension'} (unofficial fan project)`
    const last = previous.current
    if (last.section === section && last.detailId === detailId) return
    previous.current = { section, detailId }
    window.scrollTo({ top: 0, behavior: 'instant' })
    // Coming back from a detail view, return keyboard users to the item they left.
    const returning = last.section === section && !detailId ? last.detailId : null
    const item = returning && main.current?.querySelector<HTMLElement>(`[data-member="${returning}"], [data-release="${returning}"], [data-photo="${returning}"]`)
    const target = item || main.current?.querySelector<HTMLElement>('[data-section-heading]')
    target?.focus({ preventScroll: true })
    // The release grid can be taller than a phone screen.
    if (item && section === 'discography') item.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [section, detailId, detailName])

  const introActive = intro !== 'done'

  return (
    <div className={`app app--${intro}${reduced ? ' app--still' : ''}`}>
      {!introActive && (
        <button type="button" className="skip-link" onClick={() => main.current?.focus()}>
          Skip to content
        </button>
      )}

      <Fallback wordmark={section === 'home' && (!webgl || (timedOut && !ready))} />

      {webgl && (
        <div className="stage" aria-hidden="true">
          <SceneBoundary onError={onFail}>
            <Suspense fallback={null}>
              <Stage section={section} memberId={memberId} releaseId={releaseId} photoId={photoId} quality={quality} reduced={reduced} onReady={onReady} onLost={onFail} />
            </Suspense>
          </SceneBoundary>
        </div>
      )}

      <div className="scrim" aria-hidden="true" />

      <div className="ui" inert={introActive}>
        <Navigation current={section} />
        <main ref={main} id="main" tabIndex={-1} key={section} className={webgl ? undefined : 'main--flat'}>
          <PageBoundary>
            {section === 'home' ? (
              <Home reduced={reduced} />
            ) : section === 'members' ? (
              <Members member={member} webgl={webgl} reduced={reduced} />
            ) : section === 'discography' ? (
              <Discography release={release} webgl={webgl} reduced={reduced} />
            ) : (
              <Gallery photo={photo} webgl={webgl} reduced={reduced} />
            )}
          </PageBoundary>
        </main>
      </div>

      <footer className="footer">
        <p>
          Unofficial fan-made project. Not affiliated with or endorsed by YG Entertainment.
          {!webgl && <span role="status"> 3D unavailable.</span>}
        </p>
        {/* The system setting wins, so the switch is only offered when it can act. */}
        {!motionPref.system && (
          <button type="button" className="footer__toggle" onClick={motionPref.toggle} aria-pressed={reduced}>
            Pause motion
          </button>
        )}
      </footer>

      {intro !== 'done' && <Intro phase={intro} ready={ready || timedOut} onRevealed={onRevealed} onEnter={onEnter} />}
      {loading && <LoadingScreen quiet={intro === 'done'} />}
    </div>
  )
}
