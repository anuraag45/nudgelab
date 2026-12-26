/** Browser test against the built app, with an accessibility scan. Needs Chrome or Edge. Run `npm run build` first. */
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { fileURLToPath } from 'node:url';
import { chromium, type Page } from 'playwright-core';
import { createApp } from '../server/app.ts';

const server = createApp().listen(0);
const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
const shots = fileURLToPath(new URL('../docs/screenshots/', import.meta.url));
mkdirSync(shots, { recursive: true });
const axe = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'chrome' });
const problems: string[] = [];

async function open(width: number, height: number): Promise<Page> {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await page.goto(url);
  await page.getByRole('heading', { name: 'Should this person hear from us now?' }).waitFor();
  return page;
}
const verdict = (page: Page, text: string) => page.locator('.verdict h2', { hasText: text }).waitFor({ timeout: 5000 });
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const click = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' }).click();

/** WCAG rules via axe, plus no sideways scrolling. */
async function accessible(page: Page, where: string) {
  await page.evaluate(axe);
  const violations = await page.evaluate(async () =>
    (await (window as any).axe.run()).violations.map((v: any) => `${v.id}: ${v.nodes.map((n: any) => n.target.join(' ')).slice(0, 3).join(', ')}`));
  assert.deepEqual(violations, [], `accessibility, ${where}`);
  assert.equal(await overflow(page), 0, `sideways scroll, ${where}`);
}

async function everyPage(page: Page, size: string) {
  for (const [link, ready] of [['Evaluation', 'What the offline tests show'], ['How it decides', 'How it decides'], ['Simulator', 'Should this person hear from us now?']]) {
    await page.getByRole('link', { name: link, exact: true }).click();
    await page.getByRole('heading', { level: 1, name: ready }).waitFor();
    if (link === 'Simulator') await page.locator('.log li').first().waitFor({ state: 'attached' });
    for (const theme of ['day', 'night']) {
      await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
      await accessible(page, `${link}, ${theme}, ${size}`);
    }
  }
}

try {
  const page = await open(1366, 900);
  await verdict(page, 'Postpone');
  await page.screenshot({ path: `${shots}simulator.png` });

  await click(page, 'Jump to send time');
  await verdict(page, 'Send');
  await page.locator('.note').waitFor();
  await page.screenshot({ path: `${shots}send.png` });

  await click(page, 'Dismiss');
  await verdict(page, 'Suppress');
  assert.match(await page.locator('.log li.stop').innerText(), /P9/);

  await click(page, /Nisha/);
  await verdict(page, 'Postpone');
  assert.match(await page.locator('.log').innerText(), /sensitive subject/);

  await click(page, /Rohan/);
  await verdict(page, 'Suppress');
  assert.match(await page.locator('.log li.stop').innerText(), /Safety hold[\s\S]*reminder set for today is held/);
  await page.screenshot({ path: `${shots}safety-hold.png` });

  // Third dismissal in a row moves the question inside the app.
  await click(page, /Priya/);
  await verdict(page, 'Suppress');
  for (let i = 0; i < 4; i++) await click(page, 'Next day');
  await verdict(page, 'Postpone');
  await click(page, 'Jump to send time');
  await verdict(page, 'Send');
  await click(page, 'Dismiss');
  await page.getByText('Shown inside the app, not pushed').waitFor();
  await verdict(page, 'Suppress');
  for (let i = 0; i < 4; i++) await click(page, 'Next day');
  await page.locator('.log li.stop', { hasText: 'Backoff' }).waitFor();

  // What the person sees, and the controls on it.
  await click(page, /Sana/);
  await verdict(page, 'Postpone');
  const card = page.locator('.inapp').first();
  await card.getByText('Why am I seeing this?').click();
  await card.getByText('You let us use chat topics').waitFor();
  await page.screenshot({ path: `${shots}in-app.png` });
  await click(page, 'Stop using my chats');
  await page.locator('.log', { hasText: 'Chat topic use is off' }).waitFor();
  assert.doesNotMatch(await card.innerText(), /mentioned work/);
  await click(page, 'Stop suggestions');
  await verdict(page, 'Suppress');
  await page.getByText('Suggestions are off. Reminders you set still arrive.').waitFor();
  await click(page, 'Turn suggestions back on');
  await verdict(page, 'Postpone');

  await page.getByRole('switch', { name: 'Push notifications' }).uncheck();
  await verdict(page, 'Suppress');
  await page.getByRole('switch', { name: 'Push notifications' }).check();
  await verdict(page, 'Postpone');
  await page.getByRole('switch', { name: 'Personalisation' }).uncheck();
  await assert.doesNotReject(async () => assert.equal(await page.getByRole('switch', { name: /chat topics/ }).isDisabled(), true));
  await click(page, 'Reset this person');
  await verdict(page, 'Postpone');

  // Keyboard: the time control moves with arrow keys.
  const clock = page.locator('.clock b');
  const before = await clock.innerText();
  await page.getByRole('slider', { name: 'Time of day' }).focus();
  await page.keyboard.press('ArrowRight');
  assert.notEqual(await clock.innerText(), before);
  await page.getByText('Read what each one would send').click();
  await page.screenshot({ path: `${shots}simulator-full.png`, fullPage: true });
  const theme = page.getByRole('button', { name: /^Theme/ });
  await theme.click();
  await theme.click();
  await page.locator('html[data-theme="night"]').waitFor();
  await page.screenshot({ path: `${shots}night.png` });
  await theme.click();

  await page.getByRole('link', { name: 'Evaluation' }).click();
  await page.getByRole('heading', { name: 'What the offline tests show' }).waitFor();
  await page.screenshot({ path: `${shots}evaluation.png` });
  await click(page, /Engagement-driven, p03/);
  await page.locator('.detail h3', { hasText: 'p03' }).waitFor();
  await page.screenshot({ path: `${shots}evaluation-full.png`, fullPage: true });

  await page.getByRole('link', { name: 'How it decides' }).click();
  await page.locator('.policy li').first().waitFor();
  assert.equal(await page.locator('.policy li').count(), 17);
  assert.equal(await page.locator('.ask input:checked').count(), 0, 'nothing is ticked in advance');
  await page.screenshot({ path: `${shots}consent.png` });
  await everyPage(page, 'desktop');

  const phone = await open(320, 640);
  await verdict(phone, 'Postpone');
  // On a phone the outcome of a change stays on screen, and leads to the reasons.
  const peek = phone.locator('.peek');
  await phone.getByRole('switch', { name: 'Push notifications' }).uncheck();
  await peek.getByText('Suppress').waitFor();
  assert.equal(await peek.isVisible(), true);
  await peek.click();
  assert.equal(await phone.locator('.verdict h2').evaluate((e) => { const r = e.getBoundingClientRect(); return r.top > -1 && r.bottom <= innerHeight; }), true);
  await click(phone, 'Reset this person');
  await verdict(phone, 'Postpone');
  await everyPage(phone, 'phone 320px');
  await phone.evaluate(() => { document.documentElement.dataset.theme = 'day'; });
  await phone.screenshot({ path: `${shots}mobile.png`, fullPage: true });

  assert.deepEqual(problems, []);
  console.log('e2e passed; screenshots in docs/screenshots');
} finally {
  await browser.close();
  server.close();
}
