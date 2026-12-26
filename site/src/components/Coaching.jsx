import Apply from './Apply';
import PortfolioEntry from './PortfolioEntry';
import coachingCopy from '../data/coachingCopy.json';
import { TRANSFORMATION_CASES } from '../data/transformations';
import usePageMeta from '../hooks/usePageMeta';
import { trackEvent } from '../utils/analytics';

const PATRICK_CASE = TRANSFORMATION_CASES.find((entry) => entry.id === 'patrick');

const PILLARS = [
  {
    number: '01',
    title: 'Physique',
    body: 'Muscle development, body composition, training, nutrition and cardio. Building the physique you actually want.',
  },
  {
    number: '02',
    title: 'Vitality',
    body: 'Energy, sleep, recovery and health. Looking better should go hand in hand with feeling better.',
  },
  {
    number: '03',
    title: 'Presence',
    body: "Hair, skincare, grooming and all the other little things that help you mog. It's not all about getting bigger.",
  },
];

const INCLUDED = [
  'Comprehensive assessment and onboarding',
  'Personalized calorie and macronutrient targets',
  'Training built around your goals, experience, equipment and limitations',
  'Cardio, activity, recovery, hydration and supplement guidance',
  'Structured check-ins, progress tracking and ongoing adjustments',
  'Direct messaging for questions, feedback and support',
  'Practical strategies for travel, restaurants, disruptions and plateaus',
  'Review of client-provided bloodwork for relevant coaching context',
];

const PROCESS = [
  {
    number: '01',
    title: 'We get honest',
    body: 'Goals, training history, nutrition, schedule, health considerations, constraints — the whole picture, not the polished version.',
  },
  {
    number: '02',
    title: 'I build the system',
    body: 'Your initial training, nutrition, activity and recovery strategy is built from scratch around what will actually move you forward.',
  },
  {
    number: '03',
    title: 'We run the data',
    body: 'Check-ins cover adherence, weight trend, photos, performance, recovery, hunger, energy and whatever real life threw at you.',
  },
  {
    number: '04',
    title: 'We adjust with intent',
    body: 'The plan changes when your results and feedback say it should — not because a calendar says it is time to make noise.',
  },
];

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
        {pkg.availability && (
          <p className="coaching-package__availability">{pkg.availability}</p>
        )}
      </header>
      <div className="coaching-package__body">
        {pkg.lead.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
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
      </div>
      <footer className="coaching-package__footer">
        <BestFor text={pkg.bestFor} />
        {pkg.closing && <p className="coaching-package__closing">{pkg.closing}</p>}
        <a
          className="btn btn--primary"
          href="#coaching-apply"
          onClick={() => trackEvent('coaching_cta_click', { path: '/coaching' })}
        >
          Apply for coaching
        </a>
      </footer>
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

  return (
    <>
      <section className="band--dark coaching-hero">
        <div className="shell">
        <p className="kicker kicker--on-dark">Individualized online coaching</p>
        <h1 className="coaching-hero__title">
          Coaching built around the life you already have.
        </h1>
        <p className="coaching-hero__lead">
          Person-specific training, nutrition, feedback and ongoing support.
          Training and nutrition are part of the system — not the entire
          system.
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
                <p className="pillar-grid__num">{pillar.number} / {pillar.title}</p>
                <h2>{pillar.title}</h2>
                <p>{pillar.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band--paper coaching-more">
        <div className="shell coaching-more__grid">
        <div>
          <p className="kicker">It&apos;s bigger than the gym</p>
          <h2>Look better. Feel sharper. Run your life better.</h2>
        </div>
        <div className="coaching-more__copy">
          <p>
            Looking better isn&apos;t only about adding weight to the bar. Your
            physique matters — but so do your energy, recovery, hair,
            confidence, habits and how you show up in everyday life.
          </p>
          <p>
            Brian&apos;s own transformation has included rebuilding his body,
            regrowing his hair and continually refining the systems behind
            both. Coaching looks at the complete picture and turns the useful
            pieces into a plan that fits your goals and real life.
          </p>
          <p className="coaching-more__note">
            Brian can share the strategies, questions and resources that
            informed his own hair journey. Individual results vary, and medical
            treatment decisions remain between you and a qualified healthcare
            provider.
          </p>
        </div>
        </div>
      </section>

      <section className="band--paper coaching-included">
        <div className="shell">
        <div className="coaching-section-heading">
          <h2>What coaching includes</h2>
          <p>
            Clear direction, direct access and ongoing adjustments based on
            your data, your feedback and what is happening in your actual life.
          </p>
        </div>
        <div className="coaching-included__grid">
          {INCLUDED.map((item, index) => (
            <div className="coaching-included__item" key={item}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <p>{item}</p>
            </div>
          ))}
        </div>
        <p className="coaching-medical-note">
          <em>
            Coaching does not include medical diagnosis or treatment. Medical
            concerns are referred to an appropriate licensed healthcare provider.
          </em>
        </p>
        </div>
      </section>

      <section className="band--raised coaching-process">
        <div className="shell">
        <div className="coaching-section-heading">
          <h2>How it works</h2>
        </div>
        <div className="coaching-process__grid">
          {PROCESS.map((step) => (
            <article className="coaching-step" key={step.number}>
              <span>{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </div>
        </div>
      </section>

      <section className="band--white coaching-proof" aria-label="Patrick transformation">
        <div className="shell">
          <PortfolioEntry entry={PATRICK_CASE} showIndex={false} />
        </div>
      </section>

      <div data-testid="coaching-copy">
        <section id="coaching-options" className="band--paper coaching-options">
          <div className="shell">
          <div className="coaching-intro">
            <div className="coaching-section-heading">
              <h2>{coachingCopy.intro.title}</h2>
              {coachingCopy.intro.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <img
              className="coaching-intro__photo"
              src="/photos/brian-after.jpg"
              alt="Brian Sullivan after, age 41"
              width="1799"
              height="2005"
            />
          </div>
          <div className="coaching-options__grid">
            {coachingCopy.packages.map((pkg) => (
              <PackageCard key={pkg.name} pkg={pkg} />
            ))}
          </div>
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

        <section className="band--paper coaching-ready" aria-labelledby="coaching-ready-title">
          <div className="shell closing-split">
          <div>
            <h2 id="coaching-ready-title">{coachingCopy.start.title}</h2>
            <p>{coachingCopy.start.body}</p>
          </div>
          <a
            className="btn btn--primary"
            href="#coaching-apply"
            onClick={() => trackEvent('coaching_cta_click', { path: '/coaching' })}
          >
            Apply Now
          </a>
          </div>
        </section>
      </div>

      <section className="band--raised coaching-expectation">
        <div className="shell">
        <div>
          <h2>Your side of the deal</h2>
        </div>
        <p>
          Brian provides the structure, strategy, accountability and ongoing
          adjustments. Your job is to do the work, keep him informed and be
          honest when something is not working. Collaborative does not mean
          casual.
        </p>
        </div>
      </section>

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
