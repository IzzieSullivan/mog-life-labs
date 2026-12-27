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

export function trackEvent(name, props = {}) {
  if (typeof name !== 'string' || !name.trim()) return;
  if (typeof window === 'undefined' || typeof window.va !== 'function') return;

  window.va('event', {
    name: name.trim().slice(0, 64),
    data: sanitizeProps(props),
  });
}
