// Checks the tokens themselves: names, descriptions, and contrast in light and dark.
// Run it with `pnpm check:tokens` from the repo root.

import { reference } from '../packages/tokens/generated/reference.ts';
import { tokens } from '../packages/tokens/generated/tokens.ts';
import { contrast, fromHex } from './contrast.mjs';

const problems = [];
const names = Object.keys(tokens);

// ---------------------------------------------------------------- names and descriptions

const colorName =
  /^color\.(bg|fg|border|icon)\.(neutral|action|info|success|warning|danger)\.(subtle|default|strong)\.(default|hover|pressed|disabled|focus)$/;
for (const name of names) {
  if (name.startsWith('color.') && !colorName.test(name)) {
    problems.push(`${name}: not color.{bg|fg|border|icon}.{intent}.{emphasis}.{state} from the closed lists.`);
  }
  const { use, avoid } = reference[name];
  if (!use) problems.push(`${name}: has no $description.`);
  else if (!avoid && !name.startsWith('breakpoint.')) problems.push(`${name}: $description must read "For: ... Not for: ...".`);
}

// ---------------------------------------------------------------- contrast

// The approved pairs from docs/tokens-proposal.md. A foreground without a rule here fails the check.
const page = ['bg.neutral.default.*', 'bg.neutral.subtle.default'];
const selected = ['bg.action.subtle.*'];
const statuses = ['info', 'success', 'warning', 'danger'];
const everySurface = [...page, ...selected, ...statuses.map((intent) => `bg.${intent}.subtle.default`)];
const resting = ['bg.neutral.default.default', 'bg.neutral.subtle.default'];

// First match wins: [foreground, minimum, backgrounds].
const rules = [
  // WCAG exempts disabled controls. Dividers and card edges are an approved exception (CLAUDE.md).
  ['*.*.*.disabled', null],
  ['border.neutral.subtle.default', null],
  ...['action', 'danger'].flatMap((intent) => [
    [`fg.${intent}.strong.*`, 4.5, [`bg.${intent}.strong.*`]],
    [`icon.${intent}.strong.*`, 3, [`bg.${intent}.strong.*`]],
  ]),
  ...statuses.flatMap((intent) => [
    [`fg.${intent}.*.*`, 4.5, [...page, ...selected, `bg.${intent}.subtle.default`]],
    [`icon.${intent}.*.*`, 3, [...page, ...selected, `bg.${intent}.subtle.default`]],
  ]),
  ['fg.*.*.*', 4.5, everySurface],
  ['icon.action.*.*', 3, [...page, ...selected]],
  ['icon.*.*.*', 3, everySurface],
  ['border.*.*.focus', 3, everySurface],
  ['border.neutral.default.default', 3, [...resting, 'bg.action.subtle.default']],
  ['border.*.*.*', 3, resting],
  ['bg.action.strong.default', 3, resting],
];

// Approved exception (CLAUDE.md): in dark, the main button's fill may be below 3:1 against the page.
// Its label still needs 4.5:1, and in light the fill still needs 3:1.
const exempt = (name, theme) => theme === 'dark' && name === 'color.bg.action.strong.default';

const matches = (pattern, name) => {
  const parts = name.split('.').slice(1);
  return pattern.split('.').every((part, index) => part === '*' || part === parts[index]);
};
// Disabled fills only hold disabled content.
const backgrounds = names.filter((name) => name.startsWith('color.bg.') && !name.endsWith('.disabled'));

let pairs = 0;
const tightest = { light: { ratio: Infinity }, dark: { ratio: Infinity } };
for (const name of names.filter((item) => item.startsWith('color.'))) {
  const rule = rules.find(([pattern]) => matches(pattern, name));
  if (!rule) {
    if (!name.startsWith('color.bg.')) problems.push(`${name}: no contrast rule. Add one to checks/tokens.mjs.`);
    continue;
  }
  const [, minimum, allowed = []] = rule;
  if (minimum === null) continue;
  const surfaces = backgrounds.filter((background) => allowed.some((pattern) => matches(pattern, background)));
  if (surfaces.length === 0) problems.push(`${name}: none of its backgrounds exist.`);
  for (const surface of surfaces) {
    pairs += 1;
    for (const theme of ['light', 'dark']) {
      if (exempt(name, theme)) continue;
      const ratio = contrast(fromHex(tokens[name][theme]), fromHex(tokens[surface][theme]));
      const pair = `${name} on ${surface}`;
      // Rounds down, so 4.499 never reads as 4.5.
      const shown = (Math.floor(ratio * 100) / 100).toFixed(2);
      if (ratio < minimum) problems.push(`${pair} in ${theme}: ${shown}:1, needs ${minimum}:1.`);
      if (minimum === 4.5 && ratio < tightest[theme].ratio) tightest[theme] = { ratio, text: `${shown}:1, ${pair}` };
    }
  }
}

if (problems.length > 0) {
  console.error(`${problems.length} problem${problems.length === 1 ? '' : 's'} in the tokens:\n`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log(`${names.length} tokens have a valid name and a description.`);
console.log(`${pairs} color pairs pass in light and dark, apart from the approved exceptions. Tightest text pairs:`);
for (const theme of ['light', 'dark']) console.log(`  ${theme}: ${tightest[theme].text}`);
