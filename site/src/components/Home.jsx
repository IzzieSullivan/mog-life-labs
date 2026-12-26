import Apply from './Apply';
import ManualPreviewGrid from './ManualPreviewGrid';
import { trackEvent } from '../utils/analytics';

const HOME_PREVIEWS = [
  {
    id: 'machines-free-weights',
    src: '/manual-preview/machines-free-weights.jpg',
    href: '/manual',
    page: '19',
    title: 'Machines + Free Weights',
    alt: 'Manual page 19 comparing machines and free weights.',
    caption: '19 — Machines + Free Weights',
  },
  {
    id: 'kitchen-scale',
    src: '/manual-preview/kitchen-scale.jpg',
    href: '/manual',
    page: '37',
    title: 'How to Use the Scale',
    alt: 'Manual page 37 on how to use the scale.',
    caption: '37 — How to Use the Scale',
  },
  {
    id: 'eating-out-travel',
    src: '/manual-preview/eating-out-travel.jpg',
    href: '/manual',
    page: '55',
    title: 'Eating Out & Travel',
    alt: 'Manual page 55 on eating out and travel.',
    caption: '55 — Eating Out & Travel',
  },
];

const PILLARS = [
  {
    title: 'Physique',
    body: 'Muscle development, body composition, training, nutrition and cardio. Building the physique you actually want.',
  },
  {
    title: 'Vitality',
    body: 'Energy, sleep, recovery and health. Looking better should go hand in hand with feeling better.',
  },
  {
    title: 'Presence',
    body: "Hair, skincare, grooming and all the other little things that help you mog. It's not all about getting bigger.",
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

      <section className="band--paper home-proof" id="about">
        <div className="shell" id="coach">
          <h2>This was me at 40. This was me at 41.</h2>
          <div className="compare home-proof__compare">
            <figure>
              <div className="shot-frame">
                <img
                  src="/photos/brian-before.jpg"
                  alt="Brian Sullivan before, age 40"
                  width="1110"
                  height="1139"
                />
              </div>
              <figcaption>Age 40</figcaption>
            </figure>
            <figure>
              <div className="shot-frame">
                <img
                  src="/photos/brian-after.jpg"
                  alt="Brian Sullivan after, age 41"
                  width="1799"
                  height="2005"
                />
              </div>
              <figcaption>Age 41</figcaption>
            </figure>
          </div>
          <p className="home-proof__apart">Approximately 16 months apart.</p>
          <p className="home-proof__note">
            Brian&apos;s own transformation, approximately 16 months apart.
            Included coaching and pharmacological tools; individual results
            vary.
          </p>
        </div>
      </section>

      <section className="band--white">
        <div className="shell">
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

      <section className="band--paper">
        <div className="shell">
          <h2>Coaching built around the life you already have.</h2>
          <div className="pillar-grid">
            {PILLARS.map((pillar) => (
              <article key={pillar.title}>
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

      <Apply source={source} landingPage="/" band="white" />

      <section className="band--orange close-band">
        <div className="shell close-band__grid">
          <div>
            <h2>This should be fun.</h2>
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
