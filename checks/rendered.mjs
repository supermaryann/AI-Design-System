// Opens the exported playground in light and dark and checks the text that is on screen:
// its contrast, and that white `strong` text sits on the matching solid fill.
// Run `pnpm build:web` first, then `pnpm check:rendered`.
//
// It sees what the page shows at rest. Hover and pressed colors are covered by checks/tokens.mjs.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { contrast } from './contrast.mjs';

const dist = fileURLToPath(new URL('../apps/playground/dist/', import.meta.url));
await readFile(join(dist, 'index.html')).catch(() => {
  console.error('There is no web build yet. Run `pnpm build:web` first.');
  process.exit(1);
});

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.ttf': 'font/ttf' };
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const path = pathname === '/' ? '/index.html' : normalize(decodeURIComponent(pathname));
  try {
    const body = await readFile(join(dist, path));
    response.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

/** Runs in the page. Lists every visible piece of text with its colors and the fill behind it. */
function readText() {
  // The canvas turns any CSS color into numbers.
  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = (color) => {
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = color;
    canvas.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const found = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const element = walker.currentNode.parentElement;
    const text = walker.currentNode.data.trim();
    if (!text || element.closest('script, style, noscript') || !element.checkVisibility({ visibilityProperty: true })) continue;
    const style = getComputedStyle(element);
    const layers = [];
    let fill = null;
    for (let node = element; node; node = node.parentElement) {
      const color = rgba(getComputedStyle(node).backgroundColor);
      if (color[3] === 0) continue;
      layers.push(color);
      fill ??= node.getAttribute('class') ?? '';
      if (color[3] === 1) break;
    }
    // Text color is inherited, so the class may be on a parent.
    let colorClass = '';
    for (let node = element; node && !colorClass; node = node.parentElement) {
      colorClass = [...node.classList].find((name) => /^(?:fg|icon)-/.test(name)) ?? '';
    }
    found.push({
      text: text.slice(0, 40),
      color: rgba(style.color),
      layers,
      fill: fill ?? '',
      colorClass,
      size: parseFloat(style.fontSize),
      weight: Number(style.fontWeight),
      isDisabled: Boolean(element.closest('[aria-disabled="true"], :disabled')) || colorClass.endsWith('-disabled'),
    });
  }
  return found;
}

const over = (top, bottom) => top.slice(0, 3).map((value, index) => value * top[3] + bottom[index] * (1 - top[3]));

// CHROMIUM_PATH is only for machines that already have a browser. Otherwise Playwright uses its own.
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const problems = new Set();
const counts = {};
for (const theme of ['light', 'dark']) {
  const page = await browser.newPage({ colorScheme: theme, viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.waitForFunction(() => document.querySelector('#root')?.innerText.trim(), null, { timeout: 30_000 }).catch(() => {
    throw new Error(`The page stayed empty in ${theme}. ${errors.join(' ')}`);
  });
  const items = await page.evaluate(readText);
  counts[theme] = items.length;

  for (const { text, color, layers, fill, colorClass, size, weight, isDisabled } of items) {
    const report = (message) => problems.add(`${theme}: "${text}" (${colorClass || 'no color class'}) ${message}`);
    const background = layers.reduceRight((below, layer) => over(layer, below), [255, 255, 255]);
    const [, intent] = /^(?:fg|icon)-(\w+)-strong$/.exec(colorClass) ?? [];
    if (intent && !new RegExp(`(?:^|\\s)bg-${intent}-strong(?:-|\\s|$)`).test(fill)) {
      report(`is not on bg-${intent}-strong.`);
      continue;
    }
    if (isDisabled) continue;
    const isLarge = size >= 24 || (size >= 18.66 && weight >= 700);
    const minimum = isLarge || colorClass.startsWith('icon-') ? 3 : 4.5;
    const ratio = contrast(over(color, background), background);
    if (ratio < minimum) report(`has ${(Math.floor(ratio * 100) / 100).toFixed(2)}:1, needs ${minimum}:1.`);
  }
  await page.close();
}
await browser.close();
server.close();

if (problems.size > 0) {
  console.error(`${problems.size} problem${problems.size === 1 ? '' : 's'} on the rendered page:\n`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log(`All text on the playground page passes: ${counts.light} pieces in light, ${counts.dark} in dark.`);
