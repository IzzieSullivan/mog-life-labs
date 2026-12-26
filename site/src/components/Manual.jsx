import ManualCTA from './ManualCTA';
import ManualPreviewGrid from './ManualPreviewGrid';
import usePageMeta from '../hooks/usePageMeta';
import { getManualConfig, MANUAL_LANDING_PREVIEWS } from '../data/manualConfig';

const TOPICS = [
  'Training',
  'Food',
  'Tracking',
  'Recovery',
  'Walking',
  'Advanced tools and health context',
  'Check-ins and coaching',
];

export default function Manual() {
  const config = getManualConfig();

  usePageMeta({
    title: 'The Mog Life Manual | Mog Life Labs',
    description:
      'The practical reference for training, nutrition, recovery and everything in between. Written by Brian Sullivan.',
    canonical: 'https://www.moglifelabs.com/manual',
  });

  const faqs = [
    {
      q: 'What is The Mog Life Manual?',
      a: 'A 122-page digital reference I originally wrote for coaching clients. It covers the practical pieces around training, food, tracking, recovery and daily life.',
    },
    {
      q: 'What file type is it?',
      a: 'A digital PDF.',
    },
    {
      q: 'Who is it for?',
      a: 'Adult men who want a useful reference they can dip into, whether they already have a plan or are putting one together.',
    },
    {
      q: 'Do I need a coach?',
      a: 'No. The manual is meant to complement a plan. Coaching is there if you want help building and adjusting the plan itself.',
    },
    {
      q: 'Do I need to be a client?',
      a: 'No. You do not need to be a current or former coaching client to get the manual.',
    },
    {
      q: 'How does delivery work?',
      a:
        config.mode === 'gumroad' || config.mode === 'payhip'
          ? `You will be taken to ${config.providerLabel} to get your copy. This site does not collect a second email before checkout.`
          : config.mode === 'direct'
            ? 'Enter your email on this page. You will get a download link on the confirmation page, and we will also send the manual by email when delivery is configured.'
            : 'This page is in design preview while fulfillment is being chosen. No email is collected and no file is sent yet.',
    },
  ];

  return (
    <>
      <section className="band--dark manual-hero">
        <div className="shell manual-hero__grid">
          <div className="manual-hero__visual">
            <div className="book-stage book-stage--manual">
              <img
                className="manual-hero__page"
                src="/manual-preview/kitchen-scale.jpg"
                alt="Sample interior page from The Mog Life Manual on using a kitchen scale"
                width="749"
                height="983"
              />
              <img
                className="manual-hero__cover"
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
          <div className="manual-hero__copy">
            <p className="kicker kicker--on-dark">The Mog Life Manual</p>
            <h1>
              What your training and nutrition plan{' '}
              <span>doesn&apos;t tell you.</span>
            </h1>
            <p>
              I started writing this for my coaching clients. One thing led to
              another. Now it&apos;s 122 pages of useful ideas, practical
              explanations, recipes and things I&apos;ve learned along the way.
            </p>
            <p className="manual-hero__details">
              122 pages · Digital PDF ·{' '}
              {config.isPaid ? config.priceLabel || 'Paid edition' : 'Free launch edition'}
            </p>
            <ManualCTA />
          </div>
        </div>
      </section>

      <section className="band--paper">
        <div className="shell">
          <p className="kicker">Real pages from the manual</p>
          <div className="section-intro">
            <h2>Not another five-page ebook.</h2>
            <p>
              Dip into whatever interests you. Keep it as a reference. You
              don&apos;t need to read it cover to cover.
            </p>
          </div>
          <ManualPreviewGrid items={MANUAL_LANDING_PREVIEWS} showCaptions={false} />
        </div>
      </section>

      <section className="band--white">
        <div className="shell">
          <p className="kicker">What&apos;s inside</p>
          <h2>Questions</h2>
          <ul className="topic-list">
            {TOPICS.map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>
          <div className="faq">
            {faqs.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="band--orange close-band">
        <div className="shell close-band__grid">
          <div>
            <h2>Already have a plan? Good.</h2>
            <p>
              This manual isn&apos;t a personalized protocol. It&apos;s the
              missing pieces between having a plan and making it work. If you
              want help with the plan itself, that&apos;s what my coaching is
              for.
            </p>
          </div>
          <a className="btn btn--ink" href="/coaching">
            Explore coaching
          </a>
        </div>
      </section>
    </>
  );
}
