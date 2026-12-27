import usePageMeta from '../hooks/usePageMeta';

const COACHING_POINTS = [
  {
    title: 'I do this myself.',
    body: "Bodybuilding is still my hobby. I'm constantly training, learning and refining how I approach it.",
  },
  {
    title: 'I have a life outside the gym.',
    body: "I understand what it's like to have a career, a family and other things you enjoy doing.",
  },
  {
    title: 'This should be fun.',
    body: "Getting in shape shouldn't be something you're miserable doing until you finally reach some imaginary finish line.",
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
            <h1>I got serious about bodybuilding at 40.</h1>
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
        <div className="shell about-backstory__copy">
          <p>
            I&apos;m Brian Sullivan. Former athlete, ex-fatty, husband, dad and
            former corporate sales manager.
          </p>
          <p>
            At 40, I decided I wanted to get legitimately jacked. I had a
            demanding career, a wife, young kids and a life I already enjoyed. I
            wasn&apos;t interested in giving all of that up to become a
            bodybuilder.
          </p>
          <p>
            A lot of what I learned along the way wasn&apos;t about lifting
            weights. It was figuring out how to make the whole thing work.
            Training during my lunch break, finding meals I actually enjoyed,
            getting my sleep sorted out and making bodybuilding something that
            added to my life rather than consuming it.
          </p>
          <p>
            Somewhere along the way, this became my favorite hobby. Eventually,
            it became my business.
          </p>
          <p>Now I help other guys do the same thing.</p>
        </div>
      </section>

      <section className="band--white about-coach">
        <div className="shell">
          <div className="pillar-grid">
            {COACHING_POINTS.map((item) => (
              <article key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band--raised about-proof">
        <div className="shell">
          <h2>It was never just about looking good in the gym.</h2>
          <p className="about-proof__intro">
            I wanted to look good in a T-shirt. Look good dressed up. Feel
            good walking into a room. I wanted the work I put into my
            physique to carry over into the rest of my life.
          </p>
          <div className="about-proof__photos">
            <figure>
              <img
                src="/images/about/brian-before-clothed.webp"
                alt="Brian standing by his truck in a gray T-shirt before his transformation"
                width="900"
                height="1200"
                loading="lazy"
              />
              <figcaption>Before</figcaption>
            </figure>
            <figure>
              <img
                src="/images/about/brian-casual.webp"
                alt="Brian smiling in his kitchen in a black T-shirt after his transformation"
                width="900"
                height="1200"
                loading="lazy"
              />
              <figcaption>After / Casual</figcaption>
            </figure>
            <figure>
              <img
                src="/images/about/brian-dressed-up.webp"
                alt="Brian dressed up in a white button-down shirt after his transformation"
                width="900"
                height="1200"
                loading="lazy"
              />
              <figcaption>After / Dressed up</figcaption>
            </figure>
          </div>
          <p className="story__footnote">
            My own transformation included coaching and pharmacological tools;
            individual results vary.
          </p>
          <a className="btn btn--primary" href="/transformations">
            See client transformations
          </a>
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
