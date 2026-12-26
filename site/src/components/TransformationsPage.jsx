import usePageMeta from '../hooks/usePageMeta';
import { TRANSFORMATION_CASES } from '../data/transformations';

const PRINCIPLES = [
  {
    number: '01',
    title: 'The plan has to fit the person.',
    body: 'Training, nutrition, recovery, and real life all count. A plan only works when someone can execute it consistently.',
  },
  {
    number: '02',
    title: 'Adjustment beats theater.',
    body: 'Progress gets reviewed and the plan changes when the evidence says it should. Busywork does not get bonus points.',
  },
  {
    number: '03',
    title: 'The client still does the work.',
    body: 'Coaching creates direction and accountability. It does not replace effort, and no honest coach can guarantee an outcome.',
  },
];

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
          <p className="kicker kicker--on-dark">Transformations</p>
          <h1>Proof takes work.</h1>
          <div className="results-hero__intro">
            <p>
              Before-and-after photos get the attention. The decisions made between
              them are what actually matter.
            </p>
            <span>Real people. Real work. Individual results vary.</span>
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
            <article className="results-case">
              <header className="results-case__header">
                <span>{String(index + 1).padStart(2, '0')} / CASE STUDY</span>
                <h2>{item.name}</h2>
                <p className="results-case__meta">
                  {item.label ? <span>{item.label}</span> : null}
                  {item.label && item.meta ? ' · ' : null}
                  {item.meta ? <strong>{item.meta}</strong> : null}
                </p>
              </header>

              <div className="results-case__photos">
                <figure>
                  <img
                    src={item.before}
                    alt={`${item.name} before`}
                  />
                  <figcaption>Before</figcaption>
                </figure>
                <figure>
                  <img
                    src={item.after}
                    alt={`${item.name} after`}
                  />
                  <figcaption>After</figcaption>
                </figure>
              </div>

              {item.progress && (
                <figure className="results-case__progress">
                  <img src={item.progress} alt={`${item.name} additional progress poses`} />
                  <figcaption>Additional progress</figcaption>
                </figure>
              )}

              {item.note && (
                <div className="results-case__note">
                  <span>WHAT THE PHOTOS SHOW</span>
                  <p>{item.note}</p>
                </div>
              )}
            </article>
          </div>
        </section>
      ))}

      <section
        className={`${TRANSFORMATION_CASES.length % 2 === 0 ? 'band--paper' : 'band--white'} results-principles`}
        aria-labelledby="results-principles-title"
      >
        <div className="shell">
          <div className="results-principles__heading">
            <span>What the photos do not show</span>
            <h2 id="results-principles-title">The process behind the proof.</h2>
          </div>
          <div className="results-principles__grid">
            {PRINCIPLES.map((principle) => (
              <article key={principle.number}>
                <span>{principle.number}</span>
                <h3>{principle.title}</h3>
                <p>{principle.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band--orange close-band">
        <div className="shell close-band__grid">
          <div>
            <h2>Want help with the work between the photos?</h2>
            <p>Explore coaching, or start with the free manual.</p>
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
