// Keepsakes: scanned programs and scrapbooks shown as page-turning books on an
// event page (EventKeepsake.astro). An event opts in with `keepsake` in events.ts.
import { banquet2010 } from './banquet-2010';

export interface KeepsakePage {
  /** Source filename (without extension) recorded in the event's R2 manifest. */
  source: string;
  title: string;
  alt: string;
  /** Stiff covers turn as a board instead of bending. */
  cover?: boolean;
}

export interface KeepsakeBook {
  id: string;
  kicker: string;
  heading: string;
  description: string;
  /** Shape of one page, matching the scans. */
  pageWidth: number;
  pageHeight: number;
  /** Text for a plain closing cover, when the scans have no back cover. */
  backCover?: { title: string; detail: string };
  pages: KeepsakePage[];
}

export interface KeepsakeHonoree {
  /** canonical_slug in inductees.json. */
  slug: string;
  name: string;
  town: string;
  note: string;
  quote: string;
  source: string;
  alt: string;
}

export interface Keepsake {
  honoreesIntro: string;
  honorees: KeepsakeHonoree[];
  program: KeepsakeBook;
  scrapbook: KeepsakeBook;
  /** Scrapbook page number (1-based, cover is 1) to the names labeled on it. */
  namesByPage: Record<number, string[]>;
  sourceNote: string;
}

export const keepsakes = { 'banquet-2010': banquet2010 } satisfies Record<string, Keepsake>;
export type KeepsakeId = keyof typeof keepsakes;
