// 2027 Umpire's Cup V entry fees, sponsorships and inclusions shown on the golf
// register page. Source: the board's 2027 golf registration form (Greg Holstine,
// November 28, 2026). When the Zeffy golf form is built, its ticket names and
// prices must match these; change this file first (docs/operations/ZEFFY.md).

export interface GolfOption {
  id: string;
  name: string;
  priceCents: number;
  /** What the option includes, worded as on the board's form. */
  detail?: string;
}

export interface GolfRegistrationConfig {
  /** Matches the EventRecord id in src/data/events.ts. */
  eventRecordId: string;
  registerPath: string;
  entries: GolfOption[];
  sponsorships: GolfOption[];
  included: string[];
  awards: string[];
  hosts: string;
}

export const golf2027: GolfRegistrationConfig = {
  eventRecordId: 'golf-2027',
  registerPath: '/events/golf/2027-umpires-cup-v/register/',
  entries: [
    { id: 'single', name: 'Single golfer', priceCents: 13000 },
    { id: 'twosome', name: 'Twosome', priceCents: 26000 },
    { id: 'team', name: 'Team', priceCents: 52000 },
  ],
  sponsorships: [
    { id: 'hole-sponsor', name: 'Hole sponsor', priceCents: 50000, detail: 'Includes 4 golfers' },
    { id: 'event-sponsor', name: 'Event sponsor', priceCents: 200000, detail: 'Includes 4 golfers and a tee box sign' },
  ],
  included: ['Goodie bag', 'Breakfast burrito', 'Coffee and juice', 'Range balls', 'Sit-down luncheon', 'Raffle items', 'Silent auction items'],
  awards: ['Top scores in the all-men’s format', 'Top scores in the mixed couples’ format', 'Men’s and ladies’ long drive', 'Closest to the pin'],
  hosts: 'Joe and Barb Rossi',
};
