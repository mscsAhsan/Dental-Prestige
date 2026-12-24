# Dental Prestige — React + Vite Website (V5, heavy premium + real-time)

Premium mint + deep-teal + yellow website for Dental Prestige, Lahore ("Your Calm Dental Home"):
public site (home, 13 services, 8 dentists, about, reviews, contact, FAQ, search),
multi-step booking (Mon–Sat 2:00 PM–9:00 PM, Sunday closed, in-person/video),
**patient, doctor and admin portals** with role login, live chat, notifications,
doctor schedules (working days + blocked slots), and a simulated video consultation room.
Phone/WhatsApp: 0335 1021026.

V4/V5 add a real backend so bookings, chat, announcements and status changes sync
**across devices**: a patient booking appears in the admin and the assigned doctor's
portal, and confirmations appear back in the patient's portal with a toast + badge.

## Deploy on Vercel + Turso (primary, recommended)

The API runs as Vercel serverless functions (`api/*.js`) backed by a Turso (libSQL)
database. Real-time on Vercel is **smart polling**: dashboards and open chat check
`/api/changes` every ~3 seconds (public pages ~10s, only while the tab is visible),
so changes appear within a few seconds. The portal header shows **Live (polling)**.

1. **Create the database** — go to [turso.tech](https://turso.tech), sign up (free tier is
   enough), create a database (any name; pick a region close to Pakistan).
2. **Copy credentials** — from the database page copy the **Database URL**
   (`libsql://…turso.io`) and create/copy an **auth token**.
3. **Import the project into Vercel** — [vercel.com](https://vercel.com) → Add New →
   Project → import this repo/folder. Framework preset **Vite** is auto-detected;
   `vercel.json` already sets build command `npm run build`, output `dist`, and SPA
   rewrites that exclude `/api/`.
4. **Add environment variables** in Vercel → Project → Settings → Environment Variables:
   - `TURSO_DATABASE_URL` = the `libsql://…turso.io` URL from step 2
   - `TURSO_AUTH_TOKEN` = the auth token from step 2
   - **Aliases also accepted** (the Turso Vercel integration may create these
     names instead): URL — `TURSO_URL`, or `DATABASE_URL` when it is a
     `libsql://` / `*.turso.io` URL; token — `TURSO_TOKEN`, `DATABASE_AUTH_TOKEN`.
     Values are trimmed/unquoted automatically, and `libsql://` is converted
     to HTTPS for the serverless-safe web client.
5. **Deploy — and REDEPLOY after any env change.** ⚠️ Adding or changing
   environment variables in Vercel does **not** affect the already-running
   deployment. After adding/changing them you **must redeploy**
   (Deployments → ⋯ → Redeploy, or push a commit) before the site can see them.
   This is the #1 cause of "I added Turso but it still says offline".
   Tables and demo seed data are created automatically on first request.
6. **Verify** — open `https://your-site.vercel.app/api/health`. It should return
   `{"ok":true,"turso":true,"store":"turso","env":{"url":true,"token":true},...}`
   (presence booleans only — never secret values). The login page pill should
   read **"Live database connected"**, and Admin → Website Settings shows a
   Database & Connection panel with the same diagnostics. Then log in as Demo
   Admin in one browser and book an appointment in another — it appears in
   Admin within ~3 seconds.

No keys are in the code or ZIP; `.env.example` lists the variable names only.
If the Turso variables are missing on Vercel, the API still runs in a temporary
**in-memory mode** (it never crashes on the read-only serverless filesystem),
but data will not persist or sync reliably — `/api/health` then shows
`"store":"memory"` and the admin panel explains the fix. So step 4 + redeploy matters.
Deploy the whole project including `api/`, not just `dist/`.

## Demo logins

Open **/login** (or Patient/Doctor/Admin links in the footer/menu):

| Role | How | Demo PIN |
|---|---|---|
| Patient | Name + email/phone, or one-click **Demo Patient** (demo@example.com) | — |
| Doctor | Pick any of the 8 dentists, or one-click **Demo Doctor** | `1234` |
| Admin | One-click **Demo Admin** | `1234` |

Booking automatically signs you in as that patient. Admin → Website Settings →
**Reset Demo Data** reseeds the server for everyone.

## Run locally

```bash
npm ci
npm run dev        # web (Vite, :5173) + API/WebSocket server (:8787) together
# or separately: npm run dev:web / npm run dev:api
npm run build      # production build to dist/
npm start          # Node server: API + WebSocket + dist/ on $PORT (default 8787)
```

Locally (and on Render/Railway) real-time is **instant via WebSocket**, including
online presence (admin sees which doctors are online). Data is stored in
`server/data.json` (created at runtime, git-ignored) unless `TURSO_*` env vars are
set, in which case Turso is used everywhere. To test the Turso code path locally:
`TURSO_DATABASE_URL=file:/tmp/dp.db npm start`.

## Other hosting (secondary)

- **Render** — `render.yaml` is included (build `npm ci && npm run build`, start
  `npm start`, health check `/api/health`, binds `0.0.0.0:$PORT`). Caveats: free
  instances spin down when idle, and `server/data.json` is **ephemeral** without a
  persistent disk — attach a disk and set `DATA_FILE=/data/data.json`, or set the
  `TURSO_*` variables to use Turso on Render too.
- **Railway / Heroku-style** — `Procfile` (`web: npm start`) is included; set
  `TURSO_*` (recommended) or a volume + `DATA_FILE`. `PORT` is provided by the platform.
- **VPS** — `npm ci && npm run build && PORT=8787 npm start` behind nginx/Caddy with
  WebSocket upgrade for `/ws`; use Turso or a backed-up `DATA_FILE`.
- **Static-only hosting** (plain static deploy without the `api/` functions,
  GitHub Pages, etc.) — the site still works as an **offline demo**: data lives in
  that browser's localStorage only and does **not** sync across devices.
  Cross-device real-time needs the API + database above.

## Architecture

- `server/core.js` — shared business logic (seed, role-filtered state, booking
  validation incl. Sunday-closed / working days / blocked slots / double-booking
  409, mutations with role checks, auto-notifications, toast events). Used by both
  transports, so behaviour is identical everywhere.
- `server/store.js` — persistence abstraction with one load/save interface:
  Turso kv table (state JSON + version) when any Turso URL alias is set
  (`TURSO_DATABASE_URL` / `TURSO_URL` / libSQL `DATABASE_URL`, token aliases
  `TURSO_AUTH_TOKEN` / `TURSO_TOKEN` / `DATABASE_AUTH_TOKEN`, via the pure-JS
  `@libsql/client/web` over HTTPS); in-memory on Vercel without Turso env
  (never writes to the read-only FS); else an atomic JSON file (`DATA_FILE`
  or `server/data.json`). `/api/health` returns safe diagnostics
  `{ok, turso, store, env:{url,token}, mode, version}` and never crashes.
- `server/handlers.js` + `api/*.js` — Vercel serverless endpoints:
  `GET /api/health`, `GET /api/state`, `GET /api/changes?since=<version>`,
  `POST /api/login`, `POST /api/appointments`, `POST /api/mutations`, `POST /api/reset`.
- `server/index.js` — Express + `ws` server for local/Render/Railway: same API,
  WebSocket `/ws` push + presence, serves `dist/` in production.
- `src/store.jsx` — frontend store: **checking** (retry/backoff, never
  flashes "offline") → WebSocket (**Live**) or polling (**Live (polling)**,
  the Vercel path) → offline localStorage only after retries fail. Server
  state is role-filtered; `update()` diffs locally and POSTs `/api/mutations`.

## Limitations (honest demo boundaries)

- **Demo auth is a light gate**: PIN `1234` is shown on the login page and patient
  login is name+email/phone with no password/OTP. Do not put real patient data in
  this demo. Production needs real accounts, hashed passwords/OTP, and secure sessions.
- State is stored as one JSON document (kv row / file) with a version counter —
  simple and consistent for a single-clinic demo, but concurrent writes are
  last-write-wins and it is not a normalized medical record system.
- No payments, no insurance handling (note shown as supplied), no SMS/email sending.
- The video room is simulated: your camera preview stays on your device, nothing
  is transmitted or recorded. The AI assistant is rule-based and gives no diagnosis.
- No prices are shown; pricing is confirmed transparently at the clinic. Only
  "Lahore" is stated — no street address was supplied.
- Sample appointments/enquiries are labelled **DEMO**.

## Assets (V5 heavy premium, ~11 MB — no padding)

Programmatically generated layered scene illustrations (teal/mint/gold, film
grain + vignette), rendered by `scripts/generate-assets.py` (Python + Pillow):
clinic-interior hero (2400px + 1200px srcset), smile scene, about + login
scenes, **13 per-service scenes** (implants, aligners, whitening, braces, root
canal, veneers, scaling… each 1400px + 700px), **8 distinct doctor portrait
panels** (1000px + 500px), 6 gallery scenes (1600px + 800px), OG image
(1200×630) and a favicon/PWA icon set — all WebP with responsive `srcset`,
lazy-loaded below the fold, hero preloaded. These are illustrations, not
photos of the real clinic/doctors; swap in real photos later if available.
Fonts are **self-hosted** Playfair Display + Inter woff2 in `public/fonts/`
(no Google Fonts request at runtime).
