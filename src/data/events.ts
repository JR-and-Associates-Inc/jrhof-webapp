import { mediaUrl } from '../lib/media';
import type { KeepsakeId } from './keepsakes';
import { findRegistration, formatUsd } from './registrations';

export type EventType = 'golf' | 'induction-banquet';
export type EventStatus =
  | 'scheduled'
  | 'registration-open'
  | 'completed'
  | 'gallery-published'
  | 'archived';

export interface EventDocument {
  label: string;
  url?: string;
  status: 'available' | 'pending' | 'unavailable';
}

export interface EventGallery {
  status: 'published' | 'prepared' | 'pending' | 'unavailable';
  manifest?: 'golf-2024' | 'golf-2025' | 'golf-2026' | 'banquet-2026';
  mediaPath?: string;
  count?: number;
}

export interface EventSponsor {
  name: string;
  url?: string;
}

export interface EventPhotographer {
  name: string;
  person?: string;
  url?: string;
}

export interface EventRegistration {
  status: 'not-open' | 'open' | 'closed';
  url?: string;
  note?: string;
}

export interface EventPostalAddress {
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  addressCountry: string;
}

export interface EventRecord {
  id: string;
  eventType: EventType;
  year: number;
  slug: string;
  canonicalPath: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  status: EventStatus;
  startDate?: string;
  endDate?: string;
  displayDate: string;
  venueName?: string;
  venueAddress?: string;
  venueUrl?: string;
  /** Short note shown under the venue, such as an upcoming name change. */
  venueNote?: string;
  venuePostalAddress?: EventPostalAddress;
  location?: string;
  description: string;
  recap?: string;
  heroImage?: string;
  /** Alt text for heroImage where the photo shows something specific. */
  heroImageAlt?: string;
  /**
   * Ticket prices for events without a registrations.ts entry (golf). Published
   * as schema.org Offers while registration is open; must match the Zeffy campaign.
   */
  offers?: { name: string; priceCents: number }[];
  /** When those offers went on sale (ISO 8601); published as each Offer's validFrom. */
  offersValidFrom?: string;
  flyer?: EventDocument;
  program?: EventDocument;
  registration?: EventRegistration;
  gallery?: EventGallery;
  /** Scanned program and scrapbook shown as page-turning books (src/data/keepsakes/). */
  keepsake?: KeepsakeId;
  sponsors: EventSponsor[];
  photographer?: EventPhotographer;
  inductees: string[];
  documents: EventDocument[];
  seoTitle: string;
  seoDescription: string;
  /** Optional meta description used only while registration.status is 'open'. */
  seoDescriptionRegistrationOpen?: string;
}

const leBaronPortraits: EventPhotographer = {
  name: 'LeBaron Portraits',
  person: 'Scott LeBaron',
  url: 'https://www.lebaronportraits.com/',
};

const kskSponsor: EventSponsor = { name: 'KSK' };

export const events: EventRecord[] = [
  {
    id: 'banquet-2027',
    eventType: 'induction-banquet',
    year: 2027,
    slug: '2027-hall-of-fame-induction-banquet',
    canonicalPath: '/events/induction-banquet/2027-hall-of-fame-induction-banquet/',
    title: '2027 Hall of Fame Induction Banquet',
    shortTitle: '2027 Induction Banquet',
    subtitle: 'Honoring Colorado’s baseball umpiring legacy',
    status: 'registration-open',
    startDate: '2027-02-06T12:00:00-07:00',
    endDate: '2027-02-06T16:00:00-07:00',
    displayDate: 'Saturday, February 6, 2027 · noon–4 p.m.',
    venueName: 'Holiday Inn Denver–Lakewood (becoming DoubleTree by Hilton)',
    venueAddress: '7390 W. Hampden Ave., Lakewood, CO 80227',
    venueNote: 'Same hotel and address; the new name takes effect in early February 2027.',
    venueUrl: 'https://www.ihg.com/holidayinn/hotels/us/en/lakewood/denlw/hoteldetail',
    venuePostalAddress: {
      streetAddress: '7390 W. Hampden Ave.',
      addressLocality: 'Lakewood',
      addressRegion: 'CO',
      postalCode: '80227',
      addressCountry: 'US',
    },
    location: 'Lakewood, Colorado',
    description: 'The Joe Rossi Umpires Hall of Fame will gather for its annual induction banquet on Saturday, February 6, 2027.',
    // Keep recap and seoDescription free of registration state: the page, buttons
    // and schema show it from registration.status, so the launch flip stays two lines.
    // seoDescriptionRegistrationOpen replaces the meta description only while open.
    recap: 'Celebrate the Class of 2027: Kirby Clock, Sean Grogan, and Brent Mulliniks. Business casual attire.',
    heroImage: '/images/events/banquet-2027-hero.jpg',
    // Launch day: set this to 'open' and the event status to 'registration-open'.
    // Seat price, dates, and meals live in src/data/registrations.ts.
    registration: {
      status: 'open',
      url: '/events/induction-banquet/2027-hall-of-fame-induction-banquet/register/',
    },
    gallery: { status: 'unavailable' },
    sponsors: [],
    inductees: ['Kirby Clock', 'Sean Grogan', 'Brent Mulliniks'],
    documents: [],
    seoTitle: '2027 Hall of Fame Induction Banquet',
    seoDescription: 'Celebrate Kirby Clock, Sean Grogan, and Brent Mulliniks at the 2027 Hall of Fame Induction Banquet, February 6, 2027, noon–4 p.m., at Holiday Inn Denver–Lakewood.',
    seoDescriptionRegistrationOpen: 'Register for the 2027 Hall of Fame Induction Banquet honoring Kirby Clock, Sean Grogan, and Brent Mulliniks, Saturday, February 6, 2027, in Lakewood, Colorado.',
  },
  {
    id: 'golf-2027',
    eventType: 'golf',
    year: 2027,
    slug: '2027-umpires-cup-v',
    canonicalPath: '/events/golf/2027-umpires-cup-v/',
    title: '2027 Joe Rossi Umpires Hall of Fame Presents – The Umpire’s Cup V',
    shortTitle: 'The Umpire’s Cup V',
    subtitle: 'The Hall of Fame’s annual summer golf fundraiser',
    // Registration opened December 3, 2026, when the Zeffy campaign was published.
    status: 'registration-open',
    startDate: '2027-06-26T08:00:00-06:00',
    endDate: '2027-06-26T15:00:00-06:00',
    displayDate: 'Saturday, June 26, 2027 · 8 a.m.–3 p.m.',
    venueName: 'Applewood Golf Club',
    venueAddress: '14001 W. 32nd Ave., Golden, CO 80401',
    venuePostalAddress: {
      streetAddress: '14001 W. 32nd Ave.',
      addressLocality: 'Golden',
      addressRegion: 'CO',
      postalCode: '80401',
      addressCountry: 'US',
    },
    location: 'Golden, Colorado',
    description: 'Join hosts Joe and Barb Rossi for The Umpire’s Cup V at Applewood Golf Club in Golden, in support of the Joe Rossi Umpires Hall of Fame.',
    recap: 'Single golfer $130, twosome $260, foursome $520. Hole sponsorships ($500) and event sponsorships ($2,000) each include four golfers. Add mulligans and raffle tickets when you register.',
    // Joe Rossi teeing off at The Umpire’s Cup III (2025 gallery photo 89).
    heroImage: 'https://media.jrhof.org/events/golf/2025/umpires-cup-iii/v1/web/2025-umpires-cup-iii-089.webp',
    heroImageAlt: 'Joe Rossi tees off at The Umpire’s Cup III in 2025',
    offers: [
      { name: 'Single golfer', priceCents: 13000 },
      { name: 'Twosome', priceCents: 26000 },
      { name: 'Foursome', priceCents: 52000 },
      { name: 'Hole sponsor (four golfers)', priceCents: 50000 },
      { name: 'Event sponsor (four golfers and a tee box sign)', priceCents: 200000 },
    ],
    // Sales opened when the Zeffy campaign was published (see status above).
    offersValidFrom: '2026-12-03T00:00:00-07:00',
    registration: {
      status: 'open',
      url: '/events/golf/2027-umpires-cup-v/register/',
      note: 'Registration is open. Add mulligans and raffle tickets when you register.',
    },
    gallery: { status: 'unavailable' },
    sponsors: [],
    inductees: [],
    documents: [],
    seoTitle: '2027 Umpire’s Cup V Golf Tournament',
    seoDescription: 'Golf with the Joe Rossi Umpires Hall of Fame at The Umpire’s Cup V, Saturday, June 26, 2027, at Applewood Golf Club in Golden, Colorado.',
    seoDescriptionRegistrationOpen: 'Register for The Umpire’s Cup V golf tournament, June 26, 2027, at Applewood Golf Club in Golden, Colorado. Singles $130, foursomes $520, sponsorships available.',
  },
  {
    id: 'golf-2026',
    eventType: 'golf',
    year: 2026,
    slug: '2026-umpires-cup-iv',
    canonicalPath: '/events/golf/2026-umpires-cup-iv/',
    title: '2026 Joe Rossi Umpires Hall of Fame Presents – The Umpire’s Cup IV',
    shortTitle: 'The Umpire’s Cup IV',
    subtitle: 'The Hall of Fame’s annual summer golf fundraiser',
    status: 'gallery-published',
    startDate: '2026-06-27T08:00:00-06:00',
    displayDate: 'Saturday, June 27, 2026',
    venueName: 'Applewood Golf Club',
    venueAddress: '14001 W. 32nd Ave., Golden, CO 80401',
    location: 'Golden, Colorado',
    description: 'The Umpire’s Cup IV brought golfers, sponsors, donors, volunteers, and Hall of Fame supporters together for the annual summer fundraiser.',
    recap: 'The photography archive follows the day from arrivals and group portraits through play on the course.',
    flyer: {
      label: '2026 Tournament Flyer',
      url: 'https://media.jrhof.org/events/golf-tournament/2026/golf_tournament_flyer_2026.pdf',
      status: 'available',
    },
    registration: { status: 'closed', note: 'This tournament has ended, and registration is closed.' },
    gallery: {
      status: 'published',
      manifest: 'golf-2026',
      mediaPath: 'events/golf/2026/umpires-cup-iv/v1/',
      count: 176,
    },
    sponsors: [kskSponsor],
    photographer: leBaronPortraits,
    inductees: [],
    documents: [],
    seoTitle: '2026 Umpire’s Cup IV',
    seoDescription: 'Relive the completed 2026 Joe Rossi Umpires Hall of Fame Umpire’s Cup IV at Applewood Golf Club.',
  },
  {
    id: 'banquet-2026',
    eventType: 'induction-banquet',
    year: 2026,
    slug: '2026-hall-of-fame-induction-banquet',
    canonicalPath: '/events/induction-banquet/2026-hall-of-fame-induction-banquet/',
    title: '2026 Hall of Fame Induction Banquet',
    shortTitle: '2026 Induction Banquet',
    subtitle: 'Celebrating the Hall of Fame Class of 2026',
    status: 'gallery-published',
    startDate: '2026-01-31T18:00:00-07:00',
    displayDate: 'Saturday, January 31, 2026',
    venueName: 'Holiday Inn Denver–Lakewood',
    venueAddress: '7390 W. Hampden Ave., Lakewood, CO 80227',
    location: 'Lakewood, Colorado',
    description: 'The annual banquet brought inductees, family members, friends, and the umpiring community together to recognize service, achievement, and lasting contributions to baseball in Colorado.',
    recap: 'The Joe Rossi Umpires Hall of Fame honored Terry Angell, George Demetriou, and Fred Zuercher as the Class of 2026.',
    heroImage: 'https://media.jrhof.org/events/induction-banquet/2026-hall-of-fame-induction-banquet/hero.webp',
    program: { label: '2026 Banquet Program', status: 'pending' },
    registration: { status: 'closed' },
    gallery: {
      status: 'published',
      manifest: 'banquet-2026',
      mediaPath: 'events/induction-banquet/2026-hall-of-fame-induction-banquet/',
      count: 139,
    },
    sponsors: [],
    inductees: ['Terry Angell', 'George Demetriou', 'Fred Zuercher'],
    documents: [],
    seoTitle: '2026 Hall of Fame Induction Banquet',
    seoDescription: 'Recap and full photo gallery from the 2026 Joe Rossi Umpires Hall of Fame Induction Banquet honoring Terry Angell, George Demetriou, and Fred Zuercher.',
  },
  {
    id: 'golf-2025',
    eventType: 'golf',
    year: 2025,
    slug: '2025-umpires-cup-iii',
    canonicalPath: '/events/golf/2025-umpires-cup-iii/',
    title: '2025 Joe Rossi Umpires Hall of Fame Presents – The Umpire’s Cup III',
    shortTitle: 'The Umpire’s Cup III',
    subtitle: 'The third annual Umpire’s Cup golf fundraiser',
    status: 'gallery-published',
    startDate: '2025-06-28',
    displayDate: 'Saturday, June 28, 2025',
    description: 'The 2025 tournament continued the Hall of Fame’s summer tradition: a day of golf, fellowship, and fundraising in support of Colorado’s baseball umpiring legacy.',
    recap: 'The complete approved tournament photography collection is available below.',
    registration: { status: 'closed', note: 'This tournament has ended, and registration is closed.' },
    gallery: {
      status: 'published',
      manifest: 'golf-2025',
      mediaPath: 'events/golf/2025/umpires-cup-iii/v1/',
      count: 244,
    },
    sponsors: [kskSponsor],
    photographer: leBaronPortraits,
    inductees: [],
    documents: [],
    seoTitle: '2025 Umpire’s Cup III',
    seoDescription: 'Explore the 2025 Joe Rossi Umpires Hall of Fame Umpire’s Cup III golf tournament photography archive.',
  },
  {
    id: 'banquet-2025',
    eventType: 'induction-banquet',
    year: 2025,
    slug: '2025-hall-of-fame-induction-banquet',
    canonicalPath: '/events/induction-banquet/2025-hall-of-fame-induction-banquet/',
    title: '2025 Hall of Fame Induction Banquet',
    shortTitle: '2025 Induction Banquet',
    subtitle: 'An immutable record in the Hall of Fame banquet archive',
    status: 'archived',
    displayDate: '2025 · Exact date not yet recorded',
    description: 'This annual record preserves the 2025 Hall of Fame Induction Banquet in the banquet archive.',
    recap: 'Additional verified details, photographs, and documents will be added to this page as archival materials are digitized and approved.',
    program: { label: '2025 Banquet Program', status: 'pending' },
    registration: { status: 'closed' },
    gallery: { status: 'unavailable' },
    sponsors: [],
    inductees: [],
    documents: [],
    seoTitle: '2025 Hall of Fame Induction Banquet',
    seoDescription: 'Archive record for the 2025 Joe Rossi Umpires Hall of Fame Induction Banquet.',
  },
  {
    id: 'golf-2024',
    eventType: 'golf',
    year: 2024,
    slug: '2024-umpires-cup-ii',
    canonicalPath: '/events/golf/2024-umpires-cup-ii/',
    title: '2024 Joe Rossi Hall of Fame Presents – The Umpire’s Cup II',
    shortTitle: 'The Umpire’s Cup II',
    subtitle: 'A summer tradition preserved in photographs',
    status: 'gallery-published',
    startDate: '2024-06-29',
    displayDate: 'Saturday, June 29, 2024',
    description: 'The Umpire’s Cup brought golfers, umpires, sponsors, and friends together for a day supporting the Hall of Fame’s work.',
    recap: 'This archive follows the tournament from arrival and opening shots through the groups, course moments, and community around the event.',
    registration: { status: 'closed', note: 'This tournament has ended, and registration is closed.' },
    gallery: {
      status: 'published',
      manifest: 'golf-2024',
      mediaPath: 'events/golf/2024/umpires-cup-ii/',
      count: 158,
    },
    sponsors: [kskSponsor],
    photographer: leBaronPortraits,
    inductees: [],
    documents: [],
    seoTitle: '2024 Umpire’s Cup II',
    seoDescription: 'View the optimized 2024 Joe Rossi Hall of Fame Umpire’s Cup II golf tournament gallery, sponsored by KSK with photography by LeBaron Portraits.',
  },
  {
    id: 'banquet-2024',
    eventType: 'induction-banquet',
    year: 2024,
    slug: '2024-hall-of-fame-induction-banquet',
    canonicalPath: '/events/induction-banquet/2024-hall-of-fame-induction-banquet/',
    title: '2024 Hall of Fame Induction Banquet',
    shortTitle: '2024 Induction Banquet',
    subtitle: 'An immutable record in the Hall of Fame banquet archive',
    status: 'archived',
    displayDate: '2024 · Exact date not yet recorded',
    description: 'This annual record preserves the 2024 Hall of Fame Induction Banquet in the banquet archive.',
    recap: 'Additional verified details, photographs, and documents will be added to this page as archival materials are digitized and approved.',
    program: { label: '2024 Banquet Program', status: 'pending' },
    registration: { status: 'closed' },
    gallery: { status: 'unavailable' },
    sponsors: [],
    inductees: [],
    documents: [],
    seoTitle: '2024 Hall of Fame Induction Banquet',
    seoDescription: 'Archive record for the 2024 Joe Rossi Umpires Hall of Fame Induction Banquet.',
  },
  {
    id: 'banquet-2010',
    eventType: 'induction-banquet',
    year: 2010,
    slug: '2010-hall-of-fame-dinner',
    canonicalPath: '/events/induction-banquet/2010-hall-of-fame-dinner/',
    title: '2010 Hall of Fame Dinner',
    shortTitle: '2010 Hall of Fame Dinner',
    subtitle: 'Turn the pages of the dinner program and the scrapbook kept from the evening',
    status: 'completed',
    startDate: '2010-05-25',
    displayDate: 'Tuesday, May 25, 2010',
    venueName: 'Hyland Hills Golf Course Restaurant',
    venueAddress: '96th and Sheridan, Westminster, Colorado',
    location: 'Westminster, Colorado',
    description: 'Fritz Johnstone, Richard Mauro and Robert Schnabel joined the Hall of Fame at the 2010 dinner of the Colorado High School Baseball Umpires Association.',
    recap: 'The evening began with a social hour at 6 p.m., followed by dinner at 7 ($18 a person) and Hall of Fame chairman Joe Rossi at 8.',
    heroImage: mediaUrl('events/induction-banquet/2010-hall-of-fame-dinner/hero.webp'),
    heroImageAlt: 'Robert Schnabel, Richard Mauro and Wade Johnstone, with Fritz Johnstone’s plaque, at the 2010 Hall of Fame Dinner.',
    keepsake: 'banquet-2010',
    sponsors: [],
    inductees: ['Fritz Johnstone', 'Richard Mauro', 'Robert Schnabel'],
    documents: [],
    seoTitle: '2010 Hall of Fame Dinner Program and Scrapbook',
    seoDescription: 'Page through the program and scrapbook from the May 25, 2010 Hall of Fame Dinner honoring umpires Fritz Johnstone, Richard Mauro and Robert Schnabel.',
  },
];

export const eventTypeLabels: Record<EventType, string> = {
  golf: 'Umpire’s Cup Golf Tournament',
  'induction-banquet': 'Hall of Fame Induction Banquet',
};

export const eventTypePaths: Record<EventType, string> = {
  golf: '/events/golf/',
  'induction-banquet': '/events/induction-banquet/',
};

export const eventStatusLabels: Record<EventStatus, string> = {
  scheduled: 'Scheduled',
  'registration-open': 'Registration Open',
  completed: 'Completed',
  'gallery-published': 'Completed · Gallery Published',
  archived: 'Archived',
};

export const banquetEvents = events.filter((event) => event.eventType === 'induction-banquet');
export const golfEvents = events.filter((event) => event.eventType === 'golf');
// ISO dates sort lexically; records without a startDate fall back to their year.
const dateKey = (event: EventRecord) => event.startDate ?? String(event.year);

/** Scheduled or registration-open events, soonest first. */
export const upcomingEvents = events
  .filter((event) => ['scheduled', 'registration-open'].includes(event.status))
  .sort((a, b) => dateKey(a).localeCompare(dateKey(b)));
/** Completed events, most recent first. */
export const completedEvents = events
  .filter((event) => ['completed', 'gallery-published'].includes(event.status))
  .sort((a, b) => dateKey(b).localeCompare(dateKey(a)));
export const galleryEvents = events.filter((event) => event.gallery?.status === 'published');

export function nextEvent(eventType?: EventType) {
  return upcomingEvents.find((event) => !eventType || event.eventType === eventType);
}

/** Short call-to-action copy for an upcoming event's registration state. */
export function registrationStatusText(event: EventRecord) {
  const note = registrationNote(event);
  if (note) return note;
  if (event.registration?.status === 'open') return 'Registration is open.';
  if (event.registration?.status === 'closed') return 'Registration is closed.';
  return event.registration?.note || 'Registration coming soon.';
}

const monthAbbreviations = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/** Calendar parts read straight from the ISO string, so no time zone can shift the day. */
export function eventDateParts(event: EventRecord) {
  const match = event.startDate?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return undefined;
  const [, year, month, day] = match;
  return { month: monthAbbreviations[Number(month) - 1], day, year };
}

export function getEvent(id: string) {
  const event = events.find((record) => record.id === id);
  if (!event) throw new Error(`Unknown event: ${id}`);
  return event;
}

/** Online registration settings for an event, when it uses the jrhof.org checkout. */
export const eventRegistration = (event: EventRecord) => findRegistration(event.id);

/** One-line registration status for event pages and cards. */
export function registrationNote(event: EventRecord): string | undefined {
  const online = eventRegistration(event);
  const status = event.registration?.status;
  if (!online) return event.registration?.note;
  const price = !online.priceApproved
    ? ''
    : online.earlyBird
      ? ` Seats are ${formatUsd(online.earlyBird.seatPriceCents)} through ${online.earlyBird.endsDisplay}, then ${formatUsd(online.seatPriceCents)}.`
      : ` Seats are ${formatUsd(online.seatPriceCents)}.`;
  if (status === 'open') return `Registration is open through ${online.closesDisplay}.${price}`;
  if (status === 'closed') return 'Online registration has closed.';
  return `Registration opens ${online.opensDisplay}.${price}`;
}

/**
 * Analytics event for a real registration button: golf sends golf_register_click,
 * every other event sends event_register_click (docs/ANALYTICS.md).
 */
export const registerClickEvent = (event: EventRecord) => (event.eventType === 'golf' ? 'golf_register_click' : 'event_register_click');

/** Internal registration pages open in the same tab; external ones in a new tab. */
export const registrationLinkAttrs = (url: string) => (url.startsWith('/') ? {} : { target: '_blank', rel: 'noopener noreferrer' });
