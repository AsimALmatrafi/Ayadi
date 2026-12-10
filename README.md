# Ayadi · أيادي

A bilingual (English / Arabic) home-services booking prototype for **CPIT 354 Human–Computer Interaction**.
People choose what needs fixing (electrical, plumbing, AC, painting, carpentry, cleaning, appliances,
handyman), pick a verified professional and a time for each, and confirm everything as one order.

*Ayadi* (أيادي) means "hands": skilled hands for every home. The logo is a house drawn in fingerprint ridges, in the
eight service colours, under an open amber roof with a lit doorway: skilled hands leaving their touch on your home.

> University prototype. Professionals, prices and reviews are fictional. There is no server, payment or
> login; orders are saved in the browser on this device only.

## Run it on Windows

1. Install **Node.js LTS** from [nodejs.org](https://nodejs.org) (keep "Add to PATH" ticked).
2. Double-click **`Start-Ayadi.cmd`**. The first run installs packages (needs internet), then the site opens in
   your browser. Keep the black window open while you use it; press `Ctrl+C` to stop.

Or from a terminal:

```powershell
npm.cmd install
npm.cmd run dev
```

## Check and build

```powershell
npm.cmd run typecheck   # TypeScript
npm.cmd test            # content, prices, schedule, orders, validation, search and colour-contrast tests
npm.cmd run build       # production files in dist/
```

The app is a single-page app: when hosting `dist/`, send unknown routes to `index.html`.

To host it somewhere that can't do that (GitHub Pages, a shared folder, a USB stick), run
`npm.cmd run build:static`. It writes `dist-static/`, which uses relative paths and `#/` routes and works from
any folder. Fonts are bundled, so it also works offline (only the optional map needs internet).

## What it does

- **Browse:** time-aware greeting, search in English or Arabic, popular jobs, eight services each with its own
  colour and drawing, same-day help, and a scroll-told "How booking works".
- **Several services, one order:** tick several services (or add them one by one); each becomes a visit with its
  own professional and time. Several jobs of one service share a visit, and a professional verified for two
  related trades (e.g. AC and electrical) can do both in one visit. Optionally ask everyone to come at the same
  time. Enter your details once and get one reference for the whole order.
- **Clear prices:** standard jobs have a fixed price; others start "From" a price that is confirmed on site
  before work starts.
- **Plan a visit:** choose jobs (prices and time add up live), a day and time or a same-day window, add a photo
  of the problem and a note.
- **After booking:** live status for each visit, reschedule, cancel, rate the professional when the job is done,
  book again.
- **Comfort:** light, dark or automatic theme, full right-to-left Arabic, reduced-motion support, keyboard and
  screen reader friendly.

## What's inside

```text
src/
  App.tsx                 shell: state, header (order, theme, language), routes, bottom bars, footer, toasts
  content.ts              services, jobs (price + time on site), 24 professionals, reviews (English + Arabic)
  i18n.ts                 interface copy (English + Arabic) and Arabic plural rules
  data.ts                 types (visits, orders), storage, availability, shared times, statuses, formatting
  styles/                 tokens.css · base.css · pages.css · motion.css · responsive.css
  components/
    brand.tsx             logo mark, wordmark, brand pattern
    art.tsx               hand-drawn SVG illustrations (hero room, 8 services, empty states, same-day, tick)
    ui.tsx                page band, avatar, rating, fields, steps, dialog/sheet, star rating, empty state
    services.tsx          search box and service cards (open or tick)
    pros.tsx              professional card (with Choose time), bottom bar (ticked services / order)
    visit.tsx             job checklist, day-and-time picker, photo field
    BookingUI.tsx         status badges, timeline, visit block, booking card
    LocationFields.tsx    address fields with an optional map pin (Leaflet + OpenStreetMap)
  hooks/                  app context, scroll reveal and scroll progress
  pages/                  Home, Services, Service, Profile, Visit (plan a visit), Order, Checkout (one page),
                          Bookings (+ visit details, confirmation), Help
  utils/                  search, validation, order references and filters, cities, sample order
tests/                    Node test runner (node --experimental-strip-types)
```

## Notes

- Language and theme choices are remembered. Arabic switches the whole layout to right-to-left.
- The map needs internet for OpenStreetMap tiles; typing the address always works without it.
- Motion is purposeful and switches off when the device's "Reduce motion" setting is on.
- See `CLAUDE.md` for the design rules and decisions behind the interface.
