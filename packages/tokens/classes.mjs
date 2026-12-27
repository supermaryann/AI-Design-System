// Turns a token name into the class names that may use it.
//
// Class = property prefix + the token name without its category.
// `default` is dropped for colors: color.bg.neutral.default.hover is `bg-neutral-hover`.
// Each token only gets the properties its description allows, so row padding
// can't be used as a page margin by accident.

const padding = {
  p: ['padding'],
  px: ['padding-inline'],
  py: ['padding-block'],
  pt: ['padding-top'],
  pr: ['padding-right'],
  pb: ['padding-bottom'],
  pl: ['padding-left'],
};
const pick = (...keys) => Object.fromEntries(keys.map((key) => [key, padding[key]]));
const gap = { gap: ['gap'], 'gap-x': ['column-gap'], 'gap-y': ['row-gap'] };
const box = { size: ['width', 'height'] };
const height = { h: ['height'], 'min-h': ['min-height'] };
const outlineWidth = { outline: ['outline-width'] };
const borderWidth = {
  border: ['border-width'],
  'border-t': ['border-top-width'],
  'border-r': ['border-right-width'],
  'border-b': ['border-bottom-width'],
  'border-l': ['border-left-width'],
};

// First match wins. `strip` is how many leading parts of the name the class leaves out.
const rules = [
  ['color.bg', 2, { bg: ['background-color'] }],
  ['color.fg', 2, { fg: ['color'] }],
  ['color.icon', 2, { icon: ['color'] }],
  ['color.border.action.default.focus', 2, { border: ['border-color'], outline: ['outline-color'] }],
  ['color.border', 2, { border: ['border-color'] }],
  ['type', 1, { type: [] }],
  ['space.inset', 1, padding],
  ['space.gap', 2, gap],
  ['space.page.gutter', 1, pick('px', 'pl', 'pr')],
  ['space.page.section', 1, { ...pick('py', 'pt', 'pb'), gap: gap.gap }],
  ['space.row', 1, pick('py')],
  ['size.control', 1, { ...height, ...box }],
  ['size.target', 1, { 'min-h': ['min-height'], 'min-w': ['min-width'], ...box }],
  ['size.icon', 1, box],
  ['size.track', 1, { h: ['height'], 'min-w': ['min-width'] }],
  ['size.page', 1, { 'max-w': ['max-width'] }],
  ['size.text', 1, { 'max-w': ['max-width'] }],
  ['radius', 1, { rounded: ['border-radius'] }],
  ['stroke.gap', 0, { 'outline-offset': ['outline-offset'] }],
  ['stroke.strong', 0, { ...borderWidth, ...outlineWidth }],
  ['stroke', 0, borderWidth],
  ['opacity', 1, { opacity: ['opacity'] }],
  ['shadow', 1, { shadow: ['box-shadow'] }],
];

/** @returns {{ className: string, properties: string[] }[]} */
export function classesFor(name) {
  const rule = rules.find(([prefix]) => name === prefix || name.startsWith(`${prefix}.`));
  if (!rule) throw new Error(`No class rule for "${name}". Add one to packages/tokens/classes.mjs.`);
  const [, strip, prefixes] = rule;
  return Object.entries(prefixes).map(([prefix, properties]) => ({
    className: [prefix, shorten(name, strip)].join('-'),
    properties,
  }));
}

export function shorten(name, strip) {
  let parts = name.split('.').slice(strip);
  if (name.startsWith('color.')) parts = parts.filter((part) => part !== 'default');
  return parts.join('-');
}
