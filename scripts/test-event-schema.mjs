// Event structured data on event pages. Google Search Console rejects Event
// markup without startDate or location (an image is only recommended). A page whose
// event has no recorded date or venue must publish no Event schema at all
// rather than an incomplete one. Reads dist/.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const dist = path.join(process.cwd(), 'dist');
const eventsDir = path.join(dist, 'events');
assert.ok(fs.existsSync(eventsDir), 'Run npm run build before the event schema tests.');

const eventPages = [];
for (const type of fs.readdirSync(eventsDir, { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
  for (const slug of fs.readdirSync(path.join(eventsDir, type.name), { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
    const file = path.join(eventsDir, type.name, slug.name, 'index.html');
    if (fs.existsSync(file)) eventPages.push(file);
  }
}
assert.ok(eventPages.length > 0, 'No built event pages found.');

let withEvent = 0;
for (const file of eventPages) {
  const html = fs.readFileSync(file, 'utf8');
  const entries = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((match) => JSON.parse(match[1]))
    .flatMap((block) => block?.['@graph'] || (Array.isArray(block) ? block : [block]));
  const ids = new Set(entries.map((entry) => entry?.['@id']).filter(Boolean));
  const label = path.relative(dist, file);

  for (const entry of entries) {
    const mainEntity = entry?.mainEntity?.['@id'];
    if (mainEntity) assert.ok(ids.has(mainEntity), `${label}: mainEntity points to ${mainEntity}, which the page does not define.`);
  }

  for (const event of entries.filter((entry) => entry?.['@type'] === 'Event')) {
    withEvent += 1;
    assert.match(String(event.startDate || ''), /^\d{4}-\d{2}-\d{2}/, `${label}: Event schema is missing startDate.`);
    assert.equal(event.location?.['@type'], 'Place', `${label}: Event schema is missing a Place location.`);
    assert.ok(event.location.name || event.location.address, `${label}: Event location needs a name or address.`);
    // Search Console flags an Offer without validFrom (when it went on sale).
    for (const offer of [event.offers ?? []].flat()) {
      assert.match(String(offer.validFrom || ''), /^\d{4}-\d{2}-\d{2}/, `${label}: Offer "${offer.name ?? ''}" is missing validFrom.`);
    }
  }
}
assert.ok(withEvent > 0, 'At least one event page should publish Event structured data.');
