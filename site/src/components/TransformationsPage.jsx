import usePageMeta from '../hooks/usePageMeta';
import { TRANSFORMATION_CASES } from '../data/transformations';
import PortfolioEntry from './PortfolioEntry';

export default function TransformationsPage() {
  usePageMeta({
    title: 'Transformations | Mog Life Labs',
    description:
      'Authorized before-and-after photos from Brian Sullivan and Mog Life Labs clients. Individual results vary.',
    canonical: 'https://www.moglifelabs.com/transformations',
  });

  return (
    <>
      <section className="band--dark results-hero">
        <div className="shell">
          <h1>Transformations</h1>
          <div className="results-hero__intro">
            <p>
              Here&apos;s what I&apos;ve been able to accomplish with my own
              physique, and what I&apos;ve been working on with my clients.
            </p>
            <p>Individual results vary.</p>
          </div>
        </div>
      </section>

      {TRANSFORMATION_CASES.map((item, index) => (
        <section
          className={`${index % 2 === 0 ? 'band--paper' : 'band--white'} results-cases`}
          aria-label={index === 0 ? 'Transformation stories' : undefined}
          key={item.id}
        >
          <div className="shell">
            <PortfolioEntry entry={item} />
          </div>
        </section>
      ))}

      <section className="band--orange close-band">
        <div className="shell close-band__grid">
          <div>
            <h2>Want to work with me?</h2>
          </div>
          <div className="hero__actions">
            <a className="btn btn--ink" href="/coaching">
              Explore coaching
            </a>
            <a className="btn btn--outline-ink" href="/manual">
              Get the free manual
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
