import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  GA_MEASUREMENT_ID,
  initGoogleAnalytics,
  resetAnalyticsForTests,
  trackEvent,
  trackPageView,
  watchSpaPageViews,
} from './analytics';

describe('trackEvent', () => {
  afterEach(() => {
    delete window.va;
    delete window.gtag;
    resetAnalyticsForTests();
  });

  it('no-ops when analytics is not loaded', () => {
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

  it('forwards sanitized events to GA4 without PII', () => {
    window.gtag = vi.fn();

    trackEvent('manual_request_success', {
      marketingOptIn: true,
      path: '/manual',
      email: 'brian@example.com',
      firstName: 'Brian',
      message: 'Please call me',
      utm_source: 'x',
      package: 'complete',
    });

    expect(window.gtag).toHaveBeenCalledWith('event', 'manual_request_success', {
      marketingOptIn: true,
      path: '/manual',
      utm_source: 'x',
      package: 'complete',
    });
    expect(JSON.stringify(window.gtag.mock.calls)).not.toMatch(
      /brian@example.com|Brian|Please call me/i
    );
  });

  it('keeps Vercel Analytics forwarding when GA4 is also present', () => {
    window.va = vi.fn();
    window.gtag = vi.fn();

    trackEvent('coaching_cta_click', { path: '/coaching' });

    expect(window.va).toHaveBeenCalledWith('event', {
      name: 'coaching_cta_click',
      data: { path: '/coaching' },
    });
    expect(window.gtag).toHaveBeenCalledWith('event', 'coaching_cta_click', {
      path: '/coaching',
    });
  });
});

describe('GA4 page views', () => {
  beforeEach(() => {
    window.gtag = vi.fn();
    window.history.pushState({}, '', '/');
    document.title = 'Mog Life Labs — Physique Coaching';
  });

  afterEach(() => {
    delete window.gtag;
    resetAnalyticsForTests();
    window.history.pushState({}, '', '/');
  });

  it('sends a page_view for the current path', () => {
    trackPageView();

    expect(window.gtag).toHaveBeenCalledTimes(1);
    expect(window.gtag).toHaveBeenCalledWith(
      'event',
      'page_view',
      expect.objectContaining({
        page_path: '/',
        page_title: 'Mog Life Labs — Physique Coaching',
      })
    );
  });

  it('does not double-count the same path', () => {
    trackPageView('/');
    trackPageView('/');

    expect(window.gtag).toHaveBeenCalledTimes(1);
  });

  it('tracks SPA route transitions as page_view events', () => {
    watchSpaPageViews();
    trackPageView('/');

    window.history.pushState({}, '', '/coaching');
    window.history.pushState({}, '', '/manual');
    window.history.pushState({}, '', '/the-stack');
    window.history.pushState({}, '', '/start');
    window.history.pushState({}, '', '/transformations');
    window.history.pushState({}, '', '/privacy');

    const pagePaths = window.gtag.mock.calls
      .filter((call) => call[0] === 'event' && call[1] === 'page_view')
      .map((call) => call[2].page_path);

    expect(pagePaths).toEqual([
      '/',
      '/coaching',
      '/manual',
      '/the-stack',
      '/start',
      '/transformations',
      '/privacy',
    ]);
  });

  it('tracks browser back/forward navigation', () => {
    watchSpaPageViews();
    trackPageView('/');
    window.history.pushState({}, '', '/coaching');

    History.prototype.pushState.call(window.history, {}, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate'));

    const pagePaths = window.gtag.mock.calls
      .filter((call) => call[0] === 'event' && call[1] === 'page_view')
      .map((call) => call[2].page_path);

    expect(pagePaths).toEqual(['/', '/coaching', '/']);
  });

  it('does not load the GA4 script during unit tests', () => {
    initGoogleAnalytics();

    expect(
      document.querySelector(
        `script[src="https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}"]`
      )
    ).toBeNull();
  });
});
