// Opens the exported playground and every Storybook story in light and dark, and checks the text on screen:
// its contrast, and that white `strong` text sits on the matching solid fill.
// Run `pnpm build:web` and `pnpm build:storybook` first, then `pnpm check:rendered`.
//
// It sees what the page shows at rest. Hover and pressed colors are covered by checks/tokens.mjs.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { contrast } from './contrast.mjs';

const folder = (path) => fileURLToPath(new URL(path, import.meta.url));
const playground = folder('../apps/playground/dist/');
const storybook = folder('../apps/storybook/storybook-static/');
for (const [path, command] of [[join(playground, 'index.html'), 'build:web'], [join(storybook, 'index.json'), 'build:storybook']]) {
  await readFile(path).catch(() => {
    console.error(`A build is missing. Run \`pnpm ${command}\` first.`);
    process.exit(1);
  });
}

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.ttf': 'font/ttf' };
const serve = async (dist) => {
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
  return { server, url: `http://127.0.0.1:${server.address().port}` };
};
const sites = { playground: await serve(playground), storybook: await serve(storybook) };

// Storybook's own examples don't use the tokens.
const { entries } = JSON.parse(await readFile(join(storybook, 'index.json'), 'utf8'));
const stories = Object.values(entries).filter(({ type, title }) => type === 'story' && !title.startsWith('Example/'));
if (stories.length === 0) throw new Error('Storybook has no stories to check.');
const pages = [
  { name: 'playground', path: () => `${sites.playground.url}/`, root: '#root' },
  ...stories.map(({ id, title, name }) => ({
    name: `${title}, ${name}`,
    path: (theme) => `${sites.storybook.url}/iframe.html?id=${id}&viewMode=story&globals=theme:${theme}`,
    root: '#storybook-root',
  })),
];

/** Runs in the page. Lists every visible piece of text, icon and spinner with its colors and the fill behind it. */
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
  // Icons and spinners: the color of the first solid line in each drawing.
  for (const drawing of document.querySelectorAll('svg')) {
    if (!drawing.checkVisibility({ visibilityProperty: true })) continue;
    const line = [...drawing.querySelectorAll('path, circle, line, polygon')].find((shape) => {
      const { stroke, opacity } = getComputedStyle(shape);
      return stroke !== 'none' && opacity === '1';
    });
    if (!line) continue;
    const layers = [];
    for (let node = drawing; node; node = node.parentElement) {
      const color = rgba(getComputedStyle(node).backgroundColor);
      if (color[3] > 0) layers.push(color);
      if (color[3] === 1) break;
    }
    found.push({
      text: 'a drawing',
      color: rgba(getComputedStyle(line).stroke),
      layers,
      fill: '',
      colorClass: 'icon-',
      size: 0,
      weight: 0,
      isDisabled: Boolean(drawing.closest('[aria-disabled="true"], :disabled')),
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
  counts[theme] = 0;
  for (const { name, path, root } of pages) {
    const page = await browser.newPage({ colorScheme: theme, viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(path(theme));
    // Some stories show only icons, so any drawn element counts.
    await page.waitForFunction((selector) => document.querySelector(selector)?.querySelector('div'), root, { timeout: 30_000 }).catch(() => {
      throw new Error(`${name} stayed empty in ${theme}. ${errors.join(' ')}`);
    });
    if (name === 'playground') await page.waitForFunction((selector) => document.querySelector(selector).innerText.trim(), root);
    const items = await page.evaluate(readText);
    counts[theme] += items.length;

    for (const { text, color, layers, fill, colorClass, size, weight, isDisabled } of items) {
      const report = (message) => problems.add(`${name}, ${theme}: "${text}" (${colorClass || 'no color class'}) ${message}`);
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
}
await browser.close();
for (const { server } of Object.values(sites)) server.close();

if (problems.size > 0) {
  console.error(`${problems.size} problem${problems.size === 1 ? '' : 's'} on the rendered pages:\n`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log(`The playground page and ${stories.length} stories pass: ${counts.light} pieces of text and icons in light, ${counts.dark} in dark.`);
