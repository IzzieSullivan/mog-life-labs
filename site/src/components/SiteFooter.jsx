export default function SiteFooter() {
  return (
    <footer className="site-footer band--dark">
      <div className="shell site-footer__grid">
        <div>
          <a className="site-logo site-logo--footer" href="/" aria-label="Mog Life Labs home">
            <img
              src="/brand/mog_life_wordmark_color_dark.svg"
              alt="Mog Life Labs"
              width="180"
              height="49"
            />
          </a>
          <p className="site-footer__tagline">
            Physique coaching and a practical manual for normal dudes.
          </p>
        </div>
        <nav className="site-footer__nav" aria-label="Footer">
          <a href="/manual">The Manual</a>
          <a href="/coaching">Coaching</a>
          <a href="/transformations">Transformations</a>
          <a href="/#coach">About Brian</a>
          <a href="/the-stack">The Stack</a>
          <a href="/privacy">Privacy</a>
        </nav>
        <div className="site-footer__socials">
          <a
            href="https://x.com/MogLifeLabs"
            target="_blank"
            rel="noopener noreferrer"
          >
            X / @MogLifeLabs
          </a>
          <a
            href="https://www.instagram.com/moglifelabs/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </a>
        </div>
      </div>
      <div className="shell legal">
        <p>
          By submitting this site&apos;s application form, you agree that MOG
          LIFE LABS may use the information you provide to respond to your
          inquiry. We do not sell your personal information.
        </p>
        <p>
          Coaching content is for educational purposes only and is not medical
          advice. Consult a qualified healthcare professional before beginning
          a new fitness, nutrition, or supplementation program. Individual
          results vary.
        </p>
        <p>
          I earn a commission if you purchase through some of these links/codes.
          See <a href="/the-stack">The Stack</a> for the full affiliate disclosure.
        </p>
        <div className="legal__bottom">
          <span>© 2026 MOG LIFE LABS. All rights reserved.</span>
          <span>Results vary. Effort doesn&apos;t.</span>
        </div>
      </div>
    </footer>
  );
}
