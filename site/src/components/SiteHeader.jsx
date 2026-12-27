import { useEffect, useRef, useState } from 'react';

import { trackEvent } from '../utils/analytics';

const LINKS = [
  { href: '/manual', label: 'The Manual', page: true },
  { href: '/coaching', label: 'Coaching', page: true },
  { href: '/transformations', label: 'Transformations', page: true },
  { href: '/about', label: 'About Brian', page: true },
  { href: '/the-stack', label: 'The Stack', page: true },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const toggleRef = useRef(null);
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const isHomePage = path === '/';

  useEffect(() => {
    if (!open) return undefined;

    const menu = menuRef.current;
    const firstLink = menu?.querySelector('a');
    const focusFrame = window.requestAnimationFrame(() => firstLink?.focus());

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }

      if (event.key !== 'Tab' || !window.matchMedia('(max-width: 960px)').matches) {
        return;
      }

      const focusable = [...menu.querySelectorAll('a, button')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <header className="site-header band--dark">
      <div className="shell site-header__inner">
        <a className="site-logo" href="/" aria-label="Mog Life Labs home">
          <img
            src="/brand/mog_life_wordmark_color_dark.svg"
            alt="Mog Life Labs"
            width="198"
            height="54"
          />
        </a>
        <button
          ref={toggleRef}
          type="button"
          className="nav__toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="primary-menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
        <nav
          id="primary-menu"
          ref={menuRef}
          className={`nav__links${open ? ' is-open' : ''}`}
          aria-label="Primary navigation"
        >
          {LINKS.map((link) => {
            const href = link.page || isHomePage ? link.href : `/${link.href}`;
            const current =
              link.page && path.startsWith(link.href) ? 'page' : undefined;

            return (
              <a
                key={link.href}
                href={href}
                className="nav__link"
                aria-current={current}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </a>
            );
          })}
          <a
            href="/coaching#mog-life-complete"
            className="btn btn--outline btn--nav"
            onClick={() => {
              setOpen(false);
              trackEvent('coaching_cta_click', { path: window.location.pathname });
            }}
          >
            Get Started
          </a>
        </nav>
      </div>
    </header>
  );
}
