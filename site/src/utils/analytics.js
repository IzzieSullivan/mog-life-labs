const PII_KEY_PATTERN =
  /(email|e-mail|name|firstname|lastname|phone|address|message|goal|handle|password|token)/i;

const ALLOWED_PROP_KEYS = new Set([
  'marketingOptIn',
  'path',
  'source',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'package',
]);

export const GA_MEASUREMENT_ID = 'G-NZH8XNLBJ6';

let lastPagePath = null;
let analyticsInitialized = false;
let spaTrackingEnabled = false;
let originalPushState = null;
let originalReplaceState = null;

function sanitizeProps(props) {
  if (!props || typeof props !== 'object' || Array.isArray(props)) return {};

  const safe = {};
  for (const [key, value] of Object.entries(props)) {
    if (!ALLOWED_PROP_KEYS.has(key) || PII_KEY_PATTERN.test(key)) continue;
    if (typeof value === 'boolean') {
      safe[key] = value;
      continue;
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      safe[key] = value;
      continue;
    }
    if (typeof value === 'string') {
      const trimmed = value.trim().slice(0, 64);
      if (trimmed) safe[key] = trimmed;
    }
  }
  return safe;
}

function isAutomatedTest() {
  if (typeof window !== 'undefined' && window.Cypress) return true;
  return import.meta.env?.MODE === 'test' || Boolean(import.meta.env?.VITEST);
}

function currentPagePath() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  return `${path}${window.location.search}`;
}

function onPopState() {
  trackPageView();
}

export function trackPageView(path) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;

  const pagePath =
    typeof path === 'string' && path.trim() ? path.trim() : currentPagePath();
  if (pagePath === lastPagePath) return;
  lastPagePath = pagePath;

  window.gtag('event', 'page_view', {
    page_path: pagePath.slice(0, 256),
    page_location: window.location.href,
    page_title: document.title,
  });
}

export function watchSpaPageViews() {
  if (typeof window === 'undefined' || spaTrackingEnabled) return;
  spaTrackingEnabled = true;

  originalPushState = window.history.pushState.bind(window.history);
  originalReplaceState = window.history.replaceState.bind(window.history);

  window.history.pushState = function pushState(...args) {
    const result = originalPushState(...args);
    trackPageView();
    return result;
  };
  window.history.replaceState = function replaceState(...args) {
    const result = originalReplaceState(...args);
    trackPageView();
    return result;
  };
  window.addEventListener('popstate', onPopState);
}

export function initGoogleAnalytics() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (analyticsInitialized) return;
  analyticsInitialized = true;
  if (isAutomatedTest()) return;

  watchSpaPageViews();

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }

  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });

  const selector = `script[src="https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}"]`;
  if (!document.querySelector(selector)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);
  }
}

export function trackEvent(name, props = {}) {
  if (typeof name !== 'string' || !name.trim()) return;
  if (typeof window === 'undefined') return;

  const eventName = name.trim().slice(0, 64);
  const data = sanitizeProps(props);

  if (typeof window.va === 'function') {
    window.va('event', {
      name: eventName,
      data,
    });
  }

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, data);
  }
}

export function resetAnalyticsForTests() {
  lastPagePath = null;
  analyticsInitialized = false;
  if (spaTrackingEnabled && originalPushState && originalReplaceState) {
    window.history.pushState = originalPushState;
    window.history.replaceState = originalReplaceState;
    window.removeEventListener('popstate', onPopState);
  }
  spaTrackingEnabled = false;
  originalPushState = null;
  originalReplaceState = null;
}
