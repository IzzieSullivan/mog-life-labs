import usePageMeta from '../hooks/usePageMeta';

const LEDGER = [
  { label: 'Role', value: 'Founder & 1:1 Coach' },
  { label: 'Author', value: 'The Mog Life Manual (122 pages)' },
  { label: 'Focus', value: 'Normal dudes with jobs, families & lives' },
  { label: 'Coaching', value: 'By application only · Weekly 1:1 check-ins' },
];

const COACHING_POINTS = [
  {
    number: '01',
    title: 'Individualized, not templated',
    body: 'The plan is built around your body, your training history and the life you already have.',
  },
  {
    number: '02',
    title: 'Built for real schedules',
    body: 'Training, nutrition and recovery have to fit work, family and the week you actually live.',
  },
  {
    number: '03',
    title: 'Honest about what works',
    body: 'If something is not working, we say so and adjust. Coaching stays practical.',
  },
];

export default function About() {
  usePageMeta({
    title: 'About Brian Sullivan | Mog Life Labs',
    description:
      'Brian Sullivan is the founder of Mog Life Labs and author of The Mog Life Manual. He coaches normal dudes with jobs, families and lives.',
    canonical: 'https://www.moglifelabs.com/about',
  });

  return (
    <>
      <section className="band--dark about-hero">
        <div className="shell about-hero__grid">
          <div className="about-hero__copy">
            <p className="kicker kicker--on-dark">About Brian Sullivan</p>
            <h1>
              I didn&apos;t need a new life.
              <span>I needed a better way to live it.</span>
            </h1>
            <p className="about-hero__lead">
              I&apos;m Brian Sullivan, founder of Mog Life Labs and author of The
              Mog Life Manual. I get normal dudes jacked. Former athlete,
              ex-fatty, husband, dad and former corporate sales manager, I wanted
              to look like I lift without giving up the things that made my life
              worth living.
            </p>
            <div className="hero__actions">
              <a className="btn btn--primary" href="/coaching">
                Explore coaching
              </a>
              <a className="btn btn--outline" href="/manual">
                Get the free manual
              </a>
            </div>
          </div>
          <figure className="about-hero__photo">
            <img
              src="/images/brian-izzie-about.jpg"
              alt="Brian and Izzie Sullivan"
              width="1800"
              height="2400"
            />
            <figcaption>
              <span>Brian &amp; Izzie Sullivan</span>
              <span>@MogLifeLabs</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="band--paper about-backstory">
        <div className="shell">
          <p className="kicker">01 / The Backstory</p>
          <h2>Former athlete. Ex-fatty. Corporate sales. Dad.</h2>
          <div className="about-backstory__grid">
            <div className="about-backstory__copy">
              <p>
                I&apos;m Brian. I&apos;ve been through peak puffy and peak fatty,
                and I chase sub-10% with a wife, kids and a real life attached. I
                know exactly how annoying it is to want to look great and still
                have to function like an adult.
              </p>
              <p>
                I&apos;m a former athlete and a former corporate sales manager who
                hit a point where I wanted to look like I lift again without
                blowing up my schedule or giving up the things that make life
                worth living.
              </p>
              <p>
                I coach the way I train: honest, a little unhinged, dead serious
                about results. I&apos;ll roast the process with you and then hold
                you to it anyway. The Mog Life Manual started as the guide I wrote
                for my coaching clients, and it&apos;s still the way I think about
                training, nutrition and everything in between.
              </p>
            </div>
            <aside className="about-ledger">
              <blockquote>
                <p>“This should be fun.”</p>
                <footer>Brian Sullivan</footer>
              </blockquote>
              <dl>
                {LEDGER.map((item) => (
                  <div key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </div>
      </section>

      <section className="band--white about-coach">
        <div className="shell">
          <p className="kicker">02 / How I Coach</p>
          <h2>Practical over perfect.</h2>
          <p className="about-coach__lead">
            Build a great physique without building your life around it.
            Training, nutrition, recovery and everyday life working together.
          </p>
          <div className="pillar-grid">
            {COACHING_POINTS.map((item) => (
              <article key={item.number}>
                <p className="pillar-grid__num">{item.number}</p>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band--raised about-proof">
        <div className="shell story">
          <div className="compare">
            <figure>
              <div className="shot-frame">
                <img
                  src="/photos/brian-before.jpg"
                  alt="Brian Sullivan before, age 40"
                  width="1110"
                  height="1139"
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
            <p className="kicker kicker--on-dark">03 / Skin in the Game</p>
            <h2>
              I don&apos;t coach theory.
              <span>I coach what actually worked.</span>
            </h2>
            <p>
              This is my own transformation, about 16 months across ages 40 and
              41. I didn&apos;t need a new life. I needed a better way to live
              it.
            </p>
            <a className="btn btn--primary" href="/transformations">
              See client transformations
            </a>
          </div>
        </div>
      </section>

      <section className="band--orange close-band">
        <div className="shell close-band__grid">
          <div>
            <h2>Want to see how I think? Start with the manual.</h2>
            <p>122 pages of practical advice. Originally written for my clients.</p>
          </div>
          <div className="hero__actions">
            <a className="btn btn--ink" href="/manual">
              Get the free manual
            </a>
            <a className="btn btn--outline-ink" href="/coaching#coaching-apply">
              Apply for coaching
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
