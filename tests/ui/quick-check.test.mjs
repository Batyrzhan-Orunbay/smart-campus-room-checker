// A6 UI test: runs the common suite C1-C9 through the real Quick check section in headless Chromium.
// Run: npm run test:ui   (UI_SHOTS=folder saves one screenshot per case)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(import.meta.url)('playwright');
const SHOTS = process.env.UI_SHOTS;
let browser, page;

before(async () => {
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 900, height: 900 } });
  await page.goto(pathToFileURL(path.join(here, '.build/index.html')).href);
});
after(async () => { await browser?.close(); });

const bookings = () => page.$$eval('[data-testid="quick-bookings"] tbody tr', (rs) => rs.map((r) => r.textContent));
async function check(start, duration, blocked, shot) {
  await page.fill('#quick-start', start);
  await page.fill('#quick-duration', duration);
  if ((await page.isChecked('#quick-blocked')) !== blocked) await page.click('#quick-blocked');
  await page.click('#quick-check');
  const heading = await page.textContent('[data-testid="quick-heading"]');
  const message = await page.textContent('[data-testid="quick-message"]');
  if (SHOTS && shot) await page.locator('section[aria-labelledby="quick-title"]').screenshot({ path: path.join(SHOTS, shot + '.png') });
  return `${heading}: ${message}`;
}

let initial;
test('C1-C9 in the browser match the common test table', async () => {
  initial = await bookings();
  assert.equal(await check('11:30', '60', false, 'C1'), 'Available: Room A-101 is available.');
  assert.equal(await check('13:30', '60', false, 'C2'), 'Not available (overlap): Overlaps Faculty Meeting (13:00-14:00).');
  assert.equal(await check('11:30', '60', true, 'C3'), 'Not available (blocked): Room A-101 is blocked.');
  assert.equal(await check('11:30', '0', false, 'C4'), 'Not available (invalid_duration): The duration must be between 1 and 120 minutes.');
  assert.equal(await check('11:30', '121', false, 'C5'), 'Not available (invalid_duration): Bookings can be at most 120 minutes. You asked for 121 minutes.');
  assert.equal(await check('08:30', '60', false, 'C6'), 'Not available (past_start): The start time must be after NOW = 09:00.');
  assert.equal(await check('10:00', '60', false, 'C7'), 'Available: Room A-101 is available.');
  assert.equal(await check('', '', false, 'C8'), 'Not available (invalid_input): Enter a start time as HH:MM (24-hour), e.g. 11:30.');
  assert.equal(await check('13:30', '60', false, 'C9_repeat'), 'Not available (overlap): Overlaps Faculty Meeting (13:00-14:00).');
  assert.deepEqual(await bookings(), initial); // C9: bookings unchanged after all checks
});

test('DAST: script payload is rejected as invalid input and is never executed or rendered as HTML', async () => {
  let dialog = false;
  page.on('dialog', async (d) => { dialog = true; await d.dismiss(); });
  const r = await check('<img src=x onerror=alert(1)>', '<script>alert(1)</script>', false, 'DAST_xss');
  assert.equal(r, 'Not available (invalid_input): Enter a start time as HH:MM (24-hour), e.g. 11:30.');
  assert.equal(await page.locator('section img').count(), 0);
  assert.equal(dialog, false);
});
