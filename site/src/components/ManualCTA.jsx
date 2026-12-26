import { useState } from 'react';
import { getManualConfig } from '../data/manualConfig';
import { trackEvent } from '../utils/analytics';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MANUAL_API_URL = import.meta.env.VITE_MANUAL_API_URL || '/api/manual-download';
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'];
const MANUAL_SHARE_URL = 'https://www.moglifelabs.com/manual';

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
  const [copied, setCopied] = useState(false);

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
    setCopied(false);
  }

  async function copyManualLink() {
    await navigator.clipboard.writeText(MANUAL_SHARE_URL);
    setCopied(true);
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

      const accepted = payload.emailStatus === 'accepted' || payload.emailQueued === true;
      setDownloadUrl(payload.downloadUrl);
      setEmailQueued(Boolean(payload.emailQueued));
      setEmailStatus(accepted ? 'accepted' : 'not_sent');

      if (!accepted) {
        setStatus('error');
        setMessage(
          payload.downloadUrl
            ? "Your download is ready, but the email could not be sent right now. Please try again."
            : 'The manual request could not be completed. Please try again later.'
        );
        return;
      }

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

  if (status === 'success' && (emailStatus === 'accepted' || emailQueued)) {
    return (
      <div className="manual-form manual-thanks" id="manual-form">
        <p className="kicker">The Mog Life Manual</p>
        <h2>Check your inbox.</h2>
        <p>
          Your copy of The Mog Life Manual is on its way. I hope you get
          something out of it.
        </p>
        <a
          className="btn btn--primary"
          href={downloadUrl}
          onClick={() => trackEvent('manual_download_click', { path: '/manual' })}
        >
          Download the manual (PDF, ~22 MB)
        </a>
        <p className="manual-form__share">
          <strong>Know a guy who could use this?</strong> Send him the link.
          I&apos;d like to get this into as many hands as possible while the
          launch edition is free.
        </p>
        <button className="btn btn--outline-dark" type="button" onClick={copyManualLink}>
          {copied ? 'Link copied' : 'Copy manual link'}
        </button>
        <p className="manual-form__share">
          Interested in working with me?{' '}
          <a href="/coaching">Explore coaching</a>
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
      {status === 'error' && downloadUrl ? (
        <a
          className="btn btn--primary"
          href={downloadUrl}
          onClick={() => trackEvent('manual_download_click', { path: '/manual' })}
        >
          Download the manual (PDF, ~22 MB)
        </a>
      ) : null}
    </form>
  );
}
