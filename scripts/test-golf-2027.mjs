// The 2027 Umpire's Cup V save-the-date page and its golf register page.
// Facts come from src/data/golf.ts and the golf-2027 record in src/data/events.ts.
// Until the Zeffy golf form exists (zeffyForms.golf2027), the register page shows
// prices and an "opens soon" placeholder, never a form. Reads dist/.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { golf2027 } from '../src/data/golf.ts';
import { formatUsd } from '../src/data/registrations.ts';

const dist = path.join(process.cwd(), 'dist');
const read = (relative) => {
  const file = path.join(dist, relative);
  assert.ok(fs.existsSync(file), `Missing ${relative}; run npm run build first.`);
  return fs.readFileSync(file, 'utf8');
};
const eventPath = '/events/golf/2027-umpires-cup-v/';
const event = read('events/golf/2027-umpires-cup-v/index.html');
const register = read('events/golf/2027-umpires-cup-v/register/index.html');
const zeffySource = fs.readFileSync(path.join(process.cwd(), 'src/config/zeffy.ts'), 'utf8');
const formExists = /\bgolf2027\s*:/.test(zeffySource);

// Save-the-date page: indexable, in the sitemap, complete Event schema.
assert.ok(!/<meta name="robots" content="[^"]*noindex/.test(event), 'The save-the-date page must be indexable.');
assert.ok(read('sitemap-0.xml').includes(`https://jrhof.org${eventPath}<`), 'The save-the-date page must be in the sitemap.');
const entries = [...event.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map((match) => JSON.parse(match[1]))
  .flatMap((block) => block?.['@graph'] || (Array.isArray(block) ? block : [block]));
const schema = entries.find((entry) => entry?.['@type'] === 'Event');
assert.ok(schema, 'The save-the-date page needs Event structured data.');
assert.equal(schema.startDate, '2027-06-26T08:00:00-06:00');
assert.equal(schema.eventStatus, 'https://schema.org/EventScheduled');
assert.equal(schema.location?.['@type'], 'Place');
assert.equal(schema.location.name, 'Applewood Golf Club');
assert.equal(schema.location.address?.postalCode, '80401');
assert.ok(Array.isArray(schema.image) && schema.image.length > 0, 'Event schema needs an image.');
assert.ok(event.includes('Saturday, June 26, 2027 · 8 a.m.'), 'The save-the-date page must show the date and time.');
assert.ok(event.includes(`Entry is ${formatUsd(golf2027.entries[0].priceCents)} per golfer.`), 'The save-the-date note must match the single-golfer price.');
assert.ok(event.includes(`href="${golf2027.registerPath}"`), 'The save-the-date page must link to the golf register page.');

// Register page: noindex, out of the sitemap, every price shown.
assert.match(register, /<meta name="robots" content="[^"]*noindex/, 'The golf register page must be noindex.');
assert.ok(!read('sitemap-0.xml').includes('2027-umpires-cup-v/register/'), 'The golf register page must stay out of the sitemap.');
for (const option of [...golf2027.entries, ...golf2027.sponsorships]) {
  assert.ok(register.includes(option.name), `Register page is missing ${option.name}.`);
  assert.ok(register.includes(formatUsd(option.priceCents)), `Register page is missing ${formatUsd(option.priceCents)}.`);
}
for (const item of golf2027.included) assert.ok(register.includes(item), `Register page is missing "${item}".`);

if (!formExists) {
  assert.ok(register.includes('data-golf-registration-placeholder'), 'Without a Zeffy golf form the register page shows the placeholder.');
  assert.ok(!register.includes('data-zeffy-wrapper'), 'No Zeffy form may appear before zeffyForms.golf2027 exists.');
  assert.ok(!/golf_register_click/.test(event), 'No Register button before the golf form exists.');
}

// Draft-flyer details that stay off the site until the board confirms them.
for (const html of [event, register]) {
  assert.ok(!/lorem ipsum|venmo/i.test(html), 'Placeholder text or payment handles must not appear.');
}

// The path-scoped CSP grants Zeffy the payment permission on the golf register page only.
const headers = fs.readFileSync(path.join(process.cwd(), 'public/_headers'), 'utf8');
const block = headers.split(/\n(?=\S)/).find((entry) => entry.startsWith(`${golf2027.registerPath}\n`)) ?? '';
assert.match(block, /Permissions-Policy: [^\n]*payment=\(self "https:\/\/www\.zeffy\.com"\)/, 'The golf register page must grant Zeffy the payment permission.');

console.log(`Golf 2027 tests passed: save-the-date Event schema, register page prices, ${formExists ? 'Zeffy form' : 'placeholder until the Zeffy form exists'}, CSP.`);
