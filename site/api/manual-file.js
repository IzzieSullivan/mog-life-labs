import { createManualDownloadLink } from './_lib/r2SignedUrl.js';
import {
  getManualDownloadTokenSecret,
  verifyManualEmailToken,
} from './_lib/manualEmailToken.js';

function queryToken(req) {
  if (typeof req.query?.t === 'string') return req.query.t;
  if (Array.isArray(req.query?.t) && typeof req.query.t[0] === 'string') {
    return req.query.t[0];
  }

  const rawUrl = typeof req.url === 'string' ? req.url : '';
  try {
    return new URL(rawUrl, 'http://localhost').searchParams.get('t') || '';
  } catch {
    return '';
  }
}

function send(res, status, body, extraHeaders = {}) {
  res.setHeader('Cache-Control', 'no-store');
  Object.entries(extraHeaders).forEach(([key, value]) => {
    res.setHeader(key, value);
  });
  if (typeof res.status === 'function') {
    res.status(status);
  } else {
    res.statusCode = status;
  }
  if (typeof res.end === 'function') {
    res.end(body);
    return res;
  }
  if (typeof res.json === 'function' && body && typeof body === 'object') {
    return res.json(body);
  }
  return res;
}

export default async function handler(req, res, options = {}) {
  const env = options.env || process.env;

  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return send(res, 405, 'Method not allowed.', { Allow: 'GET, HEAD' });
  }

  const secret = getManualDownloadTokenSecret(env);
  if (!secret) {
    return send(res, 503, 'Manual delivery is not configured yet.');
  }

  const token = queryToken(req);
  if (!verifyManualEmailToken(token, secret)) {
    return send(res, 403, 'This download link is invalid.');
  }

  let signed;
  try {
    signed = createManualDownloadLink(env);
  } catch (error) {
    if (error.code === 'R2_UNCONFIGURED') {
      return send(res, 503, 'Manual delivery is not configured yet.');
    }
    return send(res, 500, 'The manual download could not be completed.');
  }

  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Location', signed.url);
  if (typeof res.status === 'function') {
    res.status(302);
  } else {
    res.statusCode = 302;
  }
  if (typeof res.end === 'function') {
    res.end();
  }
  return res;
}
