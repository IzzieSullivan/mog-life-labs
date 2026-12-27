import { useEffect } from 'react';
import Apply from './Apply';
import PortfolioEntry from './PortfolioEntry';
import coachingCopy from '../data/coachingCopy.json';
import { TRANSFORMATION_CASES } from '../data/transformations';
import usePageMeta from '../hooks/usePageMeta';
import { trackEvent } from '../utils/analytics';
import { PILLARS } from '../data/pillars';

const PATRICK_CASE = TRANSFORMATION_CASES.find((entry) => entry.id === 'patrick');

function IncludedItem({ text }) {
  const splitAt = text.indexOf(': ');

  if (splitAt === -1) {
    return <li>{text}</li>;
  }

  return (
    <li>
      <span className="coaching-package__label">{text.slice(0, splitAt + 1)}</span>
      {text.slice(splitAt + 1)}
    </li>
  );
}

function BestFor({ text }) {
  const label = 'Best for:';

  return (
    <p className="coaching-package__best">
      <span className="coaching-package__label">{label}</span>
      {text.slice(label.length)}
    </p>
  );
}

function PackageCard({ pkg }) {
  const featured = pkg.name === 'MOG LIFE Complete';

  return (
    <article
      id={featured ? 'mog-life-complete' : undefined}
      className={`coaching-option coaching-package${featured ? ' coaching-option--featured' : ''}${pkg.availability ? ' coaching-package--limited' : ''}`}
    >
      <header className="coaching-package__header">
        <h3>{pkg.name}</h3>
        {featured ? <p className="coaching-package__tagline">Most popular plan</p> : null}
        <div className="coaching-package__prices">
          {pkg.prices.map((price) => (
            <p className="coaching-package__price" key={price}>
              {price}
            </p>
          ))}
        </div>
        {pkg.priceNote && <p className="coaching-package__price-note">{pkg.priceNote}</p>}
        <p className="coaching-package__cadence">Check-ins: {pkg.checkIns}</p>
        {pkg.availability && (
          <p className="coaching-package__availability">{pkg.availability}</p>
        )}
      </header>
      <div className="coaching-package__overview">
        {pkg.lead.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <ul className="coaching-package__highlights">
          {pkg.highlights.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </div>
      <footer className="coaching-package__footer">
        {pkg.closing && <p className="coaching-package__closing">{pkg.closing}</p>}
        {featured ? (
          <div className="coaching-package__actions">
            <a
              className="btn btn--primary"
              href="https://square.link/u/WOC4oVRO"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent('coaching_buy_now_click', {
                  path: '/coaching',
                  package: 'complete',
                })
              }
            >
              Get started
            </a>
            <a
              className="btn btn--secondary-outline"
              href="#coaching-apply"
              onClick={() => trackEvent('coaching_cta_click', { path: '/coaching' })}
            >
              Let&apos;s talk first
            </a>
          </div>
        ) : (
          <a
            className="btn btn--primary"
            href="#coaching-apply"
            onClick={() => trackEvent('coaching_cta_click', { path: '/coaching' })}
          >
            Apply for coaching
          </a>
        )}
      </footer>
      <details className="coaching-package__details">
        <summary>Full package details</summary>
        <div className="coaching-package__body">
          <h4>{pkg.includedHeading}</h4>
          <ul className="coaching-package__list">
            {pkg.included.map((item) => (
              <IncludedItem key={item} text={item} />
            ))}
          </ul>
          {pkg.details.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {pkg.investment === 'Investment:' ? (
            <>
              <h4>{pkg.investment}</h4>
              <ul className="coaching-package__list">
                {pkg.investmentBullets.map((item) => (
                  <IncludedItem key={item} text={item} />
                ))}
              </ul>
            </>
          ) : (
            <p>{pkg.investment}</p>
          )}
          {pkg.investmentNotes.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <BestFor text={pkg.bestFor} />
        </div>
      </details>
    </article>
  );
}

export default function Coaching({ source = 'coaching-page' }) {
  usePageMeta({
    title: 'Coaching | Mog Life Labs',
    description:
      'Individualized training, nutrition and coaching that fit the life you already have.',
    canonical: 'https://www.moglifelabs.com/coaching',
  });

  useEffect(() => {
    if (window.location.hash === '#mog-life-complete') {
      document.getElementById('mog-life-complete')?.scrollIntoView?.({ block: 'start' });
    }
  }, []);

  return (
    <>
      <section className="band--dark coaching-hero">
        <div className="shell">
        <p className="kicker kicker--on-dark">Individualized online coaching</p>
        <h1 className="coaching-hero__title">
          Coaching built around the life you already have.
        </h1>
        <p className="coaching-hero__lead">
          Individualized training, nutrition and ongoing support for the physique
          you want to build.
        </p>
        <div className="hero__actions">
          <a className="btn btn--primary" href="#coaching-options">
            See coaching options
          </a>
          <a
            className="btn btn--outline"
            href="#coaching-apply"
            onClick={() => trackEvent('coaching_cta_click', { path: '/coaching' })}
          >
            Apply now
          </a>
        </div>
        </div>
      </section>

      <section className="band--white coaching-pillars" aria-label="Coaching pillars">
        <div className="shell">
          <div className="pillar-grid">
            {PILLARS.map((pillar) => (
              <article className="coaching-pillar" key={pillar.title}>
                <h2>{pillar.title}</h2>
                <p>{pillar.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band--paper coaching-more">
        <div className="shell coaching-more__grid">
          <div className="coaching-more__copy">
            <h2>What coaching is like.</h2>
            <p>
              When you sign up with me, we&apos;re going to figure out what
              you&apos;re trying to accomplish, what you&apos;re currently doing,
              and what needs to change.
            </p>
            <p>
              I&apos;ll put together your training and nutrition plans, but
              that&apos;s really just the beginning. As we see how you&apos;re
              responding, we&apos;ll make adjustments. Sometimes that means
              pushing harder, sometimes it means pulling back, and sometimes
              it means doing absolutely nothing.
            </p>
            <p>
              You&apos;re also going to have somebody to talk to who is genuinely
              interested in this stuff. That&apos;s one of the better parts
              of having a coach.
            </p>
          </div>
          <div className="coaching-more__copy coaching-communication">
            <h3>Weekly check-ins. Ongoing communication.</h3>
            <p>
              We&apos;ll formally review your progress once a week on Complete
              and Monthly, but you don&apos;t have to wait until your check-in
              to talk to me. If you have a question, run into a problem, want to
              send me a video from the gym, or need to make an adjustment,
              just message me.
            </p>
            <p>
              Natty check-ins are every other week; VIP check-ins are twice
              weekly. You can message me between check-ins within the scope
              of your package.
            </p>
            <h3>Natural &amp; enhanced bodybuilding</h3>
            <p>
              Experience working with both natural and enhanced athletes,
              including education on performance-enhancing drugs, bloodwork,
              supplementation and health considerations.
            </p>
            <p className="coaching-more__note">
              Coaching does not include medical diagnosis or treatment. Medical
              decisions remain between you and a qualified licensed healthcare
              provider.
            </p>
          </div>
        </div>
      </section>

      <section className="band--white coaching-proof" aria-label="Patrick transformation">
        <div className="shell">
          <PortfolioEntry entry={PATRICK_CASE} />
        </div>
      </section>

      <div data-testid="coaching-copy">
        <section id="coaching-options" className="band--paper coaching-options">
          <div className="shell">
          <div className="coaching-section-heading">
            <h2>{coachingCopy.intro.title}</h2>
            {coachingCopy.intro.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="coaching-options__grid coaching-options__grid--primary">
            {coachingCopy.packages.slice(0, 2).map((pkg) => (
              <PackageCard key={pkg.name} pkg={pkg} />
            ))}
          </div>
          <section className="coaching-options__specialized" aria-labelledby="specialized-coaching-title">
            <h2 id="specialized-coaching-title">Specialized coaching options</h2>
            <div className="coaching-options__grid coaching-options__grid--specialized">
              {coachingCopy.packages.slice(2).map((pkg) => (
                <PackageCard key={pkg.name} pkg={pkg} />
              ))}
            </div>
          </section>
          </div>
        </section>

        <section className="band--white coaching-compare" aria-labelledby="coaching-compare-title">
          <div className="shell">
          <h2 id="coaching-compare-title">{coachingCopy.comparison.title}</h2>
          <p className="coaching-compare__hint">Swipe sideways to see every package.</p>
          <div
            className="coaching-compare__scroll"
            tabIndex={0}
            role="region"
            aria-label="Package comparison"
          >
            <table className="coaching-compare__table" aria-label="Package comparison">
              <thead>
                <tr>
                  {coachingCopy.comparison.columns.map((column) => (
                    <th key={column} scope="col">{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {coachingCopy.comparison.rows.map((row) => (
                  <tr key={row[0]}>
                    <th scope="row">{row[0]}</th>
                    {row.slice(1).map((cell, index) => (
                      <td key={`${row[0]}-${coachingCopy.comparison.columns[index + 1]}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </div>
        </section>

      </div>

      <div id="coaching-apply">
        <Apply source={source} landingPage="/coaching" band="white" />
      </div>

      <section className="band--orange close-band">
        <div className="shell close-band__grid">
          <div>
            <h2>Not ready for coaching? Start with the manual.</h2>
            <p>The Mog Life Manual is the practical reference I originally wrote for clients.</p>
          </div>
          <a className="btn btn--ink" href="/manual">
            Get the free manual
          </a>
        </div>
      </section>
    </>
  );
}
