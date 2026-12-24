import { useSceneSlot } from '../../app/sceneSlot.ts'
import { useScrollAnimation } from '../../hooks/useScrollAnimation.ts'

export function Home({ reduced }: { reduced: boolean }) {
  const ref = useScrollAnimation<HTMLDivElement>(reduced)
  const slot = useSceneSlot('home')

  return (
    <div ref={ref} className="home">
      <section className="hero" aria-labelledby="hero-title">
        <div ref={slot} className="scene-slot" aria-hidden="true" />
        <div className="hero__copy">
          <p className="label">BABYMONSTER · The Dimension</p>
          <h1 id="hero-title" tabIndex={-1} data-section-heading>
            <span>Seven identities.</span> <span>One dimension.</span>
          </h1>
          <p className="hero__sub">Explore the world of BABYMONSTER.</p>
          <a className="button" href="#members">
            Meet the seven
          </a>
        </div>
        <p className="hero__hint label" aria-hidden="true">
          Scroll
        </p>
      </section>

      <section className="threshold" aria-labelledby="threshold-title">
        <div data-reveal>
          <p className="label">Beyond the threshold</p>
          <h2 id="threshold-title">Three more worlds</h2>
          <ul className="worlds">
            <li>
              <a href="#members">
                <span>Meet the Seven</span>
                <span className="label">Members</span>
              </a>
            </li>
            <li>
              <a href="#discography">
                <span>Music Universe</span>
                <span className="label">Discography</span>
              </a>
            </li>
            <li>
              <a href="#gallery">
                <span>Memories in Another Dimension</span>
                <span className="label">Gallery</span>
              </a>
            </li>
          </ul>
        </div>
      </section>
    </div>
  )
}
