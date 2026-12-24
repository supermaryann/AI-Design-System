//
// Runs inside Figma (Plugin API) and compares the library file with the token files.
// As it is, it only lists the differences and changes nothing. To sync, set WRITE to true
// in the copy you paste: it then makes the file match, and is safe to run again. It never
// deletes; what exists only in Figma is listed under `onlyInFigma`.
const WRITE = false;

const DATA = __DATA__;

const CHECKSUM = __CHECKSUM__;

let checksum = 0;
for (const character of JSON.stringify(DATA)) checksum = (checksum * 31 + character.codePointAt(0)) >>> 0;
if (checksum !== CHECKSUM) throw new Error(`The data was changed on the way here (${checksum}). Nothing was written.`);

// ---- Turn the short data above into one entry per variable: { path, scopes, syntax, description, values }.
const entries = { Core: [], Color: [], Layout: [] };
for (const [prefix, group] of Object.entries(DATA.core))
  for (const [key, value] of Object.entries(group))
    entries.Core.push({ path: `${prefix}/${key}`, scopes: [], syntax: '', description: '', values: [value] });
for (const name of ['Color', 'Layout'])
  for (const [prefix, scopes, tokens] of DATA[name])
    for (const [rest, syntax, description, ...values] of tokens)
      entries[name].push({ path: `${prefix}/${rest}`, scopes, syntax, description, values });
// Figma has no composite variable, so each part of a type token is a variable and a text style joins them.
for (const [path, syntax, , family, weight, sizes, lineHeights, letterSpacings] of DATA.type) {
  const part = (key, scope, values) =>
    entries.Layout.push({ path: `${path}/${key}`, scopes: [scope], syntax, description: '', values });
  part('font-family', 'FONT_FAMILY', [family]);
  part('font-weight', 'FONT_WEIGHT', [weight]);
  part('font-size', 'FONT_SIZE', sizes);
  part('line-height', 'LINE_HEIGHT', lineHeights);
  part('letter-spacing', 'LETTER_SPACING', letterSpacings);
}
for (const [path, syntax, , values] of DATA.shadow)
  entries.Color.push({ path: `${path}/color`, scopes: ['EFFECT_COLOR'], syntax, description: '', values });

const COLLECTIONS = [
  { name: 'Core', modes: ['Value'] },
  { name: 'Color', modes: ['Light', 'Dark'] },
  { name: 'Layout', modes: ['Compact', 'Medium', 'Wide'] },
];

// ---- Compare with the file and write the differences.
const report = { missingInFigma: [], different: [], onlyInFigma: [] };
const log = (list, name) => list.includes(name) || list.push(name);

const rgba = (hex) => {
  const [r, g, b, a = 1] = hex.slice(1).match(/../g).map((pair) => parseInt(pair, 16) / 255);
  return { r, g, b, a };
};
const near = (a, b) => typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 0.001;
const equal = (a, b) => {
  if (a === b || near(a, b)) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  if (a.type === 'VARIABLE_ALIAS' || b.type === 'VARIABLE_ALIAS') return a.id === b.id;
  return ['r', 'g', 'b', 'a'].every((key) => near(a[key] ?? 1, b[key] ?? 1));
};

const hex = ({ r, g, b, a = 1 }) =>
  '#' +
  [r, g, b, ...(a < 1 ? [a] : [])]
    .map((part) => Math.round(part * 255).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();

const collections = await figma.variables.getLocalVariableCollectionsAsync();
const variables = new Map();
for (const variable of await figma.variables.getLocalVariablesAsync()) {
  const owner = collections.find((collection) => collection.id === variable.variableCollectionId);
  if (owner && COLLECTIONS.some(({ name }) => name === owner.name)) variables.set(variable.name, variable);
}
const show = (value) => {
  if (value?.type === 'VARIABLE_ALIAS') {
    const target = [...variables.values()].find(({ id }) => id === value.id);
    return target?.name ?? 'a variable outside these collections';
  }
  return value && typeof value === 'object' ? hex(value) : String(value);
};
const known = new Set();

for (const { name, modes } of COLLECTIONS) {
  let collection = collections.find((item) => item.name === name);
  if (!collection) {
    log(report.missingInFigma, `collection ${name}`);
    if (!WRITE) {
      for (const { path } of entries[name]) log(report.missingInFigma, path);
      continue;
    }
    collection = figma.variables.createVariableCollection(name);
    collection.renameMode(collection.modes[0].modeId, modes[0]);
  }
  // Primitives stay out of the published library, so designs can only use semantic tokens.
  if (name === 'Core' && !collection.hiddenFromPublishing) {
    log(report.different, 'collection Core: published, should be hidden');
    if (WRITE) collection.hiddenFromPublishing = true;
  }
  const modeIds = modes.map((mode) => {
    const existing = collection.modes.find((item) => item.name === mode);
    if (existing) return existing.modeId;
    log(report.missingInFigma, `mode ${name}/${mode}`);
    return WRITE ? collection.addMode(mode) : null;
  });
  for (const mode of collection.modes) if (!modes.includes(mode.name)) log(report.onlyInFigma, `mode ${name}/${mode.name}`);

  for (const { path, scopes, syntax, description, values } of entries[name]) {
    known.add(path);
    const first = values[0];
    const target = typeof first === 'string' && first[0] === '=' ? variables.get(`core/${first.slice(1)}`) : null;
    const type =
      target?.resolvedType ?? (typeof first === 'number' ? 'FLOAT' : first[0] === '#' ? 'COLOR' : 'STRING');

    let variable = variables.get(path);
    const isNew = !variable;
    if (isNew) {
      log(report.missingInFigma, path);
      if (!WRITE) continue;
      variable = figma.variables.createVariable(path, collection, type);
      variables.set(path, variable);
    }
    const changed = (what) => isNew || log(report.different, `${path}${what}`);

    modeIds.forEach((modeId, index) => {
      if (modeId === null) return;
      let value = values[index] ?? first;
      if (typeof value === 'string' && value[0] === '=') {
        const source = variables.get(`core/${value.slice(1)}`);
        if (!source && WRITE) throw new Error(`${path} points to core/${value.slice(1)}, which does not exist.`);
        if (!source) return changed(` (${modes[index]}): code uses core/${value.slice(1)}, which is not in Figma`);
        value = figma.variables.createVariableAlias(source);
      } else if (type === 'COLOR') value = rgba(value);
      if (!equal(variable.valuesByMode[modeId], value) || isNew) {
        changed(` (${modes[index]}): Figma ${show(variable.valuesByMode[modeId])}, code ${show(value)}`);
        if (WRITE) variable.setValueForMode(modeId, value);
      }
    });
    if (variable.description !== description) {
      if (WRITE) variable.description = description;
      changed(': description');
    }
    if ([...variable.scopes].sort().join() !== [...scopes].sort().join()) {
      if (WRITE) variable.scopes = scopes;
      changed(': where designers can pick it');
    }
    if (syntax && variable.codeSyntax.WEB !== syntax) {
      if (WRITE) for (const platform of ['WEB', 'ANDROID', 'iOS']) variable.setVariableCodeSyntax(platform, syntax);
      changed(': class name');
    }
  }
}
for (const name of variables.keys()) if (!known.has(name)) log(report.onlyInFigma, name);
for (const { name } of collections)
  if (!COLLECTIONS.some((item) => item.name === name)) log(report.onlyInFigma, `collection ${name}`);

// Text styles take every value from variables, so they follow the Layout collection's screen mode.
const weightNames = { 400: 'Regular', 500: 'Medium', 600: 'SemiBold' };
const textStyles = await figma.getLocalTextStylesAsync();
for (const [path, , description, familyRef, weightRef] of DATA.type) {
  const [family, weight] = [familyRef, weightRef].map((ref) => {
    const cut = ref.lastIndexOf('/');
    return DATA.core[`core/${ref.slice(1, cut)}`][ref.slice(cut + 1)];
  });
  const fontName = { family, style: weightNames[weight] };
  let style = textStyles.find((item) => item.name === path);
  const isNew = !style;
  if (isNew) log(report.missingInFigma, `text style ${path}`);
  if (isNew && !WRITE) continue;
  if (WRITE) await figma.loadFontAsync(fontName);
  const changed = (what) => isNew || log(report.different, `text style ${path}: ${what}`);
  if (isNew) {
    style = figma.createTextStyle();
    style.name = path;
  }
  if (style.fontName.family !== family || style.fontName.style !== fontName.style) {
    changed(`Figma ${style.fontName.family} ${style.fontName.style}, code ${family} ${fontName.style}`);
    if (WRITE) style.fontName = fontName;
  }
  if (isNew) {
    // Sets the unit, so the numbers in the variables are read as px and not as a percentage.
    style.lineHeight = { value: 1, unit: 'PIXELS' };
    style.letterSpacing = { value: 0, unit: 'PIXELS' };
  }
  if (style.description !== description) {
    changed('description');
    if (WRITE) style.description = description;
  }
  const fields = {
    fontFamily: 'font-family',
    fontWeight: 'font-weight',
    fontSize: 'font-size',
    lineHeight: 'line-height',
    letterSpacing: 'letter-spacing',
  };
  for (const [field, part] of Object.entries(fields)) {
    const variable = variables.get(`${path}/${part}`);
    if (variable && style.boundVariables?.[field]?.id === variable.id) continue;
    changed(`${part} is not linked to its variable`);
    if (WRITE) style.setBoundVariable(field, variable);
  }
}

const effectStyles = await figma.getLocalEffectStylesAsync();
for (const [path, , description, , [x, y, radius, spread]] of DATA.shadow) {
  let style = effectStyles.find((item) => item.name === path);
  const [old] = style?.effects ?? [];
  const color = variables.get(`${path}/color`);
  const isSame =
    old?.type === 'DROP_SHADOW' &&
    style.effects.length === 1 &&
    [old.offset.x, old.offset.y, old.radius, old.spread].join() === [x, y, radius, spread].join() &&
    old.boundVariables?.color?.id === color?.id;
  if (!style) {
    log(report.missingInFigma, `effect style ${path}`);
    if (!WRITE) continue;
    style = figma.createEffectStyle();
    style.name = path;
  } else if (!isSame) log(report.different, `effect style ${path}: shadow`);
  if (style.description !== description) {
    log(report.different, `effect style ${path}: description`);
    if (WRITE) style.description = description;
  }
  if (!isSame && WRITE) {
    const effect = {
      type: 'DROP_SHADOW',
      color: { r: 0, g: 0, b: 0, a: 1 },
      offset: { x, y },
      radius,
      spread,
      visible: true,
      blendMode: 'NORMAL',
    };
    style.effects = [figma.variables.setBoundVariableForEffect(effect, 'color', color)];
  }
}

for (const [kind, styles, wanted] of [
  ['text', textStyles, DATA.type],
  ['effect', effectStyles, DATA.shadow],
])
  for (const { name } of styles)
    if (!wanted.some(([path]) => path === name)) log(report.onlyInFigma, `${kind} style ${name}`);

return { changed: WRITE, ...report };
