import { useState } from 'react';
import { getManualConfig } from '../data/manualConfig';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ManualCTA() {
  const config = getManualConfig();
  const [email, setEmail] = useState('');
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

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

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = email.trim();

    if (!EMAIL_PATTERN.test(trimmed)) {
      setStatus('error');
      setMessage('Enter a valid email address.');
      return;
    }

    if (config.mode === 'preview') {
      setStatus('preview');
      setMessage('Design preview only. No information is collected.');
      return;
    }

    setStatus('submitting');
    setMessage('');

    try {
      const params = new URLSearchParams(window.location.search);
      const response = await fetch('/api/manual/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          email: trimmed,
          marketingOptIn,
          source: {
            utm_source: params.get('utm_source') || undefined,
            utm_medium: params.get('utm_medium') || undefined,
            utm_campaign: params.get('utm_campaign') || undefined,
          },
          requestId: crypto.randomUUID(),
        }),
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok || !payload.ok) {
        setStatus('error');
        setMessage(
          payload.error ||
            'The manual request could not be completed. Please try again later.'
        );
        return;
      }

      window.location.assign('/manual/thanks');
    } catch {
      setStatus('error');
      setMessage(
        'The manual request could not be completed. Please try again later.'
      );
    }
  }

  const isPreview = config.mode === 'preview';

  return (
    <form
      className="manual-form"
      id="manual-form"
      onSubmit={handleSubmit}
      noValidate
      aria-describedby="manual-form-status"
    >
      {isPreview ? (
        <p className="manual-form__banner" role="status">
          Design preview only. No information is collected. Fulfillment is not
          live yet.
        </p>
      ) : (
        <p className="manual-form__banner">
          We&apos;ll send you the manual and show you a download link. No payment
          required.
        </p>
      )}
      <label htmlFor="manual-email">Your email address</label>
      <input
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
      <button
        className="btn btn--primary"
        type="submit"
        disabled={status === 'submitting'}
      >
        {status === 'submitting' ? 'Sending…' : 'Send me the manual'}
      </button>
      <label className="manual-form__optin">
        <input
          type="checkbox"
          name="marketingOptIn"
          checked={marketingOptIn}
          onChange={(event) => setMarketingOptIn(event.target.checked)}
          disabled={status === 'submitting'}
        />
        I&apos;d also like to receive future Mog Life tips and updates by email.
      </label>
      <p className="manual-form__privacy">
        <a href="/privacy">Privacy draft</a>
        {isPreview ? ' · Design preview only. No information is collected.' : ''}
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
