import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const TOKEN_VERSION = 'v1';
const TOKEN_SECRET_ENV = 'MANUAL_DOWNLOAD_TOKEN_SECRET';

function readEnv(env, name) {
  const value = env?.[name];
  return typeof value === 'string' ? value.trim() : '';
}

function signPayload(secret, payload) {
  return createHmac('sha256', secret).update(payload, 'utf8').digest();
}

function decodeBase64Url(value) {
  if (typeof value !== 'string' || !value) return null;
  try {
    const decoded = Buffer.from(value, 'base64url');
    if (!decoded.length) return null;
    if (decoded.toString('base64url') !== value) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function getManualDownloadTokenSecret(env = process.env) {
  return readEnv(env, TOKEN_SECRET_ENV);
}

export function createManualEmailToken(secret) {
  const nonce = randomBytes(16).toString('base64url');
  const payload = `${TOKEN_VERSION}.${nonce}`;
  const signature = signPayload(secret, payload).toString('base64url');
  return `${payload}.${signature}`;
}

export function verifyManualEmailToken(token, secret) {
  if (typeof token !== 'string' || !token || typeof secret !== 'string' || !secret) {
    return false;
  }

  const parts = token.split('.');
  if (parts.length !== 3) return false;

  const [version, nonce, signature] = parts;
  if (version !== TOKEN_VERSION || !nonce || !signature) return false;
  if (!decodeBase64Url(nonce)) return false;

  const actual = decodeBase64Url(signature);
  if (!actual) return false;

  const expected = signPayload(secret, `${version}.${nonce}`);
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

export function createManualStableEmailDownloadLink(env = process.env, { origin } = {}) {
  const secret = getManualDownloadTokenSecret(env);
  if (!secret) return null;

  const base = typeof origin === 'string' ? origin.trim().replace(/\/+$/, '') : '';
  if (!base) return null;

  const token = createManualEmailToken(secret);
  return {
    url: `${base}/api/manual-file?t=${encodeURIComponent(token)}`,
    expiresIn: null,
  };
}
