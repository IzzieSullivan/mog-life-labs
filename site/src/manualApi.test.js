import { beforeEach, describe, expect, it, vi } from 'vitest';
import handler, { resetRateLimitForTests } from '../api/manual-download.js';
import {
  createManualDownloadLink,
  createManualEmailDownloadLink,
  createPresignedGetUrl,
  getR2Config,
} from '../api/_lib/r2SignedUrl.js';

const TEST_ENV = {
  NODE_ENV: 'test',
  R2_ACCOUNT_ID: 'acct123',
  R2_ACCESS_KEY_ID: 'AKIAEXAMPLE',
  R2_SECRET_ACCESS_KEY: 'secret-example-key',
  R2_BUCKET: 'mog-manual',
  R2_OBJECT_KEY: 'manual/mog-life-manual.pdf',
};

function createRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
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
  };
}

function createReq({
  method = 'POST',
  origin = 'http://localhost:5173',
  body = {
    email: 'brian@example.com',
    firstName: 'Brian',
    source: 'manual-page',
    website: '',
  },
  headers = {},
  ip = '203.0.113.10',
} = {}) {
  return {
    method,
    headers: {
      origin,
      'content-type': 'application/json',
      'x-forwarded-for': ip,
      ...headers,
    },
    body,
  };
}

async function invoke(req, env = TEST_ENV, fetchImpl = vi.fn()) {
  const res = createRes();
  await handler(req, res, { env, fetchImpl });
  return res;
}

describe('R2 signed manual URLs', () => {
  it('creates a SigV4 GET URL with attachment disposition', () => {
    const config = getR2Config(TEST_ENV);
    const url = createPresignedGetUrl(config, {
      expiresIn: 900,
      now: new Date('2026-12-26T16:00:00.000Z'),
    });

    expect(url).toContain('https://acct123.r2.cloudflarestorage.com/mog-manual/manual/mog-life-manual.pdf?');
    expect(url).toContain('X-Amz-Algorithm=AWS4-HMAC-SHA256');
    expect(url).toContain('X-Amz-Expires=900');
    expect(url).toContain('X-Amz-SignedHeaders=host');
    expect(url).toContain('response-content-disposition=');
    expect(decodeURIComponent(url)).toContain('attachment; filename="The-Mog-Life-Manual.pdf"');
    expect(url).toMatch(/X-Amz-Signature=[0-9a-f]{64}/);
  });

  it('uses 900s and 86400s defaults for instant and email links', () => {
    const instant = createManualDownloadLink(TEST_ENV, {
      now: new Date('2026-12-26T16:00:00.000Z'),
    });
    const emailed = createManualEmailDownloadLink(TEST_ENV, {
      now: new Date('2026-12-26T16:00:00.000Z'),
    });

    expect(instant.expiresIn).toBe(900);
    expect(emailed.expiresIn).toBe(86400);
    expect(instant.url).toContain('X-Amz-Expires=900');
    expect(emailed.url).toContain('X-Amz-Expires=86400');
  });
});

describe('POST /api/manual-download', () => {
  beforeEach(() => {
    resetRateLimitForTests();
  });

  it('rejects non-POST requests', async () => {
    const res = await invoke(createReq({ method: 'GET' }));
    expect(res.statusCode).toBe(405);
    expect(res.headers.Allow).toBe('POST');
    expect(res.headers['Cache-Control']).toBe('no-store');
  });

  it('rejects oversized bodies', async () => {
    const res = await invoke(
      createReq({
        headers: { 'content-length': '5000' },
        body: { email: 'brian@example.com', padding: 'x'.repeat(5000) },
      })
    );
    expect(res.statusCode).toBe(413);
  });

  it('rejects disallowed origins', async () => {
    const res = await invoke(createReq({ origin: 'https://evil.example' }));
    expect(res.statusCode).toBe(403);
  });

  it('allows a Vercel preview branch alias that matches the request host', async () => {
    const previewHost =
      'mog-life-labs-git-cursor-mog-life-rebrand-8a18.vercel.app';
    const env = {
      ...TEST_ENV,
      VERCEL_ENV: 'preview',
      VERCEL_URL: 'mog-life-labs-abc123.vercel.app',
    };

    const allowed = await invoke(
      createReq({
        origin: `https://${previewHost}`,
        headers: { host: previewHost },
      }),
      env
    );
    expect(allowed.statusCode).toBe(200);

    const rejected = await invoke(
      createReq({
        origin: 'https://evil.example',
        headers: { host: previewHost },
      }),
      env
    );
    expect(rejected.statusCode).toBe(403);
    expect(rejected.body.error).toMatch(/origin/i);
  });

  it('rejects honeypot submissions without minting a link', async () => {
    const res = await invoke(
      createReq({
        body: {
          email: 'brian@example.com',
          firstName: 'Brian',
          source: 'manual-page',
          website: 'https://spam.example',
        },
      })
    );
    expect(res.statusCode).toBe(400);
    expect(res.body.downloadUrl).toBeUndefined();
  });

  it('rate limits a single IP after five requests', async () => {
    for (let i = 0; i < 5; i += 1) {
      const ok = await invoke(createReq({ ip: '198.51.100.20' }));
      expect(ok.statusCode).toBe(200);
    }

    const limited = await invoke(createReq({ ip: '198.51.100.20' }));
    expect(limited.statusCode).toBe(429);
    expect(limited.headers['Retry-After']).toBeTruthy();
  });

  it('requires a valid Turnstile token when the secret is set', async () => {
    const env = { ...TEST_ENV, TURNSTILE_SECRET_KEY: 'turnstile-secret' };
    const missing = await invoke(createReq(), env, vi.fn());
    expect(missing.statusCode).toBe(403);

    const fetchImpl = vi.fn().mockResolvedValue({
      json: async () => ({ success: true }),
    });
    const ok = await invoke(
      createReq({
        body: {
          email: 'brian@example.com',
          firstName: 'Brian',
          source: 'manual-page',
          website: '',
          turnstileToken: 'ok-token',
        },
      }),
      env,
      fetchImpl
    );
    expect(ok.statusCode).toBe(200);
    expect(fetchImpl).toHaveBeenCalled();
  });

  it('returns 503 when R2 is not configured', async () => {
    const res = await invoke(createReq(), { NODE_ENV: 'test' });
    expect(res.statusCode).toBe(503);
  });

  it('returns dual download TTLs on success', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ subscriber: { id: 1 } }),
    });
    const res = await invoke(createReq(), { ...TEST_ENV, KIT_API_KEY: 'kit-key' }, fetchImpl);

    expect(res.statusCode).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.expiresIn).toBe(900);
    expect(res.body.emailExpiresIn).toBe(86400);
    expect(res.body.downloadUrl).toContain('X-Amz-Expires=900');
    expect(res.body.emailQueued).toBe(true);
    expect(JSON.stringify(res.body)).not.toContain('kit-key');
  });
});
