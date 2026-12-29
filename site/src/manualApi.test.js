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
    marketingOptIn: false,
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

function dnsError(code) {
  return Object.assign(new Error(code), { code });
}

function createDnsStub({
  mx = [{ exchange: 'mail.example.com', priority: 10 }],
  mxError,
  a,
  aError = dnsError('ENODATA'),
  aaaa,
  aaaaError = dnsError('ENODATA'),
} = {}) {
  return {
    resolveMx: mxError
      ? vi.fn().mockRejectedValue(mxError)
      : vi.fn().mockResolvedValue(mx),
    resolve4: aError && !a
      ? vi.fn().mockRejectedValue(aError)
      : vi.fn().mockResolvedValue(a || []),
    resolve6: aaaaError && !aaaa
      ? vi.fn().mockRejectedValue(aaaaError)
      : vi.fn().mockResolvedValue(aaaa || []),
  };
}

async function invoke(
  req,
  env = TEST_ENV,
  fetchImpl = vi.fn(),
  dns = createDnsStub(),
  extraOptions = {}
) {
  const res = createRes();
  await handler(req, res, { env, fetchImpl, dns, ...extraOptions });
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
          marketingOptIn: false,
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
          marketingOptIn: false,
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

  it('rejects a non-existent mail domain without minting a link or calling Brevo', async () => {
    const fetchImpl = vi.fn();
    const dns = createDnsStub({ mxError: dnsError('ENOTFOUND') });
    const res = await invoke(
      createReq(),
      {
        ...TEST_ENV,
        BREVO_API_KEY: 'brevo-key',
        BREVO_SENDER_EMAIL: 'brian@moglifelabs.com',
      },
      fetchImpl,
      dns
    );

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({
      ok: false,
      error: "That email domain can't receive mail. Check for a typo.",
    });
    expect(res.body.downloadUrl).toBeUndefined();
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(dns.resolveMx).toHaveBeenCalledWith('example.com');
  });

  it('rejects a domain with a null MX record', async () => {
    const dns = createDnsStub({ mx: [{ exchange: '', priority: 0 }] });
    const res = await invoke(createReq(), TEST_ENV, vi.fn(), dns);
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe("That email domain can't receive mail. Check for a typo.");
    expect(res.body.downloadUrl).toBeUndefined();
  });

  it('rejects a domain with no MX and no A/AAAA records', async () => {
    const dns = createDnsStub({
      mxError: dnsError('ENODATA'),
      aError: dnsError('ENODATA'),
      aaaaError: dnsError('ENOTFOUND'),
    });
    const res = await invoke(createReq(), TEST_ENV, vi.fn(), dns);
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe("That email domain can't receive mail. Check for a typo.");
    expect(dns.resolve4).toHaveBeenCalledWith('example.com');
    expect(dns.resolve6).toHaveBeenCalledWith('example.com');
  });

  it('allows a domain with a valid MX record', async () => {
    const dns = createDnsStub({
      mx: [{ exchange: 'mx.example.com', priority: 10 }],
    });
    const res = await invoke(createReq(), TEST_ENV, vi.fn(), dns);
    expect(res.statusCode).toBe(200);
    expect(res.body.downloadUrl).toBeTruthy();
    expect(dns.resolve4).not.toHaveBeenCalled();
  });

  it('allows a domain with no MX when an A record exists', async () => {
    const dns = createDnsStub({
      mxError: dnsError('ENODATA'),
      a: ['203.0.113.10'],
      aError: null,
    });
    const res = await invoke(createReq(), TEST_ENV, vi.fn(), dns);
    expect(res.statusCode).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it('fails open when DNS times out or returns a transient error', async () => {
    const hangingDns = {
      resolveMx: vi.fn(() => new Promise(() => {})),
      resolve4: vi.fn(),
      resolve6: vi.fn(),
    };
    const timedOut = await invoke(
      createReq({ ip: '198.51.100.30' }),
      TEST_ENV,
      vi.fn(),
      hangingDns,
      { dnsTimeoutMs: 20 }
    );
    expect(timedOut.statusCode).toBe(200);

    const transientDns = createDnsStub({ mxError: dnsError('ESERVFAIL') });
    const transient = await invoke(
      createReq({ ip: '198.51.100.31' }),
      TEST_ENV,
      vi.fn(),
      transientDns
    );
    expect(transient.statusCode).toBe(200);
  });

  it('returns dual download TTLs on success', async () => {
    const res = await invoke(createReq());

    expect(res.statusCode).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.expiresIn).toBe(900);
    expect(res.body.emailExpiresIn).toBe(86400);
    expect(res.body.downloadUrl).toContain('X-Amz-Expires=900');
    expect(res.body.emailQueued).toBe(false);
    expect(res.body.emailStatus).toBe('not_sent');
    expect(res.body.marketingState).toBe('not_requested');
  });

  it('sends the manual through Brevo without leaking the API key', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ messageId: 'msg-1' }),
    });
    const res = await invoke(
      createReq({
        body: {
          email: 'brian@example.com',
          marketingOptIn: false,
          source: { utm_source: 'x', utm_medium: 'social', email: 'leak@example.com' },
          website: '',
        },
      }),
      {
        ...TEST_ENV,
        BREVO_API_KEY: 'brevo-secret',
        BREVO_SENDER_EMAIL: 'brian@moglifelabs.com',
        BREVO_REQUEST_LIST_ID: '12',
        BREVO_MARKETING_LIST_ID: '34',
      },
      fetchImpl
    );

    expect(res.statusCode).toBe(200);
    expect(res.body.emailQueued).toBe(true);
    expect(res.body.emailStatus).toBe('accepted');
    expect(res.body.marketingState).toBe('not_requested');
    expect(JSON.stringify(res.body)).not.toContain('brevo-secret');

    const contactCall = fetchImpl.mock.calls.find(([url]) =>
      String(url).endsWith('/v3/contacts')
    );
    expect(contactCall).toBeTruthy();
    expect(JSON.parse(contactCall[1].body).listIds).toEqual([12]);

    const emailCall = fetchImpl.mock.calls.find(([url]) =>
      String(url).endsWith('/v3/smtp/email')
    );
    expect(emailCall).toBeTruthy();
    const emailPayload = JSON.parse(emailCall[1].body);
    expect(emailPayload.subject).toBe("Here's your Mog Life Manual");
    expect(emailPayload.sender).toEqual({
      name: 'Brian Sullivan | Mog Life',
      email: 'brian@moglifelabs.com',
    });
    expect(emailPayload.textContent).toContain('Hey,');
    expect(emailPayload.textContent).toContain("now it's 122 pages.");
    expect(emailPayload.textContent).toContain('Download The Mog Life Manual:');
    expect(emailPayload.htmlContent).toContain(
      'Download The Mog Life Manual (PDF)'
    );
    expect(emailPayload.textContent).toContain('r2.cloudflarestorage.com');
    expect(emailCall[1].headers['api-key']).toBe('brevo-secret');
  });

  it('emails a stable site link when MANUAL_DOWNLOAD_TOKEN_SECRET is set', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ messageId: 'msg-1' }),
    });
    const res = await invoke(
      createReq(),
      {
        ...TEST_ENV,
        MANUAL_DOWNLOAD_TOKEN_SECRET: 'manual-download-secret',
        BREVO_API_KEY: 'brevo-secret',
        BREVO_SENDER_EMAIL: 'brian@moglifelabs.com',
      },
      fetchImpl
    );

    expect(res.statusCode).toBe(200);
    expect(res.body.expiresIn).toBe(900);
    expect(res.body.emailExpiresIn).toBeNull();
    expect(res.body.downloadUrl).toContain('X-Amz-Expires=900');

    const emailCall = fetchImpl.mock.calls.find(([url]) =>
      String(url).endsWith('/v3/smtp/email')
    );
    expect(emailCall).toBeTruthy();
    const emailPayload = JSON.parse(emailCall[1].body);
    expect(emailPayload.textContent).toContain(
      'http://localhost:5173/api/manual-file?t='
    );
    expect(emailPayload.textContent).not.toContain('X-Amz-Expires=');
    expect(emailPayload.htmlContent).toContain('/api/manual-file?t=');
  });

  it('starts Brevo double opt-in only after an explicit marketing opt-in', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });
    const res = await invoke(
      createReq({
        body: {
          email: 'brian@example.com',
          marketingOptIn: true,
          source: 'manual-page',
          website: '',
        },
      }),
      {
        ...TEST_ENV,
        BREVO_API_KEY: 'brevo-secret',
        BREVO_SENDER_EMAIL: 'brian@moglifelabs.com',
        BREVO_REQUEST_LIST_ID: '12',
        BREVO_MARKETING_LIST_ID: '34',
        BREVO_DOI_TEMPLATE_ID: '56',
        BREVO_DOI_REDIRECT_URL: 'https://www.moglifelabs.com/manual',
      },
      fetchImpl
    );

    expect(res.statusCode).toBe(200);
    expect(res.body.marketingState).toBe('confirmation_requested');
    const doiCall = fetchImpl.mock.calls.find(([url]) =>
      String(url).includes('/contacts/doubleOptinConfirmation')
    );
    expect(doiCall).toBeTruthy();
    expect(JSON.parse(doiCall[1].body).includeListIds).toEqual([34]);
  });
});
