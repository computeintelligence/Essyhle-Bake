# Essyhle Bake

The Essyhle Bake storefront and owner portal: [TanStack Start](https://tanstack.com/start)
(React 19, plain JavaScript) running on **Cloudflare Workers**, with **Cloudflare D1**
for every record and **Cloudflare R2** for uploaded images. Nothing in the app talks to
the Base44 platform any more — the site, the data and the accounts are all served by the
Worker.

## Routes

| Area | Path | Notes |
| --- | --- | --- |
| Storefront | `/`, `/about`, `/menu`, `/promotions`, `/blog`, `/blog/$slug`, `/contact`, `/cart`, `/order-confirmed` | public, server-rendered |
| Sign-in | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/mfa` | email + password, HttpOnly session cookie |
| Owner portal | `/admin`, `/admin/orders`, `/admin/inventory`, `/admin/promotions`, `/admin/finance`, `/admin/blog`, `/admin/inbox` | gated by `src/routes/_authed.jsx`; requires a user whose `role` is `admin` |

## Run locally

The app runs in Docker; D1 and R2 are emulated on disk under `.wrangler/state`, so no
Cloudflare account is needed to develop.

```bash
docker compose -f docker-compose.base44.yml up -d --build
```

The stack installs dependencies from `package-lock.json`, applies the D1 migrations
(idempotent) and starts Vite on <http://localhost:3000>. Vite runs the Worker in `workerd`
through `@cloudflare/vite-plugin`, so local behaviour matches production.

The emulated database is stored per `database_id`, so changing that value in
`wrangler.jsonc` starts a fresh empty local D1 — restart the stack (or run
`npm run db:migrate`) to apply the migrations to it.

Outside Docker the same thing is `npm ci && npm run dev`.

### The owner account

`migrations/0002_seed.sql` seeds the migrated content and one admin user:

- `computeintelligence.office@gmail.com` — `role = 'admin'`

The seeded password is the one agreed with the owner when the app was migrated. Change it
from the app once you are signed in, and never commit a real password to this repository.

## Data

| Migration | Contents |
| --- | --- |
| `migrations/0001_init.sql` | every table: `products`, `promotions`, `blog_posts`, `orders`, `expenses`, `contact_messages`, `newsletter_subscribers`, `users`, `sessions`, `password_resets` |
| `migrations/0002_seed.sql` | the content migrated from the original Base44 app: 21 products, 2 promotions, 5 journal posts, 3 expenses, the admin user |

```bash
npm run db:migrate          # apply migrations to the local emulated D1
npm run db:migrate:remote   # apply them to the real D1 database
```

The entity definitions — tables, columns, types and who may read or write them — live in
`src/lib/schema.js`. `src/lib/db.server.js` turns them into SQL, and `src/lib/access.server.js`
enforces the `access` rules on every request.

Images already shipped with the app are static files in `public/media/`. Images an admin
uploads through the portal go to the `MEDIA` R2 bucket and are served from `/api/files/:key`.

## Deploy to Cloudflare

**Deployed:** <https://essyhle-bake.essyhle-bake.workers.dev> — Worker `essyhle-bake`,
D1 database `essyhle-bake` (`39ca8468-1019-4858-8a74-3ccdc1f9995b`, set in
`wrangler.jsonc`), migrations applied and content seeded.

**Still to do — the R2 bucket.** R2 is not enabled on the Cloudflare account yet, so
`essyhle-bake-media` does not exist and the deployed Worker was published without the
`MEDIA` binding: everything except admin image uploads works. To finish:

```bash
# 1. Cloudflare dashboard › R2 › Enable R2 (needs a payment method; the free tier is enough)
npx wrangler r2 bucket create essyhle-bake-media
npm run build && npx wrangler deploy         # publishes the Worker with the MEDIA binding
```

After that, admin uploads land in R2 and are served from `/api/files/:key`.

```bash
npm run db:migrate:remote   # apply migrations to the real database (already applied)
npm run deploy              # wrangler deploy — rebuild first: npm run build
```

A custom domain is attached to the Worker in the Cloudflare dashboard.

The app needs no runtime secrets: sessions are random tokens stored (hashed) in D1, so
there is no signing key to configure. The only credentials involved are the Cloudflare API
token used by `wrangler` on your machine.

## Known gaps

- **Password-reset email is not delivered.** `/api/auth/password-reset-request` stores a
  single-use token, but no mail provider is connected, so the reset link never reaches the
  inbox. Connect an email service to finish that flow.
- **Google sign-in is not implemented.** The sign-in page still renders the button from the
  original design; the backend answers "not available in this app".
- **Admin image uploads need the R2 bucket.** Until `essyhle-bake-media` exists and the Worker
  is redeployed with the `MEDIA` binding, `POST /api/files/upload` fails. Images already in
  `public/media/` are served normally.
- **MFA is off.** The pages exist, but the backend has no second factor enrolled.
- **TanStack Start warns that server functions have no CSRF middleware** (the order form is
  one). The framework's `createCsrfMiddleware` is the intended fix in `src/start.js`; it was
  left alone here so the order flow keeps its current, tested behaviour. Add it and re-test
  placing an order.

## How the pieces fit

- **Pages** are files in `src/routes/`. Public pages live under `_site/`, the owner portal
  under `_authed/` (the login gate), and the auth pages at the top level.
- **The browser talks to the app's own API.** `src/api/backend.js` is a small client for
  `src/routes/api/*` that keeps the call shapes the pages already used
  (`backend.entities.Product.list({ sort, limit })`, `backend.auth.login(...)`, …).
- **Server routes** (`src/routes/api/`) are the HTTP surface: `/api/data/:entity` (list,
  create), `/api/data/:entity/:id` (read, update, delete), `/api/auth/*`, `/api/files/*`.
  Each one checks `src/lib/access.server.js` before touching D1.
- **Server functions** in `src/lib/server-fns.js` serve the storefront's own reads and the
  order form; they call `src/lib/db.server.js` directly and validate their input with zod.
- **Accounts** are PBKDF2-SHA256 hashes in D1; a session is an opaque random token in an
  HttpOnly cookie, stored only as a SHA-256 digest (`src/lib/auth.server.js`).
- **Server-only code** lives in `*.server.js` files, so the Worker bindings never reach the
  browser bundle.
- `src/server.js`, `src/lib/error-capture.js` and `src/lib/error-capture.server.js` are
  Base44-managed files that report server errors to Base44; leave them as they are.
