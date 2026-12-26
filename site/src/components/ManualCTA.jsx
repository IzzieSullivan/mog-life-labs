import { useState } from 'react';
import { getManualConfig } from '../data/manualConfig';
import { trackEvent } from '../utils/analytics';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MANUAL_API_URL = import.meta.env.VITE_MANUAL_API_URL || '/api/manual-download';
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'];
const X_URL = 'https://x.com/MogLifeLabs';

function readManualSource() {
  if (typeof window === 'undefined') return 'manual-page';

  const params = new URLSearchParams(window.location.search);
  const source = {};
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value && value.trim()) {
      source[key] = value.trim().slice(0, 64);
    }
  }
  return Object.keys(source).length ? source : 'manual-page';
}

export default function ManualCTA() {
  const config = getManualConfig();
  const [email, setEmail] = useState('');
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [emailQueued, setEmailQueued] = useState(false);
  const [emailStatus, setEmailStatus] = useState('not_sent');

  if (config.mode === 'gumroad' || config.mode === 'payhip') {
    const cta = config.isPaid ? 'Buy the manual' : 'Get the free manual';
    return (
      <div className="manual-cta" id="manual-form">
        <a className="btn btn--primary" href={config.checkoutUrl}>
          {cta}
        </a>
        <p className="manual-cta__help">
          You&apos;ll be taken to {config.providerLabel} to get your copy.
          {config.isPaid && config.priceLabel ? ` ${config.priceLabel}` : ''}
        </p>
      </div>
    );
  }

  function resetForm() {
    setEmail('');
    setMarketingOptIn(false);
    setWebsite('');
    setStatus('idle');
    setMessage('');
    setDownloadUrl('');
    setEmailQueued(false);
    setEmailStatus('not_sent');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = email.trim();
    trackEvent('manual_cta_click', { path: '/manual' });

    if (!EMAIL_PATTERN.test(trimmed)) {
      setStatus('error');
      setMessage('Enter a valid email address.');
      return;
    }

    setStatus('submitting');
    setMessage('');

    try {
      const source = readManualSource();
      const response = await fetch(MANUAL_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          email: trimmed,
          marketingOptIn,
          source,
          website,
        }),
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok || !payload.ok || !payload.downloadUrl) {
        setStatus('error');
        setMessage(
          payload.error ||
            'The manual request could not be completed. Please try again later.'
        );
        return;
      }

      setDownloadUrl(payload.downloadUrl);
      setEmailQueued(Boolean(payload.emailQueued));
      setEmailStatus(payload.emailStatus === 'accepted' ? 'accepted' : 'not_sent');
      setStatus('success');
      trackEvent('manual_request_success', {
        path: '/manual',
        marketingOptIn,
      });
    } catch {
      setStatus('error');
      setMessage(
        'The manual request could not be completed. Please try again later.'
      );
    }
  }

  if (status === 'success') {
    const emailAccepted = emailStatus === 'accepted' || emailQueued;
    return (
      <div className="manual-form manual-thanks" id="manual-form">
        <p className="kicker">The Mog Life Manual</p>
        <h2>Your copy is ready.</h2>
        <p>Download the PDF now. Keep this page open until the file starts.</p>
        <a
          className="btn btn--primary"
          href={downloadUrl}
          onClick={() => trackEvent('manual_download_click', { path: '/manual' })}
        >
          Download the manual (PDF, ~22 MB)
        </a>
        <p className="manual-form__banner">
          {emailAccepted
            ? 'We sent a copy to your inbox (active for 24 hours). The instant link expires in 15 minutes.'
            : "Your download is ready. We couldn't send the email right now. The instant link expires in 15 minutes."}
        </p>
        <p className="manual-form__share">
          Share this with a guy who would use it.{' '}
          <a href={X_URL} target="_blank" rel="noopener noreferrer">
            Follow on X
          </a>
          {' · '}
          <a href="/coaching">Coaching</a>
        </p>
        <button className="btn btn--outline-dark" type="button" onClick={resetForm}>
          Send to another email
        </button>
      </div>
    );
  }

  return (
    <form
      className="manual-form"
      id="manual-form"
      onSubmit={handleSubmit}
      noValidate
      aria-describedby="manual-form-status"
    >
      <label htmlFor="manual-email">Your email address</label>
      <input
        className="manual-form__field"
        id="manual-email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
        disabled={status === 'submitting'}
      />
      <label className="manual-form__optin" htmlFor="manual-marketing-optin">
        <input
          id="manual-marketing-optin"
          name="marketingOptIn"
          type="checkbox"
          checked={marketingOptIn}
          onChange={(event) => setMarketingOptIn(event.target.checked)}
          disabled={status === 'submitting'}
        />
        <span>I&apos;d also like to receive future Mog Life tips and updates by email.</span>
      </label>
      <div className="manual-form__hp" aria-hidden="true">
        <label htmlFor="manual-website">Website</label>
        <input
          id="manual-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>
      <button
        className="btn btn--primary"
        type="submit"
        disabled={status === 'submitting'}
      >
        {status === 'submitting' ? 'Sending…' : 'Send me the manual'}
      </button>
      <p className="manual-form__help">
        We&apos;ll send you the manual and show you a download link. No payment
        required.
      </p>
      <p className="manual-form__privacy">
        <a href="/privacy">Privacy Policy</a>
      </p>
      <div
        id="manual-form-status"
        className={`manual-form__status${status === 'error' ? ' is-error' : ''}`}
        role={status === 'error' ? 'alert' : 'status'}
        aria-live="polite"
      >
        {message}
      </div>
    </form>
  );
}
