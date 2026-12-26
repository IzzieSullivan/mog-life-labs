import { useState } from 'react';
import { getManualConfig } from '../data/manualConfig';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MANUAL_API_URL = import.meta.env.VITE_MANUAL_API_URL || '/api/manual-download';

export default function ManualCTA() {
  const config = getManualConfig();
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [emailQueued, setEmailQueued] = useState(false);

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
    setFirstName('');
    setEmail('');
    setWebsite('');
    setStatus('idle');
    setMessage('');
    setDownloadUrl('');
    setEmailQueued(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = email.trim();

    if (!EMAIL_PATTERN.test(trimmed)) {
      setStatus('error');
      setMessage('Enter a valid email address.');
      return;
    }

    setStatus('submitting');
    setMessage('');

    try {
      const response = await fetch(MANUAL_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          email: trimmed,
          firstName: firstName.trim(),
          source: 'manual-page',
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
      setStatus('success');
    } catch {
      setStatus('error');
      setMessage(
        'The manual request could not be completed. Please try again later.'
      );
    }
  }

  if (status === 'success') {
    return (
      <div className="manual-form manual-thanks" id="manual-form">
        <p className="kicker">The Mog Life Manual</p>
        <h2>Your copy is ready.</h2>
        <p>Download the PDF now. Keep this page open until the file starts.</p>
        <a className="btn btn--primary" href={downloadUrl}>
          Download the manual
        </a>
        <p className="manual-form__banner">
          The instant link expires in 15 minutes.
          {emailQueued
            ? ' The emailed link stays active for 24 hours.'
            : ''}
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
      <label htmlFor="manual-first-name">First name</label>
      <input
        className="manual-form__field"
        id="manual-first-name"
        name="firstName"
        type="text"
        autoComplete="given-name"
        placeholder="Your name"
        value={firstName}
        onChange={(event) => setFirstName(event.target.value)}
        disabled={status === 'submitting'}
      />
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
      <p className="manual-form__privacy">
        <a href="/privacy">Privacy draft</a>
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
