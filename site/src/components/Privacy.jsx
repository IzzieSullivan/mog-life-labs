import usePageMeta from '../hooks/usePageMeta';

export default function Privacy() {
  usePageMeta({
    title: 'Privacy draft | Mog Life Labs',
    description:
      'Draft privacy notes for Mog Life Labs coaching inquiries and manual requests.',
    canonical: 'https://www.moglifelabs.com/privacy',
    robots: 'noindex, nofollow',
  });

  return (
    <section className="band--paper privacy">
      <div className="shell prose">
        <p className="kicker">Draft for owner review</p>
        <h1>Privacy</h1>
        <p>
          This is a draft privacy note for Izzie and Brian to review before
          launch. It is not a finished legal policy.
        </p>
        <h2>Who operates this site</h2>
        <p>
          This site is operated by Mog Life Labs / Brian Sullivan. Public
          contact currently happens through the coaching application form and
          the existing social accounts linked in the footer.
        </p>
        <h2>Coaching applications</h2>
        <p>
          The coaching application collects the details you enter, including
          name, email, preferred contact method, goals and your message. Those
          submissions are sent through Formspree so Brian can reply. The
          information is used to respond to your inquiry. We do not sell your
          personal information.
        </p>
        <h2>Manual requests</h2>
        <p>
          The public manual page is currently in preview mode. Preview
          submissions are not collected. If direct delivery is approved later,
          a manual request would collect an email address and an optional
          marketing checkbox. Delivery email and optional updates would be
          separate. Marketing would only happen with affirmative consent, and
          unsubscribe would be honored.
        </p>
        <h2>Analytics and retention</h2>
        <p>
          This draft does not add advertising trackers. Retention, deletion and
          the final contact method for privacy requests still need owner
          confirmation before email collection goes live.
        </p>
      </div>
    </section>
  );
}
