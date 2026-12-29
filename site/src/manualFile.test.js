import { describe, expect, it } from 'vitest';
import handler from '../api/manual-file.js';
import {
  createManualEmailToken,
  createManualStableEmailDownloadLink,
  verifyManualEmailToken,
} from '../api/_lib/manualEmailToken.js';

const TEST_ENV = {
  NODE_ENV: 'test',
  R2_ACCOUNT_ID: 'acct123',
  R2_ACCESS_KEY_ID: 'AKIAEXAMPLE',
  R2_SECRET_ACCESS_KEY: 'secret-example-key',
  R2_BUCKET: 'mog-manual',
  R2_OBJECT_KEY: 'manual/mog-life-manual.pdf',
  MANUAL_DOWNLOAD_TOKEN_SECRET: 'manual-download-secret',
};

function createRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    ended: false,
    setHeader(key, value) {
      this.headers[key] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    end(body) {
      this.ended = true;
      if (body !== undefined) this.body = body;
      return this;
    },
  };
}

async function invoke(req, env = TEST_ENV) {
  const res = createRes();
  await handler(req, res, { env });
  return res;
}

describe('manual email download tokens', () => {
  it('accepts a valid token', () => {
    const token = createManualEmailToken(TEST_ENV.MANUAL_DOWNLOAD_TOKEN_SECRET);
    expect(verifyManualEmailToken(token, TEST_ENV.MANUAL_DOWNLOAD_TOKEN_SECRET)).toBe(
      true
    );
  });

  it('rejects a tampered token', () => {
    const token = createManualEmailToken(TEST_ENV.MANUAL_DOWNLOAD_TOKEN_SECRET);
    const tampered = `${token.slice(0, -1)}${token.endsWith('A') ? 'B' : 'A'}`;
    expect(
      verifyManualEmailToken(tampered, TEST_ENV.MANUAL_DOWNLOAD_TOKEN_SECRET)
    ).toBe(false);
    expect(verifyManualEmailToken(token, 'other-secret')).toBe(false);
  });

  it('rejects a missing token', () => {
    expect(verifyManualEmailToken('', TEST_ENV.MANUAL_DOWNLOAD_TOKEN_SECRET)).toBe(
      false
    );
    expect(
      verifyManualEmailToken(undefined, TEST_ENV.MANUAL_DOWNLOAD_TOKEN_SECRET)
    ).toBe(false);
  });

  it('returns null for a stable email link when the secret is missing', () => {
    expect(
      createManualStableEmailDownloadLink(
        { ...TEST_ENV, MANUAL_DOWNLOAD_TOKEN_SECRET: '' },
        { origin: 'https://www.moglifelabs.com' }
      )
    ).toBeNull();
  });
});

describe('GET /api/manual-file', () => {
  it('redirects a valid token to a fresh short-lived R2 URL', async () => {
    const token = createManualEmailToken(TEST_ENV.MANUAL_DOWNLOAD_TOKEN_SECRET);
    const res = await invoke({
      method: 'GET',
      url: `/api/manual-file?t=${encodeURIComponent(token)}`,
      query: { t: token },
    });

    expect(res.statusCode).toBe(302);
    expect(res.headers['Cache-Control']).toBe('no-store');
    expect(res.headers.Location).toContain(
      'https://acct123.r2.cloudflarestorage.com/mog-manual/manual/mog-life-manual.pdf?'
    );
    expect(res.headers.Location).toContain('X-Amz-Expires=900');
  });

  it('rejects a tampered token', async () => {
    const token = createManualEmailToken(TEST_ENV.MANUAL_DOWNLOAD_TOKEN_SECRET);
    const res = await invoke({
      method: 'GET',
      url: `/api/manual-file?t=${encodeURIComponent(`${token}x`)}`,
      query: { t: `${token}x` },
    });

    expect(res.statusCode).toBe(403);
    expect(res.headers.Location).toBeUndefined();
  });

  it('rejects a missing token', async () => {
    const res = await invoke({
      method: 'GET',
      url: '/api/manual-file',
      query: {},
    });

    expect(res.statusCode).toBe(403);
    expect(res.headers.Location).toBeUndefined();
  });

  it('rejects non-GET requests', async () => {
    const res = await invoke({
      method: 'POST',
      url: '/api/manual-file',
      query: {},
    });

    expect(res.statusCode).toBe(405);
    expect(res.headers.Allow).toBe('GET, HEAD');
  });
});
