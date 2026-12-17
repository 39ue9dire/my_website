# Contact Worker

The contact page submits messages to this Cloudflare Worker. It validates the origin and message, verifies Cloudflare Turnstile tokens, applies basic anti-spam checks, and sends plain text email through Cloudflare Email Service.

## Deploy

The Worker is deployed as `pablorobalino-contact`. Its `CONTACT_TO` value is stored in Cloudflare as a secret and points to the verified inbox that receives mail for `hello@pablorobalino.com`. Its `TURNSTILE_SECRET` value is also stored as a Cloudflare secret. Keep both private values out of this repository.

For the first deployment in a new Cloudflare account, add `CONTACT_TO` under the Worker’s **Settings → Variables and Secrets** before deploying. If deploying the Worker for the first time, create a private `contact.secrets.json` file in this directory with `{"CONTACT_TO":"your-verified-inbox@example.com"}` and run `cf deploy --secrets-file contact.secrets.json`. The `.gitignore` excludes `*.secrets.json`.

For later Worker code updates, run `cf deploy` from this folder. If Cloudflare Email Sending is not enabled for `pablorobalino.com`, onboard the domain in Email Service first. The Worker always sends to the fixed secret, never to an address supplied by a visitor; Cloudflare restricts delivery to verified account destinations.

This package follows Semantic Versioning and is currently `1.1.0`.
