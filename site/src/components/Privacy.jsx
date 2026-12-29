import usePageMeta from '../hooks/usePageMeta';

const CONTACT_PLACEHOLDER = '[Business privacy email — confirm before launch]';

export default function Privacy() {
  usePageMeta({
    title: 'Privacy Policy | Mog Life Labs',
    description:
      'What Mog Life Labs collects when you download The Mog Life Manual or apply for coaching, which services handle that information, and how to unsubscribe or ask for deletion.',
    canonical: 'https://www.moglifelabs.com/privacy',
    robots: 'noindex, nofollow',
  });

  return (
    <>
      <section className="band--dark privacy-hero">
        <div className="shell privacy-hero__grid">
          <div>
            <p className="kicker kicker--on-dark">Legal &amp; Data</p>
            <h1>Privacy Policy.</h1>
            <p className="privacy-hero__lead">
              This page explains, in plain language, what Mog Life Labs collects
              when you download The Mog Life Manual or apply for coaching, which
              services handle that information, and how to unsubscribe or ask for
              your information to be deleted.
            </p>
          </div>
          <aside className="privacy-ledger" aria-label="Privacy page details">
            <dl>
              <div>
                <dt>Site</dt>
                <dd>moglifelabs.com</dd>
              </div>
              <div>
                <dt>Operator</dt>
                <dd>Mog Life Labs / Brian Sullivan</dd>
              </div>
              <div>
                <dt>Contact</dt>
                <dd>{CONTACT_PLACEHOLDER}</dd>
              </div>
              <div>
                <dt>Last updated</dt>
                <dd>December 26, 2026</dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      <section className="band--paper privacy-collect">
        <div className="shell">
          <p className="kicker">01 / What we collect &amp; why</p>
          <h2>What you give us, and what it&apos;s for.</h2>
          <div className="privacy-collect__grid">
            <article>
              <h3>The Mog Life Manual (/manual)</h3>
              <p>
                Your <strong>email address</strong> (required) and an{' '}
                <strong>optional marketing opt-in preference</strong>, used to
                deliver <em>The Mog Life Manual</em> PDF and — only if you opt in
                — send occasional updates from Mog Life Labs.
              </p>
            </article>
            <article>
              <h3>Coaching inquiries (/coaching &amp; /start)</h3>
              <p>
                The training, goals, and contact details you submit through our
                coaching form (via <strong>Formspree</strong>), plus any details
                you share if you optionally book an intro call through{' '}
                <strong>Calendly</strong>.
              </p>
            </article>
          </div>

          <p className="kicker">02 / Service providers we use</p>
          <h2>Who helps run the site.</h2>
          <ul className="privacy-providers">
            <li>
              <strong>Brevo:</strong> Transactional manual delivery emails and,
              only if you opt in, marketing list management.
            </li>
            <li>
              <strong>Cloudflare R2:</strong> Private hosting for{' '}
              <em>The Mog Life Manual</em> PDF using short-lived signed download
              links (15 minutes on the page; emailed links do not expire).
            </li>
            <li>
              <strong>Vercel:</strong> Website hosting and infrastructure.
            </li>
            <li>
              <strong>Formspree:</strong> Coaching inquiry form submission
              handling.
            </li>
            <li>
              <strong>Calendly:</strong> Optional call scheduling if you book a
              call.
            </li>
            <li>
              <strong>Cloudflare Turnstile (if enabled):</strong> Optional bot
              and spam protection on forms.
            </li>
          </ul>
        </div>
      </section>

      <section className="band--white privacy-choices">
        <div className="shell privacy-grid">
          <article>
            <p className="kicker">03 / Your choices</p>
            <h2>Unsubscribe, retention &amp; deletion</h2>
            <p>
              Any marketing email sent through Brevo includes a one-click
              unsubscribe link. To ask what information we have, or to request
              deletion of your email or coaching inquiry, email{' '}
              {CONTACT_PLACEHOLDER}.
            </p>
          </article>
          <article>
            <p className="kicker">04 / Tracking</p>
            <h2>Analytics &amp; tracking</h2>
            <p>
              We do not run third-party advertising pixels, sell your personal
              information, or put personally identifiable information (PII) into
              site analytics.
            </p>
          </article>
          <article>
            <p className="kicker">05 / Partner links</p>
            <h2>Affiliate &amp; partner links (/the-stack)</h2>
            <p>
              Some links on <a href="/the-stack">/the-stack</a> are affiliate or
              partner links. If you click through to a third-party retailer or
              brand, that site&apos;s own privacy policy applies once you leave{' '}
              <code>moglifelabs.com</code>.
            </p>
          </article>
          <article>
            <p className="kicker">06 / Updates</p>
            <h2>Updates &amp; contact</h2>
            <p>
              If we change how we handle data or add new tools, we&apos;ll update
              this page and its effective date.
            </p>
          </article>
        </div>
      </section>

      <section className="band--orange close-band">
        <div className="shell close-band__grid">
          <div>
            <h2>Questions about your data?</h2>
            <p>Head back to the manual or reach out once our contact email is live.</p>
          </div>
          <a className="btn btn--ink" href="/manual">
            Back to the manual
          </a>
        </div>
      </section>
    </>
  );
}
