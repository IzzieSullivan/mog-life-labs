# Manual download setup

The `/manual` page posts `{ email, marketingOptIn, source, website }` to `/api/manual-download`. The handler mints two Cloudflare R2 presigned GET URLs and can capture/send through Brevo.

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
| `BREVO_API_KEY` | Brevo REST API key |
| `BREVO_SENDER_EMAIL` | Confirmed sender address for the delivery email |
| `BREVO_REPLY_TO` | Optional reply-to address |
| `BREVO_REQUEST_LIST_ID` | Optional Manual Requests list ID for delivery records |
| `BREVO_MARKETING_LIST_ID` | Optional marketing list ID, used only when `marketingOptIn` is true |
| `BREVO_DOI_TEMPLATE_ID` | Optional double opt-in template ID |
| `BREVO_DOI_REDIRECT_URL` | Optional DOI confirmation redirect URL |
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

## Brevo delivery

If `BREVO_API_KEY` or `BREVO_SENDER_EMAIL` is missing, the handler still returns the instant R2 download URL and reports `emailStatus: "not_sent"`. Keep Manual Requests as a delivery list, not a broadcast audience. Add a contact to the marketing list only after an explicit opt-in.

## Local checks

```bash
cd site
npm run lint
npm run test
npm run build
npm run test:e2e
```
