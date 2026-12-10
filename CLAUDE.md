# CLAUDE.md — Ayadi (أيادي)

Read this before changing anything. It records what the team and Claude agreed, so every session keeps the same
direction.

## The project

- Course: **CPIT 354 Human–Computer Interaction** (group project, due Week 13). Deliverables: a working
  prototype, a report and a presentation with a live demo.
- Idea: one place to find and book home-service professionals (electricians, plumbers, painters, AC
  technicians and more), see what the service includes, and book it easily. Several services can go in one order.
- It is a **front-end prototype**: fictional data, no backend, no payments, no login. Orders live in
  `localStorage`. Do not add a server.
- Name: **Ayadi / أيادي** ("hands", as in skilled hands and safe hands). Earlier names must not return:
  *HomeServe* belongs to a real company; *Rukn* (ركن) was dropped because it reads as "parking" in everyday Saudi
  speech and its mark looked like an arrow.
- Logo (chosen from six directions on the logo canvas): a house drawn in four nested fingerprint ridges under an
  open amber roof, with a lit amber doorway. The ridges carry the eight service colours, two per ridge, and break
  where one trade hands over to the next. Story: skilled hands (the name) leave their touch (the ridges) on your
  home (roof and door), across every trade (the colours). Amber is only for the roof and door; that's why
  electrical's dot is lemon (`#dcc22c`), not gold. Source: `src/components/brand.tsx`. App icons: `public/favicon.svg` is
  drawn for 16-32px (two heavier ridges, so it stays crisp in a browser tab); `public/apple-touch-icon.png` is the
  full mark, full-bleed, for phone home screens. Rejected: two hands forming a roof (blurred below 24px), open palm (reads as a hamsa or
  "stop"), coloured fingers (childish), a lowercase a under a roof (drops "hands", Latin-only).
- Logo in use: on the website the mark is **bare, with no tile** (a tile is the app-icon format; in a header it
  looks pasted on, and the sites the professor admires use bare marks). Without the navy tile behind it, its colours
  come from `--mark-*` tokens tuned per theme: deeper versions of the eight service colours and a deeper amber on
  sand, the bright ones on the dark ground, each set at one perceived lightness (OKLCH) so no strip jumps out (a test keeps every part at 3:1 or more on the page and bands). The
  **tile** version stays for app-icon places only: the browser tab and the phone home screen. Header mark 32px tall
  (27px when the header slims, 30px on phones), 1.2 times as wide; wordmark **"Ayadi"** with a capital A, Readex Pro
  600, 28px. The band and hero watermarks use the same bare drawing in one colour with heavier lines.

## The professor (shapes every decision)

- Very demanding; grades on how well the course material is applied. He asks "why this size?", "why this
  colour?", "why here?" during the demo. Every visible choice needs a reason tied to a course concept.
- Admires Apple, Samsung and Mercedes-Benz websites: restraint, big clear type, generous space, one message per
  screen, consistent components, purposeful motion.
- Expects the report to follow his structure: Introduction · 1 PACT · 2 Actions and Affordance (affordance,
  constraints, visibility, feedback, mapping, metaphors, mental models, Nielsen's 10 heuristics) ·
  3 Psychological principles (expectation, perception, attention, memory) · 4 Gestalt · 5 Requirements gathering
  and design (more chapters still to come; use his terms when they arrive).
- He does **not** expect real user testing.

## Agreed decisions (do not undo without asking the team)

- **Service first.** Home → service → jobs → professional → time → order. The directory never opens on a wall
  of people.
- **Showcase style where people browse** (home, services, service, profile); **calm style where they do a task**
  (planning a visit, the order, checkout). Scroll effects and big motion only on browsing pages.
- **Every page opens on a tinted, illustrated band** (no blank white tops). Service pages use their service's
  colour; other pages use warm sand. White is for cards only.
- **Several services in one order** ("basket"): each service becomes one visit with its own professional and
  time; contact details are entered once; the order gets one reference (`AY-XXXXXX`) and its visits are
  `AY-XXXXXX-1`, `-2`…. Several jobs of the same service share one visit (jobs are checkboxes). The handyman
  covers mixed small jobs.
- **Same time is decided where the time is chosen, not at the end.** The next visit opens on the day another
  visit is already booked (if that professional can come then) and offers one tap, **"Same time as your …
  visit"**, only when they're free at that exact time; otherwise one line says they aren't. On the service page,
  professionals free at the order's time say so in a quiet line and come first in Recommended (only when it tells
  them apart). The order page's **Same time for everyone** switch appears only when visits are at different times
  (it offers only times every professional has free); when they already match it confirms the time with
  **Change for everyone**.
- **Making multi-service discoverable:** service cards have a round "+" to tick them, a bottom bar says
  "2 services selected · Continue"; the header shows **Your order** with a count; after adding a visit a sheet
  says what was added and offers "Next: …" or "Anything else need fixing?"; the order bar stays visible while
  browsing; "How booking works" step 1 and Help question 2 explain it.
- **One professional, several services (related trades only):** a few professionals are verified for a second,
  related trade (AC + electrical, electrical + cookers, carpentry + painting, appliances + AC; never pairs like
  plumbing + electrical). They appear on both service pages. When they are already in the order, or cover
  another ticked service, they're listed first with one line saying so; their visit page offers the other
  service's jobs; choosing them again joins the existing visit (one time, no second appointment). Nothing
  changes for anyone booking a single service.
- **Jobs are chosen once.** On the service page (prices on professional cards update); the visit page then shows
  them as a summary with "Change". The profile shows a read-only price list per service.
- **An inspection stands apart** under "Not sure what's wrong?" and can't be combined with specific jobs of the
  same service (choosing one clears the other).
- **Prices: one price per job, set by Ayadi, the same with every professional.** "Fix a leak" is 120 SAR on the
  service page, the visit page, the order and checkout; no "From", no "up to", no ranges; totals are one number.
  Choosing a professional is about trust and time (rating, experience, reviews, who's free soonest), so pro cards
  show no price and the sort options are Recommended · Soonest · Top rated. One honest rule, said the same way
  everywhere (trust section, service facts, visit page, profile policies, checkout, Help): **"The price you see is
  what you pay. If they find a bigger problem, they tell you the extra cost before starting, and you can say
  no."** Inspections and quotes are one small fee (50 SAR) that counts toward the work if the customer goes ahead;
  visits holding one say "work priced on site". The same-day fee (40 SAR) is added once and labelled.
  Why: one job used to show three numbers on three screens, and "From" meant both "cheapest professional" and
  "depends on what they find" (a team member found it confusing; that's the evidence).
- **Honest status:** "Available today" only while a same-day window is left (they end 8–10 PM); after hours the
  home band and same-day mode say same-day is closed and offer tomorrow. The customer's own ratings count toward
  a professional's average and review count. Visits left in the order whose time has passed turn the order
  count amber and are flagged on the order page.
- **Extras agreed:** reschedule, rate after the job, attach a photo of the problem. **No "favourite worker".**
- **Dark theme:** Light / Dark / Auto (follow the device) in the footer on every screen size; on desktop also a
  quick toggle in the header. Auto is the default.
- **Phone layout:** the tab bar holds Home, Services, Order (with count), My bookings, Help; the phone header is
  just the logo and the language switch.
- **Madinah is the default city**; the five cities stay. No Madinah logos, landmarks or symbols.
- **English is the default language**; Arabic is one tap away and remembered.
- **Professionals have Arabic names** (Saudi and other Arab or expatriate names, plus cleaning teams). The English
  UI shows the transliteration only and the Arabic UI the Arabic only, never both together.
- **Illustrations, not photos.** Everything is drawn in code (SVG/CSS) in one flat style. Objects and rooms only,
  no people or faces. The only photo is one the customer adds of their own problem.
- **No voice search.** **One footer line** carries the prototype disclaimer; the only other label is
  "Example" on the seeded sample order.
- **No Compare feature.** It was removed after review: the professional list already shows rating, years, next
  time and price side by side, so a separate table repeated it and added a toggle, a bar and a page (H8).
- **Booking is short (measured):** each professional card has a **Choose time** button that goes straight to
  planning the visit (the card itself still opens the profile for reviews); **checkout is one page** (details, the
  visits being confirmed, total, one Confirm button); a **search lists matching jobs** first, and each opens its
  service with that job already ticked. Click counts are under "Measured flows" below.

## Design system (`src/styles/`)

- Files: `tokens.css` (fonts, colours for both themes, service worlds) · `base.css` (type, layout, header,
  buttons, forms, dialogs, bars) · `pages.css` (bands and pages) · `motion.css` (illustration motion) ·
  `responsive.css` (phone layout, reduced motion).
- **Type scale:** 12 / 14 / 17 / 22 / 28 / 40 / 64 px (`--t12` … `--t64`). Body text is 17px. Do not introduce
  other sizes (exceptions: the wordmark, and avatar initials, which scale with the avatar).
- **Fonts (self-hosted, work offline on demo day):** *Readex Pro* for headings (one family designed for Latin and
  Arabic; wide, open shapes read at a glance). *IBM Plex Sans* + *IBM Plex Sans Arabic* for body text (a matched
  pair, so both languages share one rhythm). Only Latin and Arabic subsets ship.
- **Spacing:** 8px grid (4px allowed inside small components). **Radii:** `--r` 12px, `--pill`, and one large
  "roof" corner (`--corner`, `border-start-start-radius`) on illustration panels, echoing the logo's roof.
- **Colour (light):** sand page `#f6f0e6`, white cards, navy ink `#173b57`; **teal `#077369` only for things you
  can act on**; clay `#9a532a` only for the hero's second line; amber `#e9a85b` is the brand light (doorway,
  greeting icon, decoration). Status colours: success, info (on the way), danger, urgent.
- **Service colour worlds:** each service has an accent (text-safe), a tint (bands, card art), a blob (behind
  its drawing) and a dot (chips, picked rings): electrical amber, plumbing blue, AC ice blue, painting rose,
  carpentry walnut, cleaning lavender, appliances steel, handyman olive. Add `.svc-<slug>` to any element to
  step into a world.
- **Dark theme:** night-blue ground `#101a22`, lighter accents, dark text on teal buttons. Drawings keep their
  daylight blobs (slightly dimmed) so they stay legible. Defined three ways in `tokens.css` (system, toggle,
  light default); keep them identical.
- `tests/contrast.test.mjs` checks every text pair and every service world in **both themes** (WCAG AA 4.5:1;
  borders and stars 3:1). If you change a colour, run it.
- **Touch targets:** at least 44px (Fitts' law; Apple's HIG minimum).
- **Logical CSS properties** (`margin-inline`, `inset-inline`, `border-start-start-radius`) so RTL just works.
  Illustrations are not mirrored in Arabic; layout, arrows (`.forward`), patterns and step motion are.

## Motion rules

- Every animation must name its purpose (feedback, visibility of status, continuity, attention). If it can't,
  remove it. UI transitions 150–450ms. Entrance animations play once. Nothing loops on its own.
- **Scroll effects (browsing pages only):** the hero room turns from day to evening as you scroll past it
  (`--night`, written by `useNight` in `Home.tsx`; at night or in the dark theme the lamp is already on);
  "How booking works" is told by scrolling, with a sticky phone that changes screen for each step; service and
  profile bands use gentle parallax (`useScrollProgress`); the header slims after the page moves; sections
  reveal once when they enter the screen.
- Service drawings react on hover/focus of their card (plug, drip, airflow, roller, saw, mist, drum, tools) and
  play their action once when a service page opens.
- Feedback motion: ticked cards, the order count bumps, the "added" sheet slides up, toasts (with Undo when
  something was removed), the confirmation tick draws itself.
- The logo draws itself once per visit (first page only, under 0.7 s): the door lights, the ridges spread out
  from it, the roof settles. Purpose: the app is ready, and it tells the brand story in one glance.
- List re-ordering and the theme switch use the View Transitions API when available (progressive enhancement).
- `prefers-reduced-motion: reduce` turns every animation, transition and scroll effect off. Keep it that way.
- In SVG, only the animated parts get `transform-box`/`transform-origin`; drawings that use the `transform`
  attribute must not inherit them, or their geometry shifts.

## Data model (`src/data.ts`)

- `DraftVisit` (in the basket): professional, jobs[] (job ids are unique across services, so one visit can hold
  jobs from two services), urgent, date, time, notes, optional photo (a downscaled JPEG data URL, kept on this
  device). `visitServices(jobs)` gives the services a visit covers; `Provider.also` lists second trades. `Order` = contact (name, phone, address) + visits; `Visit` adds id,
  orderId, category, cancelled, rescheduled count and rating.
- Storage keys start with `ayadi-` (orders, cart, contact, lang, theme in `localStorage`; picks and queue in
  `sessionStorage`).
- Status is computed from the time (`liveStatus`): Confirmed → On the way (1h before) → Completed (2h after);
  Cancelled wins. Reschedule and cancel are allowed while Confirmed; cancelling within 2 hours shows a fee note.
- A finished **sample order** (`src/utils/sample.ts`, labelled "Example") is seeded once so the demo can show a
  completed visit, a given rating and one waiting to be rated.

## Content rules

- Bilingual values are `{ en, ar }` objects (`Text` in `content.ts`); interface copy lives in `i18n.ts` with
  both languages side by side. Never add one language without the other (a test enforces non-empty copy).
- Arabic counts use `plural()` (1, 2, 3–10, 11+ forms). Never build Arabic counts by string concatenation.
- Numbers use Western digits in both languages; dates use the Gregorian calendar.
- A job's `price` is one number (SAR, in steps of 5) on the job itself; professionals have no price level.
  `visitPrice(jobIds, urgent)` adds up a visit's jobs (they may come from two services) and the same-day fee once.
  Inspections and quotes cost `INSPECTION_PRICE` (50). Time on site still comes from each job's `mins` range ("30 min – 1.5 hrs", "من ساعة ونصف إلى ساعتين").
- Copy is short, plain and specific. Avoid decorative labels and eyebrow text that says nothing.

## Where the course concepts live (for the report and the demo)

- **PACT:** People: bilingual UI, RTL, light/dark, remembered contact details, plain language. Activities:
  one or several services → jobs → professional → time → one checkout. Context: Madinah default, Saudi phone
  formats, national address short code, same-day requests, families fixing several things at once.
  Technologies: responsive web, mobile tab bar, optional GPS and camera photo, works without the map.
- **Affordance:** whole cards are clickable (stretched links) with a separate round "+" to tick; checkboxes for
  jobs (pick several) vs radios for times (pick one); buttons look pressable; the photo drop zone.
- **Constraints:** past and booked times disabled; same-day only with professionals available today; shared times only where everyone is free; phone and short-code formats validated.
- **Visibility:** "Your order" count in the header; bottom bar for ticked services and the order; "Service 1 of 2"
  progress; Order → Details and confirm progress; live status timeline; availability on every card; upcoming badge on My bookings.
- **Feedback:** inline errors with a count announcement; the "added" sheet; toasts with Undo; picked cards change
  colour; jobs summary updates price and time live; confirmation tick.
- **Mapping:** steps and progress move in reading direction (mirrored in Arabic); the map follows the city or
  GPS; the evening scene follows the scroll; each service keeps one colour everywhere.
- **Metaphors:** a shopping basket for the order; calendar day chips; the fingerprint-house logo; service drawings.
- **Mental models:** "add to basket, then check out once", like familiar delivery and shopping apps.
- **Heuristics:** H1 status (timeline, counts, honest "Available today", closed same-day state, stale visits
  flagged), H3 control (Undo, edit, remove, reschedule, cancel with
  confirmation), H4 consistency (one card style, one checkbox pattern, one price per job on every screen), H5 error prevention (disabled slots,
  shared-time check, "same time" offered only when that professional is free, slot re-check at confirm), H6 recognition (remembered details, visible choices, everything being confirmed on the checkout page, "Same
  time as your … visit" instead of remembering it), H7
  flexibility (search that finds jobs, popular chips, tick several, Choose time straight from the list, book
  again, same time for all, one professional for two services), H8 minimalism (jobs chosen once), H9 recovery (plain error messages with the fix), H10 Help/FAQ.
- **Self-review (for the report's evaluation section):** a heuristic walk-through found and fixed: jobs chosen in
  three places, own rating not counted, inspection combinable with repairs, the order bar covering page ends,
  "Available today" after hours, same-day fee missing from list prices, awkward durations, range-only prices,
  a hidden order count on phones, an unlabelled "+" on service cards, a tick-list that outlived an emptied
  order, a Compare feature that repeated the list, a three-screen checkout, a profile page forced on people who
  had already chosen, a search that made people find their job twice, and "same time for everyone" offered only
  after every time had been picked, and prices that changed with the professional and the screen (one job showed
  three numbers, "From" meant two things, and totals were ranges).
- **Psychological principles:** expectation (standard patterns: basket, steps), perception (hierarchy, colour
  worlds), attention (one primary action per screen, bottom bar), memory (details once, everything being confirmed on one page, basket
  persists, recognition over recall).
- **Gestalt:** similarity (one style for all drawings and chips; a service's colour repeats on its band, card,
  chip and visit), proximity and common region (cards, bands), continuity (scroll story, progress bars, list
  re-ordering), figure–ground (watermarks fade behind text), closure (the tick; the logo's broken ridges still read as whole outlines), common region (the roof gathers
  the eight trades), similarity (each ridge segment uses its service's colour).

## Measured flows (shortest real path, counted by a script on the built app)

| Task | Before | After |
| --- | --- | --- |
| One job, first time (+5 typed fields) | 10 clicks, 6 screens | 8 clicks, 5 screens |
| One job, returning customer | 10 | 8 |
| Two services, two professionals | 18 | 15 |
| AC + electrical, one professional | 14 | 12 |
| Same-day request | 11 | 9 |
| Search "leak", then book | 11 | 8 |
| Two services, everyone at the same time | 17 (find the day and time again) | 16 (one tap, nothing to remember) |
| Rate a finished visit | 4 | 4 |

Where the clicks went: the profile page is optional (Choose time on the card), checkout lost its Continue step,
and a searched job arrives already ticked. Re-measure after any change to the booking path.

## Working rules

- Run `npm run typecheck`, `npm test` and `npm run build` before committing. Fix failures; don't skip tests.
- Check every changed screen in English and Arabic, light and dark, on desktop (~1440px) and mobile (390px).
- Keep accessibility: labelled fields, `aria-describedby` for hints and errors, visible focus rings, no
  `aria-label` on plain spans (use visually hidden text), headings in order (h1 → h2 → h3).
- Commit in small steps with clear messages. Never commit `node_modules`, `dist` or `dist-static`.

## Still to do

- Design-decisions sheet: every number and choice mapped to a chapter (for the professor's "why" questions).
- Report sections 1–4 with screenshots of this version; section 5 and later after the next chapters.
- Presentation slides and a demo script.
