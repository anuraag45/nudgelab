/** Browser smoke test against the built app. Needs Chrome or Edge installed. Run `npm run build` first. */
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { fileURLToPath } from 'node:url';
import { chromium, type Page } from 'playwright-core';
import { createApp } from '../server/app.ts';

const server = createApp().listen(0);
const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
const shots = fileURLToPath(new URL('../docs/screenshots/', import.meta.url));
mkdirSync(shots, { recursive: true });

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

try {
  const page = await open(1366, 900);
  await verdict(page, 'Postpone');
  await page.screenshot({ path: `${shots}simulator.png` });

  await page.getByRole('button', { name: 'Jump to send time' }).click();
  await verdict(page, 'Send');
  await page.locator('.note').waitFor();
  await page.screenshot({ path: `${shots}send.png` });

  await page.getByRole('button', { name: 'Dismiss', exact: true }).click();
  await verdict(page, 'Suppress');
  assert.match(await page.locator('.log li.stop').innerText(), /P9/);

  await page.getByRole('button', { name: /Nisha/ }).click();
  await verdict(page, 'Postpone');
  assert.match(await page.locator('.log').innerText(), /sensitive subject/);

  await page.getByRole('button', { name: /Rohan/ }).click();
  await verdict(page, 'Suppress');
  assert.match(await page.locator('.log li.stop').innerText(), /Safety hold/);
  await page.screenshot({ path: `${shots}safety-hold.png` });

  // Third dismissal in a row moves the question inside the app.
  await page.getByRole('button', { name: /Priya/ }).click();
  await verdict(page, 'Suppress');
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Next day' }).click();
  await verdict(page, 'Postpone');
  await page.getByRole('button', { name: 'Jump to send time' }).click();
  await verdict(page, 'Send');
  await page.getByRole('button', { name: 'Dismiss', exact: true }).click();
  await page.getByText('Shown inside the app, not pushed').waitFor();
  // Spacing blocks first. Once three days have passed, backoff is what holds.
  await verdict(page, 'Suppress');
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Next day' }).click();
  await page.locator('.log li.stop', { hasText: 'Backoff' }).waitFor();
  await page.screenshot({ path: `${shots}backoff.png` });

  await page.getByRole('button', { name: /Sana/ }).click();
  await verdict(page, 'Postpone');
  await page.getByRole('switch', { name: 'Push notifications' }).uncheck();
  await verdict(page, 'Suppress');
  await page.getByRole('switch', { name: 'Push notifications' }).check();
  await verdict(page, 'Postpone');

  // Keyboard: the time control moves with arrow keys.
  const clock = page.locator('.clock b');
  const before = await clock.innerText();
  await page.getByRole('slider', { name: 'Time of day' }).focus();
  await page.keyboard.press('ArrowRight');
  assert.notEqual(await clock.innerText(), before);
  await page.locator('.run li.on').first().waitFor();
  await page.screenshot({ path: `${shots}simulator-full.png`, fullPage: true });
  const theme = page.getByRole('button', { name: /^Theme/ });
  await theme.click();
  await theme.click();
  await page.locator('html[data-theme="night"]').waitFor();
  await page.screenshot({ path: `${shots}night.png` });
  await theme.click();

  await page.getByRole('link', { name: 'Evaluation' }).click();
  await page.getByRole('heading', { name: /synthetic moments/ }).waitFor();
  await page.screenshot({ path: `${shots}evaluation.png` });
  await page.getByRole('button', { name: /Engagement-based, p03/ }).click();
  await page.locator('.detail h3', { hasText: 'p03' }).waitFor();
  await page.screenshot({ path: `${shots}evaluation-full.png`, fullPage: true });

  await page.getByRole('link', { name: 'How it decides' }).click();
  await page.locator('.policy li').first().waitFor();
  assert.equal(await page.locator('.policy li').count(), 17);
  assert.equal(await overflow(page), 0);

  const phone = await open(360, 740);
  await verdict(phone, 'Postpone');
  assert.equal(await overflow(phone), 0, 'simulator scrolls sideways at 360px');
  await phone.screenshot({ path: `${shots}mobile.png`, fullPage: true });
  await phone.getByRole('link', { name: 'Evaluation' }).click();
  await phone.getByRole('heading', { name: /synthetic moments/ }).waitFor();
  assert.equal(await overflow(phone), 0, 'evaluation scrolls sideways at 360px');

  assert.deepEqual(problems, []);
  console.log('e2e passed; screenshots in docs/screenshots');
} finally {
  await browser.close();
  server.close();
}
