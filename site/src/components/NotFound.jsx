import usePageMeta from '../hooks/usePageMeta';

export default function NotFound() {
  usePageMeta({
    title: 'Page not found | Mog Life Labs',
    description: 'That page is not on the Mog Life Labs site.',
    canonical: 'https://www.moglifelabs.com/',
    robots: 'noindex, nofollow',
  });

  return (
    <section className="band--paper not-found">
      <div className="shell">
        <p className="kicker">404</p>
        <h1>That page isn&apos;t here.</h1>
        <p>Try the manual, coaching, or the homepage.</p>
        <div className="hero__actions">
          <a className="btn btn--primary" href="/">
            Home
          </a>
          <a className="btn btn--outline-dark" href="/manual">
            The Manual
          </a>
        </div>
      </div>
    </section>
  );
}
