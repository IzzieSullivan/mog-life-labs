import Apply from './Apply';
import ManualPreviewGrid from './ManualPreviewGrid';
import { trackEvent } from '../utils/analytics';

const HOME_PREVIEWS = [
  {
    id: 'machines-free-weights',
    src: '/manual-preview/machines-free-weights.jpg',
    page: '19',
    title: 'Train with intent.',
    alt: 'Manual page 19 comparing machines and free weights.',
    caption: 'Machines + free weights',
  },
  {
    id: 'kitchen-scale',
    src: '/manual-preview/kitchen-scale.jpg',
    page: '37',
    title: 'Make food easier.',
    alt: 'Manual page 37 on how to use the scale.',
    caption: 'How to use the scale',
  },
  {
    id: 'walking',
    src: '/manual-preview/walking.jpg',
    page: '68',
    title: 'Make it fit your life.',
    alt: 'Manual page 68 on walking as useful daily activity.',
    caption: 'Walk',
  },
];

const PILLARS = [
  {
    number: '01 / Physique',
    title: 'Physique',
    body: 'Body composition, muscle development, nutrition, training and cardio — built around the body you want and the life you actually have.',
  },
  {
    number: '02 / Vitality',
    title: 'Vitality',
    body: 'Energy, sleep, recovery, hydration and sustainable routines. Looking good hits differently when you also feel switched on.',
  },
  {
    number: '03 / Presence',
    title: 'Presence',
    body: 'Hair, grooming, confidence, discipline and the details that change how you carry yourself. The gym is part of the system, not the whole system.',
  },
];

export default function Home({ source = 'website' }) {
  return (
    <>
      <section className="band--dark home-hero">
        <div className="shell home-hero__grid">
          <div className="home-hero__copy">
            <p className="kicker kicker--on-dark">Personal physique coaching</p>
            <h1>
              <span className="home-hero__line">Build a great</span>{' '}
              <span className="home-hero__line">physique.</span>{' '}
              <span className="home-hero__line home-hero__accent">Without building</span>{' '}
              <span className="home-hero__line home-hero__accent">
                Your life <span className="home-hero__nowrap">around&nbsp;it.</span>
              </span>
            </h1>
            <p className="home-hero__lead">
              I&apos;m Brian Sullivan. I get normal dudes jacked. Individualized
              training, nutrition and coaching that fit the life you already
              have.
            </p>
            <div className="hero__actions">
              <a
                className="btn btn--primary"
                href="/manual"
                onClick={() => trackEvent('manual_cta_click', { path: '/' })}
              >
                Get the free manual
              </a>
              <a
                className="btn btn--outline"
                href="/coaching"
                onClick={() => trackEvent('coaching_cta_click', { path: '/' })}
              >
                Explore coaching
              </a>
            </div>
            <p className="home-hero__note">
              122 pages of practical advice. Originally written for my clients.
            </p>
          </div>
          <div className="home-hero__visual">
            <div className="book-stage">
              <img
                className="home-hero__page"
                src="/manual-preview/progressive-overload.jpg"
                alt="Sample page from The Mog Life Manual on progressive overload"
                width="749"
                height="983"
              />
              <img
                className="home-hero__cover"
                src="/manual-preview/manual-cover.jpg"
                alt="Cover of The Mog Life Manual by Brian Sullivan"
                width="749"
                height="983"
              />
            </div>
            <p className="home-hero__edition">
              Free launch edition
              <span>Digital manual · 122 pages</span>
            </p>
          </div>
        </div>
      </section>

      <section className="band--paper">
        <div className="shell">
          <p className="kicker">01 / Inside the Mog Life Manual</p>
          <div className="section-intro">
            <h2>The stuff your plan doesn&apos;t tell you.</h2>
            <p>
              A plan is one thing. Knowing how to make it work in the real world
              is another. Here&apos;s a look inside.
            </p>
          </div>
          <ManualPreviewGrid items={HOME_PREVIEWS} />
          <div className="section-cta">
            <a className="btn btn--dark" href="/manual">
              Get your free copy
            </a>
          </div>
        </div>
      </section>

      <section className="band--white">
        <div className="shell">
          <p className="kicker">02 / Individualized coaching</p>
          <h2>Coaching built around the life you already have.</h2>
          <div className="pillar-grid">
            {PILLARS.map((pillar) => (
              <article key={pillar.title}>
                <p className="pillar-grid__num">{pillar.number}</p>
                <h3>{pillar.title}</h3>
                <p>{pillar.body}</p>
              </article>
            ))}
          </div>
          <a
            className="link-arrow"
            href="/coaching"
            onClick={() => trackEvent('coaching_cta_click', { path: '/' })}
          >
            Explore coaching <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>

      <section className="band--raised story-section" id="about">
        <div className="shell story" id="coach">
          <div className="compare">
            <figure>
              <div className="shot-frame">
                <img
                  src="/photos/brian-before.jpg"
                  alt="Brian Sullivan before, age 40"
                  width="1110"
                  height="1139"
                  loading="lazy"
                />
              </div>
              <figcaption>Age 40 / Before</figcaption>
            </figure>
            <figure>
              <div className="shot-frame">
                <img
                  src="/photos/brian-after.jpg"
                  alt="Brian Sullivan after, age 41"
                  width="1799"
                  height="2005"
                  loading="lazy"
                />
              </div>
              <figcaption>Age 41 / After</figcaption>
            </figure>
            <p className="story__footnote">
              Brian&apos;s own transformation, approximately 16 months apart.
              Included coaching and pharmacological tools; individual results
              vary.
            </p>
          </div>
          <div className="story__copy">
            <p className="kicker kicker--on-dark">03 / Meet Brian Sullivan</p>
            <h2>I didn&apos;t need a new life. I needed a better way to live it.</h2>
            <p>
              Former athlete. Ex-fatty. Husband. Dad. Former corporate sales
              manager. I wanted to look like I lift without giving up the things
              that made my life worth living.
            </p>
            <a className="btn btn--primary" href="/transformations">
              See the transformations
            </a>
          </div>
        </div>
      </section>

      <Apply source={source} landingPage="/" band="white" />

      <section className="band--orange close-band">
        <div className="shell close-band__grid">
          <div>
            <h2>Already have a plan? Good. Start with the manual.</h2>
            <p>122 pages. Free launch edition. Practical advice you can actually use this week.</p>
          </div>
          <div className="hero__actions">
            <a
              className="btn btn--ink"
              href="/manual"
              onClick={() => trackEvent('manual_cta_click', { path: '/' })}
            >
              Get the free manual
            </a>
            <a
              className="btn btn--outline-ink"
              href="/coaching#coaching-apply"
              onClick={() => trackEvent('coaching_cta_click', { path: '/' })}
            >
              Apply for coaching
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
