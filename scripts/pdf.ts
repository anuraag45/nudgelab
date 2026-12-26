/** `npm run pdf`: renders docs/CASE_STUDY.md to docs/CASE_STUDY.pdf. Needs Chrome or Edge. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import { chromium } from 'playwright-core';

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const style = `
  body { font: 9.2pt/1.36 'Segoe UI', sans-serif; color: #1c2250; margin: 0; }
  h1 { font-size: 16pt; line-height: 1.2; margin: 0 0 4pt; }
  h2 { font-size: 11pt; margin: 8pt 0 2pt; break-after: avoid; }
  p, ul { margin: 3pt 0; }
  ul { padding-left: 14pt; }
  table { border-collapse: collapse; width: 100%; break-inside: avoid; }
  th, td { border-bottom: 1px solid #d5dcec; padding: 1.5pt 6pt 1.5pt 0; text-align: left; vertical-align: top; }
  a { color: #3b47c4; }`;

const body = await marked.parse(readFileSync(path('../docs/CASE_STUDY.md'), 'utf8'));
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'chrome' });
const page = await browser.newPage();
await page.setContent(`<!doctype html><meta charset="utf-8"><title>NudgeLab case study</title><style>${style}</style>${body}`);
await page.pdf({ path: path('../docs/CASE_STUDY.pdf'), format: 'A4', margin: { top: '11mm', bottom: '11mm', left: '14mm', right: '14mm' } });
if (process.env.PREVIEW) {
  await page.setViewportSize({ width: 688, height: 1040 });
  await page.screenshot({ path: process.env.PREVIEW, fullPage: true });
}
await browser.close();

const pages = readFileSync(path('../docs/CASE_STUDY.pdf'), 'latin1').match(/\/Type\s*\/Page\b/g)?.length;
console.log(`docs/CASE_STUDY.pdf written, ${pages} pages`);
