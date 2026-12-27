import { afterEach, describe, expect, it, vi } from 'vitest';
import { trackEvent } from './analytics';

describe('trackEvent', () => {
  afterEach(() => {
    delete window.va;
  });

  it('no-ops when Vercel Analytics is not loaded', () => {
    expect(() => trackEvent('manual_cta_click', { path: '/manual' })).not.toThrow();
  });

  it('forwards only whitelisted non-PII properties', () => {
    window.va = vi.fn();

    trackEvent('manual_request_success', {
      marketingOptIn: true,
      path: '/manual',
      email: 'brian@example.com',
      firstName: 'Brian',
      utm_source: 'x',
      package: 'complete',
    });

    expect(window.va).toHaveBeenCalledWith('event', {
      name: 'manual_request_success',
      data: {
        marketingOptIn: true,
        path: '/manual',
        utm_source: 'x',
        package: 'complete',
      },
    });
  });
});
