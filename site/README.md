# Mog Life Labs

Brian Sullivan's launch-era site: The Mog Life Manual as the front door, plus
individualized coaching. React + Vite. Coaching applications still post to
Formspree.

## Develop

```bash
npm install
npm run dev
```

## Environment

Copy `.env.example` to `.env`.

1. **Form submissions.** Set `VITE_FORMSPREE_ID`. Until this is set, the
   coaching form shows an error state instead of sending.
2. **Video-call scheduling.** `VITE_CALENDLY_URL` defaults to the existing
   30-minute Calendly event.
3. **Manual fulfillment.** Default `VITE_MANUAL_PROVIDER=preview`. Preview
   mode does not collect email, send mail, or publish the PDF.

   | Provider | What `/manual` shows |
   |---|---|
   | `preview` | Design-preview form. No information is collected. |
   | `gumroad` / `payhip` | Hosted checkout button. Requires `VITE_MANUAL_CHECKOUT_URL`. |
   | `direct` | Email form. Requires `VITE_MANUAL_DOWNLOAD_URL` and a configured server delivery path. |

   If a hosted or direct mode is selected without the required URL, the page
   falls back to preview.

## Build

```bash
npm run lint
npm run test
npm run build
npm run test:e2e
```

Output goes to `dist/`. Do not deploy production, change DNS, or publish the
manual PDF without owner approval.
