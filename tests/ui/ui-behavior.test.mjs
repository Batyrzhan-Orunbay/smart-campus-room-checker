// UI behaviour test: drives the real built app in a headless Chromium (Playwright).
// Run: npm run test:ui   (builds the app with tests/ui/build-ui.mjs first; needs the playwright package + Chromium)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(import.meta.url)('playwright');
let browser, page;
const SHOTS = process.env.UI_SHOTS; // optional folder for screenshots

before(async () => {
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 1000, height: 1100 } });
});
after(async () => { await browser?.close(); });

async function fresh() {
  await page.goto(pathToFileURL(path.join(here, '.build/index.html')).href);
  await page.fill('#current-time', '540'); // fixed clock
}
const options = () => page.$$eval('#room-select option', (os) => os.map((o) => o.textContent.split(' — ')[0]));
const shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: true }); };

test('UI1 F1+F2: filters change the visible room list (30 attendees -> A-101, E-401; + computers -> E-401)', async () => {
  await fresh();
  assert.equal((await options()).length, 5);
  await page.fill('#attendees', '30');
  assert.deepEqual(await options(), ['Room A-101', 'Room E-401']);
  await page.getByLabel('Computers').check();
  assert.deepEqual(await options(), ['Room E-401']);
  await shot('ui1_filter_match');
});

test('UI2 F4: no matching rooms shows the empty state and disables the check button', async () => {
  await fresh();
  await page.fill('#attendees', '81');
  const empty = await page.textContent('[data-testid="empty-state"]');
  assert.match(empty, /No rooms match your requirements/);
  assert.equal(await page.isDisabled('text=Check Availability'), true);
  assert.equal(await page.$('#room-select'), null);
  await shot('ui2_empty_state');
});

test('UI3 availability check + F5 room switch refreshes the banner for the new room', async () => {
  await fresh();
  await page.fill('#start-time', '600');
  await page.fill('#end-time', '660');
  await page.click('text=Check Availability');
  assert.equal(await page.textContent('[data-testid="result"] p.font-semibold'), 'Available');
  await shot('ui3a_available_a101');
  await page.selectOption('#room-select', 'b220');
  assert.equal(await page.textContent('[data-testid="result"] p.font-semibold'), 'Unavailable');
  assert.match(await page.textContent('[data-testid="result"]'), /Room B-220 is already booked/);
  assert.match(await page.textContent('[data-testid="room-details"] h3'), /Room B-220/);
  await shot('ui3b_switched_b220_unavailable');
});

test('UI4 F3: blocked room C-310 is listed as (Blocked) and is reported Unavailable', async () => {
  await fresh();
  await page.selectOption('#room-select', 'c310');
  await page.fill('#start-time', '660');
  await page.fill('#end-time', '720');
  await page.click('text=Check Availability');
  assert.match(await page.textContent('[data-testid="result"]'), /Room C-310 is currently blocked/);
  await shot('ui4_blocked');
});

test('UI5 AC6: at 375 px width the form has no horizontal overflow and the result is visible', async () => {
  await page.setViewportSize({ width: 375, height: 1000 });
  await fresh();
  await page.fill('#attendees', '20');
  await page.getByLabel('Whiteboard').check();
  await page.fill('#start-time', '720');
  await page.fill('#end-time', '841');
  await page.click('text=Check Availability');
  assert.match(await page.textContent('[data-testid="result"]'), /cannot be longer than 120 minutes/);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 0, `horizontal overflow ${overflow}px`);
  await shot('ui5_mobile_121min');
  await page.setViewportSize({ width: 1000, height: 1100 });
});
