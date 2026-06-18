// html-ppt :: render-playwright.mjs — headless screenshots via Playwright (Linux/CI friendly)
// Usage: node scripts/render-playwright.mjs <html-file> [N|all] [out-dir]
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import { readFileSync } from 'node:fs';
import { mkdirSync } from 'node:fs';
import { resolve, dirname, basename } from 'node:path';
import { pathToFileURL } from 'node:url';

const file = process.argv[2];
if (!file) { console.error('usage: render-playwright.mjs <html> [N|all] [out-dir]'); process.exit(1); }
const abs = resolve(file);
const stem = basename(file).replace(/\.[^.]+$/, '');
let count = process.argv[3] || 'all';
if (count === 'all') {
  const html = readFileSync(abs, 'utf8');
  count = (html.match(/class="slide(\s|")/g) || []).length || 1;
} else { count = parseInt(count, 10); }
const out = process.argv[4] || `${dirname(abs)}/${stem}-png`;
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ args: ['--no-sandbox'] });
const scale = parseFloat(process.env.SCALE || '1');
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale });
const url = pathToFileURL(abs).href;
for (let i = 1; i <= count; i++) {
  await page.goto(`${url}#/${i}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  const target = `${out}/${stem}_${String(i).padStart(2, '0')}.png`;
  await page.screenshot({ path: target });
  console.log('  ✔', target);
}
await browser.close();
console.log(`done: ${count} slide(s)`);
