import Apply from './Apply';
import ManualPreviewGrid from './ManualPreviewGrid';
import { MANUAL_PREVIEWS } from '../data/manualConfig';

const PILLARS = [
  {
    title: 'Physique',
    body: 'Custom training and nutrition, built around the results you are after and the life you already have.',
  },
  {
    title: 'Vitality',
    body: 'Sleep, recovery, activity and habits that help you feel as good as you look.',
  },
  {
    title: 'Presence',
    body: 'Confidence, grooming and the details that change how you carry yourself outside the gym.',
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
              Build a great{' '}
              <br />
              physique.
              <span>
                Without building{' '}
                <br />
                <span className="home-hero__nowrap">your life around&nbsp;it.</span>
              </span>
            </h1>
            <p className="home-hero__lead">
              I&apos;m Brian Sullivan. I get normal dudes jacked. Individualized
              training, nutrition and coaching that fit the life you already
              have.
            </p>
            <div className="hero__actions">
              <a className="btn btn--primary" href="/manual">
                Get the free manual
              </a>
              <a className="btn btn--outline" href="/coaching">
                Explore coaching
              </a>
            </div>
            <p className="home-hero__note">
              122 pages of practical advice. Originally written for my clients.
            </p>
          </div>
          <div className="home-hero__visual">
            <img
              className="home-hero__cover"
              src="/manual-preview/manual-cover.jpg"
              alt="Cover of The Mog Life Manual by Brian Sullivan"
              width="749"
              height="983"
            />
            <img
              className="home-hero__page"
              src="/manual-preview/progressive-overload.jpg"
              alt="Sample page from The Mog Life Manual on progressive overload"
              width="749"
              height="983"
            />
            <p className="home-hero__edition">
              Free launch edition
              <span>Digital manual / 122 pages</span>
            </p>
          </div>
        </div>
      </section>

      <section className="band--paper">
        <div className="shell">
          <div className="section-intro">
            <div>
              <p className="kicker">Inside the Mog Life Manual</p>
              <h2>The stuff your plan doesn&apos;t tell you.</h2>
            </div>
            <p>
              A plan is one thing. Knowing how to make it work in the real world
              is another. Here&apos;s a look inside.
            </p>
          </div>
          <ManualPreviewGrid items={MANUAL_PREVIEWS} />
          <div className="section-cta">
            <a className="btn btn--dark" href="/manual">
              Get your free copy
            </a>
          </div>
        </div>
      </section>

      <section className="band--paper story-section" id="about">
        <div className="shell story">
          <div className="compare">
            <figure>
              <img
                src="/photos/brian-before.jpg"
                alt="Brian Sullivan before, age 40"
                width="1110"
                height="1139"
                loading="lazy"
              />
              <figcaption>
                <strong>Age 40 / before</strong>
                Brian&apos;s own transformation, approximately 16 months apart.
                Included coaching and pharmacological tools; individual results
                vary.
              </figcaption>
            </figure>
            <figure>
              <img
                src="/photos/brian-after.jpg"
                alt="Brian Sullivan after, age 41"
                width="1799"
                height="2005"
                loading="lazy"
              />
              <figcaption>
                <strong>Age 41 / after</strong>
                Included coaching and pharmacological tools; individual results
                vary.
              </figcaption>
            </figure>
          </div>
          <div className="story__copy">
            <p className="kicker">Meet Brian Sullivan</p>
            <h2>I didn&apos;t need a new life. I needed a better way to live it.</h2>
            <p>
              Former athlete. Ex-fatty. Husband. Dad. Former corporate sales
              manager. I wanted to look like I lift without giving up the things
              that made my life worth living.
            </p>
            <a className="btn btn--dark" href="/transformations">
              See the transformations
            </a>
          </div>
        </div>
      </section>

      <section className="band--paper" id="coach">
        <div className="shell about">
          <div className="about__photo">
            <img
              src="/photos/brian-original-black-tank.jpg"
              alt="Brian Sullivan in a gym, wearing a black tank"
              width="1152"
              height="1536"
              loading="lazy"
            />
          </div>
          <div>
            <p className="kicker">About Brian</p>
            <h2>I get normal dudes jacked.</h2>
            <p>
              I coach the way I train: honest, practical, and built around a
              real life. Weekly check-ins, a plan that fits your schedule, and
              straight answers when something isn&apos;t working.
            </p>
            <p>
              Coaching is by application. If we&apos;re not a fit, I&apos;ll
              tell you.
            </p>
            <div className="hero__actions">
              <a className="btn btn--primary" href="/coaching">
                Explore coaching
              </a>
              <a
                className="text-link"
                href="https://x.com/MogLifeLabs"
                target="_blank"
                rel="noopener noreferrer"
              >
                Follow @MogLifeLabs on X
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="band--paper">
        <div className="shell">
          <div className="section-intro">
            <div>
              <p className="kicker">Coaching</p>
              <h2>Coaching for the whole guy.</h2>
            </div>
            <p>
              The right plan changes with your goals, your experience and the
              way you actually live.
            </p>
          </div>
          <div className="pillar-row">
            {PILLARS.map((pillar) => (
              <article key={pillar.title}>
                <h3>{pillar.title}</h3>
                <p>{pillar.body}</p>
              </article>
            ))}
          </div>
          <div className="callout band--dark">
            <h2>This should be fun.</h2>
            <a className="btn btn--primary" href="/coaching">
              Find your coaching option
            </a>
          </div>
        </div>
      </section>

      <Apply source={source} landingPage="/" />
    </>
  );
}
