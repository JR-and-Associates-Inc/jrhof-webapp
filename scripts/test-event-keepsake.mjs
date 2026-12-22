// The 2010 dinner keepsake page: every scan resolves to the media origin through
// its manifest, both books and the name finder render, and the page invites
// corrections. Reads dist/.
import assert from 'node:assert/strict';
import fs from 'node:fs';

const manifest = JSON.parse(fs.readFileSync('manifests/r2/banquet-2010.json', 'utf8'));
const html = fs.readFileSync('dist/events/induction-banquet/2010-hall-of-fame-dinner/index.html', 'utf8');
const keys = new Set(manifest.images.map((image) => `https://media.jrhof.org/${image.variants.web.key}`));

const bookImages = [...html.matchAll(/<div class="book-page[^>]*>\s*<img src="([^"]+)" alt="([^"]*)"/g)];
assert.equal(bookImages.length, 21, 'Expected 6 program pages and 15 scrapbook pages.');
assert.equal(new Set(bookImages.map(([, src]) => src)).size, 21, 'A scan is used for two pages.');
for (const [, src, alt] of bookImages) {
  assert.ok(keys.has(src), `${src} is not in the 2010 manifest.`);
  assert.ok(alt.length > 20, `${src} needs descriptive alt text.`);
}
assert.ok(html.includes(`https://media.jrhof.org/${manifest.hero.key}`), 'The lead photo must be the manifest hero.');

const scrapbookPages = 15;
const guestPages = [...html.matchAll(/href="#scrapbook" data-page="(\d+)"/g)].map((match) => Number(match[1]));
assert.ok(guestPages.length >= 40, 'The name finder is missing names.');
assert.ok(guestPages.every((page) => page >= 1 && page <= scrapbookPages), 'A name points outside the scrapbook.');

for (const slug of ['fritz_johnstone', 'richard_mauro', 'robert_schnabel']) {
  assert.ok(html.includes(`href="/inductees/${slug}/"`), `Missing profile link for ${slug}.`);
}
assert.match(html, /href="mailto:contact@jrhof\.org\?subject=[^"]+" data-ga-event="contact_click"/, 'The corrections button must email the Hall of Fame.');
assert.ok(!/prototype/i.test(html), 'Prototype wording must not ship.');
console.log('Event keepsake tests passed.');
