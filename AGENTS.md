# AGENTS.md

## Project Context

Essyhle Bake: a TanStack Start storefront (React 19, plain JavaScript — no TypeScript) and
owner portal running on **Cloudflare Workers**, with **Cloudflare D1** as the database and
**Cloudflare R2** for uploaded images. File-based routes, server functions and server
routes, server-side rendering by default.

The app was migrated off the Base44 backend: there is no Base44 SDK, no entity API and no
platform auth any more. Data access, accounts and sessions are all local code talking to
the Worker's `env.DB` and `env.MEDIA` bindings. Start with `README.md` for setup and the
Cloudflare deployment steps.

## Key Files

- `src/routes/__root.jsx`: the HTML document (`<html>`, `<head>` via `HeadContent`, `<Scripts />`) and the providers. There is **no `index.html`**.
- `src/routes/*.jsx`: one page per file (`_site/index.jsx` → `/`, `_site/blog.$slug.jsx` → `/blog/$slug`). `src/routeTree.gen.ts` is generated on every dev/build run — never edit or commit it (it is the one TypeScript file, owned by the router plugin).
- `src/routes/_site.jsx`: layout for the public storefront (header, rail, footer). `src/routes/_authed.jsx`: the login gate for `/admin/*`; its children read the visitor with `Route.useRouteContext().user`.
- `src/lib/schema.js`: the data model. One entry per entity — table name, column types, and the `access` rules (`public` or `admin` per action). Add a column here and in a migration.
- `src/lib/db.server.js`: the only place that writes SQL. `listRecords`, `getRecord`, `createRecord`, `updateRecord`, `deleteRecord`, driven by `schema.js`.
- `src/lib/access.server.js`: `authorize(request, entity, action)` — public actions pass, admin actions need a signed-in user whose `role` is `"admin"`. Every `/api/data/*` route calls it before touching D1.
- `src/lib/auth.server.js`: PBKDF2-SHA256 password hashing, opaque session tokens in an HttpOnly cookie (`eb_session`, 30 days, stored only as a SHA-256 digest), `sessionUser`, `requireAdmin`, `publicUser`.
- `src/lib/server-fns.js`: server functions (`createServerFn`) for the storefront's own reads and the order form; validated with zod.
- `src/api/backend.js`: the browser client the pages call (`backend.entities.Product.list({ sort, limit })`, `backend.auth.login(...)`, `backend.integrations.Core.UploadPublicFile(...)`). It wraps the app's own `/api/*` routes and keeps the call shapes the pages already used — change a route's contract here, in one place.
- `src/routes/api/`: the HTTP surface — `data/$entity.js`, `data/$entity/$id.js`, `auth/*`, `files/upload.js`, `files/$key.js`.
- `migrations/`: `0001_init.sql` (tables) and `0002_seed.sql` (migrated content + the admin user). Apply with `npm run db:migrate` (local) or `npm run db:migrate:remote`.
- `wrangler.jsonc`: the Worker entry (`src/server.js`), the `DB` (D1) and `MEDIA` (R2) bindings. The real `database_id` is set and the Worker is deployed to <https://essyhle-bake.essyhle-bake.workers.dev>; the R2 bucket `essyhle-bake-media` still has to be created before a deploy that keeps the `MEDIA` binding will succeed (see `README.md`).
- `src/server.js`, `src/lib/error-capture.js`, `src/lib/error-capture.server.js`: Base44 managed files that report the app's server errors to Base44. Each carries a version marker and Base44 replaces it with newer versions: never edit, move or delete them, keep `src/server.js` as `main` in `wrangler.jsonc`, and keep the two error-capture middlewares first in `src/start.js`.
- `vite.config.js`: `base44()` (sandbox/platform wiring), `cloudflare({ viteEnvironment: { name: "ssr" } })`, `tanstackStart()`, `react()`. The Cloudflare plugin runs the server in `workerd` and emits the build `wrangler deploy` reads. Do not remove or reorder them.

## Adding Authentication

The app has its own accounts and serves its own auth pages; there is no platform login.

- **Routes** (`src/routes/`): `login.jsx`, `register.jsx`, `forgot-password.jsx`, `reset-password.jsx` (reads `?token=`), `mfa.jsx`. Each wires a page component from `src/components/auth/` and sets `ssr: false`; they render full-screen, outside `_site.jsx` and `_authed.jsx`.
- **Sign-in** posts to `/api/auth/login` (email + password) and the server answers with the `eb_session` cookie. `src/lib/authMfa.js` → `loginWithMfa` is the one entry point the login page uses.
- **The gate** is `requireSignedIn` in `src/components/auth/AuthGate.jsx`, used by `src/routes/_authed.jsx`. It resolves `authQuery` (`src/lib/AuthContext.jsx`, one `/api/auth/me` call per page load) before any child loader runs, and sends a signed-out visitor to `/login?returnTo=…`. Never re-implement the gate in a page.
- **Admin** is a role, not a separate system: `users.role = 'admin'` is what `authorize(..., "admin")` and `requireAdmin` check. Grant it in D1 (`UPDATE users SET role = 'admin' WHERE email = ?`).
- **Sessions** are opaque random tokens; the cookie is HttpOnly, `SameSite=Lax`, `Secure` over HTTPS, and the stored value is only its digest. Signing out deletes the row and clears the cookie.

## Server Security

- Every server function and every server route is a public HTTP endpoint: anyone can call it directly, with any input, without going through the app's pages. A page's `beforeLoad`, redirect or hidden button protects nothing on the server.
- **Authorize on the server, in the handler.** Entity routes go through `authorize(request, entity, action)`; the rules live in `src/lib/schema.js`. A new entity or a new action must add its rule there — never widen `public` for data the storefront does not need.
- Validate input: the storefront's server functions use zod (`src/lib/server-fns.js`); the entity routes coerce through `src/lib/db.server.js`, which only writes columns declared in `schema.js`.
- `src/lib/db.server.js` takes no user from the request. `created_by` comes from the authenticated caller the route resolved, never from the body.
- The browser calls the app only through `/api/*`; `src/api/backend.js` is that client. Do not fetch a route from a server handler of the same app.
- `src/routes/api/files/upload.js` is admin-only (`requireAdmin`), accepts images up to 10MB, and stores them in R2 under a random key. `/api/files/:key` serves them back with an immutable cache header.
- Never log or return request headers or user password hashes: `publicUser()` is the only shape a user leaves the server in.

## Working Notes

- `npm run dev` runs the TanStack dev server (Vite) with `workerd` and emulated D1/R2 under `.wrangler/state`.
- `npm run build` emits `dist/client`, `dist/server` and `.wrangler/deploy/config.json`; `npm run deploy` runs `wrangler deploy`. Never commit any of them.
- `npm run db:migrate` applies `migrations/` to the local D1; `npm run db:migrate:remote` to the real one. Migrations are append-only once applied.
- Data flows through the router: `loader` + `Route.useLoaderData()` for reads, `useServerFn` + TanStack Query mutations for writes. The router creates the `QueryClient` per request (`src/router.jsx`); never share one across requests with a module-level client.
- `ssr: false` on pages that need the signed-in user (the whole `_authed/` subtree inherits it) and on the auth pages, so personal data never lands in cacheable HTML.
- Server and first client render must match: read `window`, `document` and browser storage only in effects and handlers, and format dates and numbers with an explicit locale and time zone.
- Run `npm run lint` before finishing code changes. Write JavaScript/JSX only — no `.ts`/`.tsx` files and no type annotations (the generated `src/routeTree.gen.ts` is the sole exception and is never hand-edited).
- AI: `@tanstack/ai` packages are still installed but the Base44 AI gateway adapter is gone; there is no model provider configured. Do not call an AI endpoint that does not exist.
- `/api/apps/**`, `/api/app-logs/**` and `/ws-user-apps/**` belong to the Base44 platform API — never define routes under them.
