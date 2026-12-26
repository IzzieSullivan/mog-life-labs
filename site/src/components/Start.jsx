import Apply from './Apply';
import usePageMeta from '../hooks/usePageMeta';

const INSTAGRAM_URL = 'https://www.instagram.com/moglifelabs/';
const X_URL = 'https://x.com/MogLifeLabs';
const SUBSTACK_URL = import.meta.env.VITE_SUBSTACK_URL || '';

export default function Start({ source }) {
  usePageMeta({
    title: 'Start Here | Mog Life Labs',
    description:
      'Coaching, the manual, tools, and the shortest route to doing something useful.',
    canonical: 'https://www.moglifelabs.com/start',
  });

  const sourceQuery = `?source=${encodeURIComponent(source)}`;

  return (
    <div className="start">
      <header className="start__header band--dark">
        <div className="shell start__header-inner">
          <a className="site-logo" href={`/${sourceQuery}`} aria-label="Mog Life Labs home">
            <img
              src="/brand/mog_life_wordmark_color_dark.svg"
              alt="Mog Life Labs"
              width="180"
              height="49"
            />
          </a>
          <div className="start__source">FROM {source.toUpperCase()}</div>
        </div>
      </header>

      <section className="band--dark start__intro">
        <div className="shell">
          <p className="kicker kicker--on-dark">Your next move</p>
          <h1>Start here.</h1>
          <p>
            Coaching, the manual, proof, tools, and the shortest route to doing
            something useful with the motivation you have right now.
          </p>
        </div>
      </section>

      <nav className="band--paper start__links" aria-label="Mog Life Labs links">
        <div className="shell">
          <a href={`/${sourceQuery}`} className="start-link">
            <span>
              <strong>Main website</strong>
              <small>Coaching, results, and how it works</small>
            </span>
          </a>
          <a href={`/manual${sourceQuery}`} className="start-link">
            <span>
              <strong>The Manual</strong>
              <small>The free launch edition of The Mog Life Manual</small>
            </span>
          </a>
          <a href={`/the-stack${sourceQuery}`} className="start-link">
            <span>
              <strong>The Stack</strong>
              <small>The products, places, and tools we actually use</small>
            </span>
          </a>
        </div>
      </nav>

      <Apply source={source} landingPage="/start" compact />

      <footer className="band--dark start__footer">
        <div className="shell start__footer-inner">
          <div>
            <div className="kicker kicker--on-dark">Keep up</div>
            <p>Follow the work. Skip the motivational wallpaper.</p>
          </div>
          <div className="start__socials" aria-label="Social media">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Mog Life Labs on Instagram"
            >
              IG
            </a>
            <a
              href={X_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Mog Life Labs on X"
            >
              X
            </a>
            {SUBSTACK_URL ? (
              <a
                href={SUBSTACK_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Mog Life Labs on Substack"
              >
                S
              </a>
            ) : (
              <span aria-label="Substack link coming soon" title="Substack link coming soon">
                S
              </span>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
