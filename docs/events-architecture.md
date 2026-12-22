# Events Architecture

## Purpose

JRHOF events are content records, not pages that are reused and overwritten each year. Every golf tournament, induction banquet, and future recurring program receives an immutable annual record in `src/data/events.ts`. The shared route renderer turns those records into detail pages, while landing and archive pages are generated from the same data.

## URL conventions

Program landing pages remain stable:

- `/events/`
- `/events/golf/`
- `/events/induction-banquet/`

Annual instances use this canonical pattern:

```text
/events/{event-type}/{year}-{descriptive-event-slug}/
```

Examples:

- `/events/golf/2026-umpires-cup-iv/`
- `/events/induction-banquet/2026-hall-of-fame-induction-banquet/`

Never replace an older record when a new year is announced. Never use a bare year as the canonical slug. A legacy or generic year URL may redirect to the descriptive canonical URL.

## Content model

`EventRecord` supports:

- identity: `id`, `eventType`, `year`, `slug`, `canonicalPath`
- presentation: `title`, `shortTitle`, `subtitle`, `description`, `recap`, `heroImage`
- lifecycle: `status`, `startDate`, `endDate`, `displayDate`
- place: `venueName`, `venueAddress`, `venueNote` (for example a coming name change), `venuePostalAddress`, `location`
- participation and media: `registration`, `gallery`, `keepsake`, `flyer`, `program`, `documents`
- people and partners: `sponsors`, `photographer`, `inductees`
- discovery: `seoTitle`, `seoDescription`, and optional `seoDescriptionRegistrationOpen` (the meta description while registration is open)

Allowed primary lifecycle values are `scheduled`, `registration-open`, `completed`, `gallery-published`, and `archived`. Registration and gallery availability are modeled separately so a completed event can gain a gallery without losing its historical state.

`registration.status` is `not-open`, `open` or `closed`. Online registration settings (prices, early bird, meals, guest limit, dates) live in `src/data/registrations.ts` and must match the Zeffy campaign ([operations/ZEFFY.md](operations/ZEFFY.md)). An event's register page shows the Zeffy form only while its registration is `open`.

## Rendering and canonical behavior

`src/pages/events/[eventType]/[slug].astro` generates every annual instance from the event data. It also generates the canonical tag, breadcrumbs, Event structured data, program/archive links, gallery, and support panel. Event structured data is published only when the record has both a `startDate` and a venue (`venueName` or `venueAddress`), the two fields Google requires; a record missing either renders as a plain page with no Event schema until the verified fact is added. `scripts/test-event-schema.mjs` enforces this. The landing pages and `/events/archive/` read the same records, avoiding hand-maintained duplicate cards.

Pages that feature events read them from the data too:
- `upcomingEvents` is `scheduled` and `registration-open` records, soonest `startDate` first.
- `completedEvents` is `completed` and `gallery-published` records, most recent first.
- `nextEvent(eventType?)` picks the featured event on the events hub and the banquet program page, including its date graphic and registration line (`registrationStatusText()`).
- The homepage shows the next upcoming event followed by the two latest completed ones.

Event cards everywhere (homepage, `/events/`, program pages, the archive, and "more events" on detail pages) use `EventPhotoCard.astro`. The next event uses `FeaturedEvent.astro`; the archive and support panels use `EventsClosing.astro`. Each published gallery's cover photo (and, for portrait photos, its focal point) is chosen in `src/data/galleries/covers.ts`; past-event pages use the hero image, or else that cover, as their banner and as the Event schema image.

Adding a record with a `startDate` therefore updates those pages without template edits. The homepage's "Hall of Fame Inductees" section shows the most recent `induction_year` in `src/data/inductees.json`.

The 2027 banquet is the one bespoke detail page. `isBanquet2027` in the route switches to `Banquet2027Hero.astro` and a hand-written layout, and `scripts/test-banquet-public-page.mjs` asserts its copy in both the opens-soon and open states. Its venue map (`VenueLocation.astro`) uses Google Maps' keyless share embed, loaded only when the map scrolls into view, with the address and a directions link available without it. Future upcoming events should get a reusable layout rather than another per-year branch.

### Keepsakes

An event with `keepsake` set shows its scanned program and scrapbook as page-turning books, its honorees with their plaques, a name finder and a corrections button, in place of the standard inductee grid and archive note. `EventKeepsake.astro` renders it from `src/data/keepsakes/<event-id>.ts`; scans resolve by source filename through the event's R2 manifest. The books use the MIT-licensed `page-flip` package, bundled only on keepsake pages (license in `public/licenses/`); without JavaScript they are sideways-scrolling strips. To add one, process the scans as an event in `scripts/event-media.mjs`, write its data file, register it in `src/data/keepsakes/index.ts` and in the component's manifest map. Blur private addresses and phone numbers before processing. `scripts/test-event-keepsake.mjs` checks the 2010 page.

The generated sitemap receives the immutable instance routes automatically. Redirects in `public/_redirects` preserve only known older URLs; internal links always use `canonicalPath`.

## Event lifecycle

1. Create the annual record as `scheduled` after the date is approved.
2. Add confirmed venue and registration details; change to `registration-open` (and `registration.status: 'open'`) only when registration works and is approved.
3. After the event, set `completed`, close registration, and add the recap.
4. Process and publish approved derivatives; set gallery status to `published` and the primary event status to `gallery-published`.
5. Use `archived` for a historical record whose verified details are intentionally limited.
6. Keep the record, canonical URL, media keys, and documents intact when a new year is added.

## Add a new annual event

1. Choose an existing `eventType`, or extend `EventType` and add a matching program landing page.
2. Add a complete `EventRecord` in `src/data/events.ts` with a unique ID and descriptive slug.
3. Confirm that `canonicalPath` exactly matches `/events/{eventType}/{slug}/`.
4. Add only verified dates, location, people, registration, documents, and sponsor details.
5. Run `npm run verify`.
6. Inspect the detail page, program landing page, full archive, breadcrumbs, JSON-LD, and sitemap.

## Add a gallery

1. Complete the archival and processing steps in `docs/MEDIA.md`.
2. Commit the generated manifest under `manifests/r2/`; never commit image binaries or originals.
3. Import the manifest in the shared annual-instance route and add its key to the manifest map.
4. Set `gallery.status` to `published` only after every object is accessible and checksum-verified through `media.jrhof.org`.
5. Record the public derivative count and permanent media path in the event record, and pick a cover photo in `src/data/galleries/covers.ts`.

## Validation checklist

- Every event has one descriptive canonical path.
- Landing, archive, card, breadcrumb, sitemap, metadata, and schema URLs match `canonicalPath`.
- Past instances remain reachable after a new year is added.
- Registration state and event state are accurate.
- Event dates and structured data match approved facts.
- Galleries contain optimized R2 derivatives only.
- Existing published golf object URLs remain unchanged.
- Redirects point directly to the final canonical URL.
- `npm run verify` and `git diff --check` pass.
