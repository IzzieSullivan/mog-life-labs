import usePageMeta from '../hooks/usePageMeta';
import { getManualConfig } from '../data/manualConfig';

export default function ManualThanks() {
  const config = getManualConfig();

  usePageMeta({
    title: 'Your Mog Life Manual | Mog Life Labs',
    description: 'Download The Mog Life Manual.',
    canonical: 'https://www.moglifelabs.com/manual/thanks',
    robots: 'noindex, nofollow',
  });

  return (
    <section className="band--paper thanks">
      <div className="shell">
        <p className="kicker">The Mog Life Manual</p>
        <h1>Your copy is ready.</h1>
        {config.mode === 'direct' && config.downloadUrl ? (
          <>
            <p>
              Download the manual below. If email delivery is configured, a
              copy is also sent to the address you entered.
            </p>
            <a className="btn btn--primary" href={config.downloadUrl}>
              Download the manual (PDF, ~22 MB)
            </a>
          </>
        ) : (
          <p>
            Manual delivery is not live yet. No file was sent from this preview
            page.
          </p>
        )}
        <div className="hero__actions">
          <a className="btn btn--outline-dark" href="/manual">
            Back to the manual
          </a>
          <a className="btn btn--dark" href="/coaching">
            Explore coaching
          </a>
        </div>
        <p>
          If it helps, share{' '}
          <a href="/manual">https://www.moglifelabs.com/manual</a> with a guy
          who would use it.
        </p>
      </div>
    </section>
  );
}
