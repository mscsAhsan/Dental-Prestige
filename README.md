# Dental Prestige — React + Vite Website

Premium mint + deep-teal + yellow website for Dental Prestige, Lahore ("Your Calm Dental Home") —
light mint base, white floating pill navigation, inset deep-teal hero/page panels with
rounded corners, yellow pill CTAs, white cards with soft shadows:
public site (home, 13 services, 8 dentists, about, reviews, contact, FAQ, global search),
multi-step booking (Mon–Sat 2:00 PM–9:00 PM, Sunday closed, in-person/video),
full patient portal + admin dashboard shells, simulated video consultation room,
AI assistant + live chat widget, and a WhatsApp float (https://wa.me/923351021026).

## Run
```bash
npm ci
npm run dev     # development
npm run build   # production build
npm run preview # preview the build
```
Deploy: `vercel.json` (Vercel SPA rewrite) and `public/_redirects` (Netlify) are included
so deep links like `/services/implants` survive a reload.

## Demo limits (important)
- Front-end demo only: bookings, enquiries, live chat, announcements, visibility toggles
  and portal/admin data are stored in the browser's localStorage (`dental-prestige-v2 (v1 data auto-migrates, old service ids mapped to the exact 13)`)
  and reflect across public site / patient portal / admin **in the same browser only**.
  There is no server, database, real authentication, payment, or real video call.
- The video room shows your own camera preview locally (with permission) and simulates
  the consultation; nothing is transmitted or recorded.
- The AI assistant is rule-based (services, dentists, hours, booking) and gives no diagnosis.
- No prices are shown: pricing is confirmed transparently at the clinic. Insurance note is
  shown exactly as supplied. Only "Lahore" is stated — no street address was supplied.
- Reset demo data from Patient Portal → Profile & Settings, or Admin → Website Settings.

## Assets / size tradeoff
SVG line-art only (yellow tooth logo/art, icons, teal initials avatars) — no photos. This keeps the ZIP
small and the site very fast, at the cost of no real clinic/doctor photography. A photo
version can be added later with real images supplied by the clinic (larger ZIP, slower
first load). Fonts: Playfair Display + Inter from Google Fonts with serif/sans fallbacks.
