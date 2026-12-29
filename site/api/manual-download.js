import dnsPromises from 'node:dns/promises';
import { deliverManualLead } from './_lib/brevo.js';
import { createManualStableEmailDownloadLink } from './_lib/manualEmailToken.js';
import {
  createManualDownloadLink,
  createManualEmailDownloadLink,
} from './_lib/r2SignedUrl.js';

const MAX_BODY_BYTES = 4096;
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DNS_TIMEOUT_MS = 1500;
const MAIL_DOMAIN_ERROR = "That email domain can't receive mail. Check for a typo.";
const DEFINITIVE_DNS_MISSES = new Set(['ENOTFOUND', 'ENODATA']);

const hits = new Map();

function readEnv(env, name) {
  const value = env?.[name];
  return typeof value === 'string' ? value.trim() : '';
}

function json(res, status, payload, extraHeaders = {}) {
  res.setHeader('Cache-Control', 'no-store');
  Object.entries(extraHeaders).forEach(([key, value]) => {
    res.setHeader(key, value);
  });
  return res.status(status).json(payload);
}

function getHeader(req, name) {
  const headers = req.headers || {};
  const direct = headers[name] || headers[name.toLowerCase()];
  return typeof direct === 'string' ? direct : '';
}

function getClientIp(req) {
  const forwarded = getHeader(req, 'x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress || req.connection?.remoteAddress || 'unknown';
}

function vercelHttpsOrigin(value) {
  if (!value) return '';
  return value.startsWith('http') ? value : `https://${value}`;
}

function allowedOrigins(env) {
  const configured = readEnv(env, 'ALLOWED_ORIGINS');
  if (configured) {
    return configured.split(',').map((value) => value.trim()).filter(Boolean);
  }

  const origins = [
    'https://moglifelabs.com',
    'https://www.moglifelabs.com',
  ];
  const vercelUrl = vercelHttpsOrigin(readEnv(env, 'VERCEL_URL'));
  const vercelBranchUrl = vercelHttpsOrigin(readEnv(env, 'VERCEL_BRANCH_URL'));
  if (vercelUrl) origins.push(vercelUrl);
  if (vercelBranchUrl) origins.push(vercelBranchUrl);

  return origins;
}

function requestHosts(req) {
  return [getHeader(req, 'host'), getHeader(req, 'x-forwarded-host')]
    .flatMap((value) => value.split(','))
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
}

function isLocalDevOrigin(origin) {
  try {
    const url = new URL(origin);
    return (
      url.protocol === 'http:' &&
      (url.hostname === 'localhost' || url.hostname === '127.0.0.1')
    );
  } catch {
    return false;
  }
}

function isPreviewSameOrigin(origin, req) {
  try {
    const url = new URL(origin);
    if (url.protocol !== 'https:' || !url.hostname.endsWith('.vercel.app')) {
      return false;
    }
    return requestHosts(req).some((host) => origin === `https://${host}`);
  } catch {
    return false;
  }
}

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'];

function sanitizeSource(source) {
  if (typeof source === 'string') {
    const trimmed = source.trim().slice(0, 64);
    return trimmed || 'manual-page';
  }

  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    return 'manual-page';
  }

  const cleaned = {};
  for (const key of UTM_KEYS) {
    if (typeof source[key] === 'string' && source[key].trim()) {
      cleaned[key] = source[key].trim().slice(0, 64);
    }
  }
  return Object.keys(cleaned).length ? cleaned : 'manual-page';
}

function originAllowed(origin, env, req) {
  if (!origin) return false;
  if (allowedOrigins(env).includes(origin)) return true;
  if (readEnv(env, 'ALLOWED_ORIGINS')) return false;

  const vercelEnv = readEnv(env, 'VERCEL_ENV');
  if (vercelEnv === 'production') return false;
  if (isLocalDevOrigin(origin)) return true;
  return isPreviewSameOrigin(origin, req);
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    const raw = JSON.stringify(req.body);
    return { raw, body: req.body, bytes: Buffer.byteLength(raw) };
  }

  if (typeof req.body === 'string') {
    return {
      raw: req.body,
      body: JSON.parse(req.body || '{}'),
      bytes: Buffer.byteLength(req.body),
    };
  }

  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    bytes += buffer.length;
    if (bytes > MAX_BODY_BYTES) {
      return { tooLarge: true, bytes };
    }
    chunks.push(buffer);
  }

  const raw = Buffer.concat(chunks).toString('utf8');
  return { raw, body: raw ? JSON.parse(raw) : {}, bytes };
}

function rateLimit(ip, now = Date.now()) {
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (hits.get(ip) || []).filter((stamp) => stamp > windowStart);
  if (recent.length >= RATE_LIMIT_MAX) {
    const retryAfter = Math.max(1, Math.ceil((recent[0] + RATE_LIMIT_WINDOW_MS - now) / 1000));
    hits.set(ip, recent);
    return { limited: true, retryAfter };
  }
  recent.push(now);
  hits.set(ip, recent);
  return { limited: false };
}

export function resetRateLimitForTests() {
  hits.clear();
}

function dnsErrorCode(error) {
  return typeof error?.code === 'string' ? error.code : '';
}

function withDnsTimeout(promise, timeoutMs) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error('DNS lookup timed out');
      error.code = 'ETIMEOUT';
      reject(error);
    }, timeoutMs);
  });

  return Promise.race([promise, timeout]).finally(() => {
    clearTimeout(timer);
  });
}

function mxExchange(record) {
  return typeof record?.exchange === 'string' ? record.exchange.trim() : '';
}

function hasDeliverableMx(records) {
  return (
    Array.isArray(records) &&
    records.some((record) => {
      const exchange = mxExchange(record);
      return Boolean(exchange) && exchange !== '.';
    })
  );
}

function isNullMxOnly(records) {
  return (
    Array.isArray(records) &&
    records.length > 0 &&
    records.every((record) => {
      const exchange = mxExchange(record);
      return !exchange || exchange === '.';
    })
  );
}

async function lookupAddresses(dns, domain, timeoutMs) {
  const lookups = await Promise.allSettled([
    withDnsTimeout(dns.resolve4(domain), timeoutMs),
    withDnsTimeout(dns.resolve6(domain), timeoutMs),
  ]);

  let sawTransient = false;
  for (const lookup of lookups) {
    if (lookup.status === 'fulfilled' && Array.isArray(lookup.value) && lookup.value.length > 0) {
      return { ok: true };
    }
    if (lookup.status === 'rejected' && !DEFINITIVE_DNS_MISSES.has(dnsErrorCode(lookup.reason))) {
      sawTransient = true;
    }
  }

  return sawTransient ? { ok: true } : { ok: false };
}

async function emailDomainCanReceiveMail(email, dns, timeoutMs = DNS_TIMEOUT_MS) {
  const domain = email.slice(email.lastIndexOf('@') + 1).toLowerCase();

  try {
    const records = await withDnsTimeout(dns.resolveMx(domain), timeoutMs);
    if (hasDeliverableMx(records)) return { ok: true };
    if (isNullMxOnly(records)) return { ok: false };
    return lookupAddresses(dns, domain, timeoutMs);
  } catch (error) {
    const code = dnsErrorCode(error);
    if (code === 'ENOTFOUND') return { ok: false };
    if (code === 'ENODATA') return lookupAddresses(dns, domain, timeoutMs);
    return { ok: true };
  }
}

async function verifyTurnstile(token, ip, env, fetchImpl) {
  const secret = readEnv(env, 'TURNSTILE_SECRET_KEY');
  if (!secret) return true;
  if (!token) return false;

  const body = new URLSearchParams({
    secret,
    response: token,
  });
  if (ip && ip !== 'unknown') body.set('remoteip', ip);

  const response = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const payload = await response.json().catch(() => ({}));
  return Boolean(payload.success);
}

export default async function handler(req, res, options = {}) {
  const env = options.env || process.env;
  const fetchImpl = options.fetchImpl || fetch;
  const dns = options.dns || dnsPromises;
  const dnsTimeoutMs = Number.isFinite(options.dnsTimeoutMs)
    ? options.dnsTimeoutMs
    : DNS_TIMEOUT_MS;

  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return json(res, 405, { ok: false, error: 'Method not allowed.' }, { Allow: 'POST' });
  }

  const contentLength = Number.parseInt(getHeader(req, 'content-length'), 10);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return json(res, 413, { ok: false, error: 'Request is too large.' });
  }

  let parsed;
  try {
    parsed = await readBody(req);
  } catch {
    return json(res, 400, { ok: false, error: 'Invalid request.' });
  }

  if (parsed.tooLarge || parsed.bytes > MAX_BODY_BYTES) {
    return json(res, 413, { ok: false, error: 'Request is too large.' });
  }

  const origin = getHeader(req, 'origin');
  if (!originAllowed(origin, env, req)) {
    return json(res, 403, { ok: false, error: 'Origin is not allowed.' });
  }

  const body = parsed.body || {};
  if (typeof body.website === 'string' && body.website.trim()) {
    return json(res, 400, { ok: false, error: 'Invalid request.' });
  }

  const ip = getClientIp(req);
  const limit = rateLimit(ip);
  if (limit.limited) {
    return json(
      res,
      429,
      { ok: false, error: 'Too many requests. Please try again later.' },
      { 'Retry-After': String(limit.retryAfter) }
    );
  }

  const turnstileOk = await verifyTurnstile(body.turnstileToken, ip, env, fetchImpl);
  if (!turnstileOk) {
    return json(res, 403, { ok: false, error: 'Verification failed.' });
  }

  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const marketingOptIn = body.marketingOptIn === true;
  const source = sanitizeSource(body.source);

  if (!EMAIL_PATTERN.test(email)) {
    return json(res, 400, { ok: false, error: 'Enter a valid email address.' });
  }

  const mailDomain = await emailDomainCanReceiveMail(email, dns, dnsTimeoutMs);
  if (!mailDomain.ok) {
    return json(res, 400, { ok: false, error: MAIL_DOMAIN_ERROR });
  }

  let instant;
  let emailed;
  try {
    instant = createManualDownloadLink(env);
    emailed =
      createManualStableEmailDownloadLink(env, { origin }) ||
      createManualEmailDownloadLink(env);
  } catch (error) {
    if (error.code === 'R2_UNCONFIGURED') {
      return json(res, 503, {
        ok: false,
        error: 'Manual delivery is not configured yet.',
      });
    }
    return json(res, 500, { ok: false, error: 'The manual request could not be completed.' });
  }

  let emailQueued = false;
  let emailStatus = 'not_sent';
  let marketingState = marketingOptIn ? 'not_confirmed' : 'not_requested';
  try {
    const delivery = await deliverManualLead(
      { email, downloadUrl: emailed.url, marketingOptIn, source },
      env,
      fetchImpl
    );
    emailQueued = Boolean(delivery.emailQueued);
    emailStatus = delivery.emailStatus === 'accepted' ? 'accepted' : 'not_sent';
    marketingState = delivery.marketingState || marketingState;
  } catch {
    emailQueued = false;
    emailStatus = 'not_sent';
  }

  return json(res, 200, {
    ok: true,
    downloadUrl: instant.url,
    expiresIn: instant.expiresIn,
    emailExpiresIn: emailed.expiresIn,
    emailQueued,
    emailStatus,
    marketingState,
  });
}
