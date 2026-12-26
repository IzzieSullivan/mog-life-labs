# Manual download setup

The `/manual` page posts `{ email, firstName, source, website }` to `/api/manual-download`. The handler mints two Cloudflare R2 presigned GET URLs and can add the lead to Kit.

## Required server environment

Set these in Vercel. Do not prefix them with `VITE_`.

| Variable | Purpose |
| --- | --- |
| `R2_ACCOUNT_ID` | Cloudflare account ID used to build the R2 endpoint |
| `R2_ACCESS_KEY_ID` | R2 access key |
| `R2_SECRET_ACCESS_KEY` | R2 secret |
| `R2_BUCKET` | Manual bucket name |
| `R2_OBJECT_KEY` | Object key for the PDF, default `manual/mog-life-manual.pdf` |
| `R2_ENDPOINT` | Optional override. Defaults to `https://<R2_ACCOUNT_ID>.r2.cloudflarestorage.com` |
| `R2_DOWNLOAD_FILENAME` | Attachment filename, default `The-Mog-Life-Manual.pdf` |
| `R2_SIGNED_URL_TTL_SECONDS` | Instant download TTL, default `900` (15 minutes) |
| `R2_EMAIL_SIGNED_URL_TTL_SECONDS` | Emailed download TTL, default `86400` (24 hours), clamped to 60..604800 |
| `KIT_API_KEY` | Kit v4 API key |
| `KIT_FORM_ID` | Optional Kit form ID |
| `KIT_TAG_ID` | Optional Kit tag ID |
| `KIT_DOWNLOAD_URL_FIELD` | Custom field key for the emailed URL, default `manual_download_url` |
| `TURNSTILE_SECRET_KEY` | Optional. When set, `turnstileToken` is required |
| `ALLOWED_ORIGINS` | Optional comma-separated Origin allowlist |

`createManualDownloadLink()` and `createManualEmailDownloadLink()` in `site/api/_lib/r2SignedUrl.js` can be reused later by a Stripe Checkout webhook or another server handler.

## Least-privilege R2 token

Create an R2 API token with **Object Read only** on the single manual bucket. Do not grant write, delete, or account-wide bucket admin. The site only needs to mint GET URLs for one PDF object.

## Origin allowlist

If `ALLOWED_ORIGINS` is empty, the handler allows:

- `https://moglifelabs.com`
- `https://www.moglifelabs.com`
- `https://${VERCEL_URL}` and `https://${VERCEL_BRANCH_URL}` when those env vars are set
- outside production, `http://localhost:*` and `http://127.0.0.1:*`
- outside production, same-origin Vercel preview requests whose `Origin` matches `https://${Host}` or `https://${X-Forwarded-Host}` and whose hostname ends with `.vercel.app`

Any other Origin receives `403`.

After the email format check, the handler looks up the domain with Node `dns/promises`. A missing domain, null MX, or no MX/A/AAAA records returns `400`. DNS timeouts and transient resolver errors fail open so a slow lookup does not block a real visitor.

## Vercel Firewall

Add a rate-limiting rule for `/api/manual-download` in Vercel Firewall. The handler also keeps a best-effort in-memory limit of 5 requests per IP per 10 minutes, but that memory is not shared across serverless instances.

## Kit custom field

Create a Kit custom field whose key is `manual_download_url` (or the value of `KIT_DOWNLOAD_URL_FIELD`) before going live. The emailed 24-hour URL is stored on that field so a Kit sequence can send the download link.

## Local checks

```bash
cd site
npm run lint
npm run test
npm run build
npm run test:e2e
```
