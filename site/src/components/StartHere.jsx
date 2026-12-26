import usePageMeta from '../hooks/usePageMeta';
import { trackEvent } from '../utils/analytics';

const INSTAGRAM_URL = 'https://www.instagram.com/moglifelabs/';
const X_URL = 'https://x.com/MogLifeLabs';

export default function StartHere({ source }) {
  usePageMeta({
    title: 'Mog Life Labs',
    description: 'I get normal dudes jacked. Get the free manual or explore coaching.',
    canonical: 'https://www.moglifelabs.com/start',
  });

  const sourceQuery = source ? `?source=${encodeURIComponent(source)}` : '';

  return (
    <div className="start-hub">
      <div className="start-hub__inner">
        <a className="site-logo" href={`/${sourceQuery}`} aria-label="Mog Life Labs home">
          <img
            src="/brand/mog_life_wordmark_color_dark.svg"
            alt="Mog Life Labs"
            width="180"
            height="49"
          />
        </a>
        <h1>I get normal dudes jacked</h1>

        <a
          className="start-hub__featured"
          href={`/manual${sourceQuery}`}
          onClick={() => trackEvent('manual_cta_click', { path: '/start', source })}
        >
          <strong>Get the Free Manual</strong>
          <span>122 pages · Free Launch Edition</span>
        </a>

        <nav className="start-hub__links" aria-label="Mog Life Labs links">
          <a
            href={`/coaching${sourceQuery}`}
            onClick={() => trackEvent('coaching_cta_click', { path: '/start', source })}
          >
            Explore Coaching
          </a>
          <a href={`/transformations${sourceQuery}`}>Transformations</a>
          <a href={`/the-stack${sourceQuery}`}>The Stack</a>
        </nav>

        <div className="start-hub__socials">
          <a href={X_URL} target="_blank" rel="noopener noreferrer">
            X
          </a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
        </div>
      </div>
    </div>
  );
}
