//
// Runs inside Figma (Plugin API) and makes the library file match the token files.
// Safe to run again: it updates what differs and reports it. It never deletes;
// variables that are no longer in the token files are listed under `notInTokens`.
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
const report = { created: [], updated: [], notInTokens: [] };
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

const collections = await figma.variables.getLocalVariableCollectionsAsync();
const variables = new Map();
for (const variable of await figma.variables.getLocalVariablesAsync()) {
  const owner = collections.find((collection) => collection.id === variable.variableCollectionId);
  if (owner && COLLECTIONS.some(({ name }) => name === owner.name)) variables.set(variable.name, variable);
}
const known = new Set();

for (const { name, modes } of COLLECTIONS) {
  let collection = collections.find((item) => item.name === name);
  if (!collection) {
    collection = figma.variables.createVariableCollection(name);
    collection.renameMode(collection.modes[0].modeId, modes[0]);
    log(report.created, `collection ${name}`);
  }
  // Primitives stay out of the published library, so designs can only use semantic tokens.
  if (name === 'Core' && !collection.hiddenFromPublishing) collection.hiddenFromPublishing = true;
  const modeIds = modes.map(
    (mode) => collection.modes.find((item) => item.name === mode)?.modeId ?? collection.addMode(mode),
  );

  for (const { path, scopes, syntax, description, values } of entries[name]) {
    known.add(path);
    const first = values[0];
    const target = typeof first === 'string' && first[0] === '=' ? variables.get(`core/${first.slice(1)}`) : null;
    const type =
      target?.resolvedType ?? (typeof first === 'number' ? 'FLOAT' : first[0] === '#' ? 'COLOR' : 'STRING');

    let variable = variables.get(path);
    const isNew = !variable;
    if (isNew) {
      variable = figma.variables.createVariable(path, collection, type);
      variables.set(path, variable);
      log(report.created, path);
    }
    const changed = () => isNew || log(report.updated, path);

    modeIds.forEach((modeId, index) => {
      let value = values[index] ?? first;
      if (typeof value === 'string' && value[0] === '=') {
        const source = variables.get(`core/${value.slice(1)}`);
        if (!source) throw new Error(`${path} points to core/${value.slice(1)}, which does not exist.`);
        value = figma.variables.createVariableAlias(source);
      } else if (type === 'COLOR') value = rgba(value);
      if (!equal(variable.valuesByMode[modeId], value) || isNew) {
        variable.setValueForMode(modeId, value);
        changed();
      }
    });
    if (variable.description !== description) {
      variable.description = description;
      changed();
    }
    if ([...variable.scopes].sort().join() !== [...scopes].sort().join()) {
      variable.scopes = scopes;
      changed();
    }
    if (syntax && variable.codeSyntax.WEB !== syntax) {
      for (const platform of ['WEB', 'ANDROID', 'iOS']) variable.setVariableCodeSyntax(platform, syntax);
      changed();
    }
  }
}
for (const name of variables.keys()) if (!known.has(name)) report.notInTokens.push(name);

// Text styles take every value from variables, so they follow the Layout collection's screen mode.
const weightNames = { 400: 'Regular', 500: 'Medium', 600: 'SemiBold' };
const textStyles = await figma.getLocalTextStylesAsync();
for (const [path, , description, familyRef, weightRef] of DATA.type) {
  const [family, weight] = [familyRef, weightRef].map((ref) => {
    const cut = ref.lastIndexOf('/');
    return DATA.core[`core/${ref.slice(1, cut)}`][ref.slice(cut + 1)];
  });
  const fontName = { family, style: weightNames[weight] };
  await figma.loadFontAsync(fontName);
  let style = textStyles.find((item) => item.name === path);
  const isNew = !style;
  if (isNew) {
    style = figma.createTextStyle();
    style.name = path;
    log(report.created, `text style ${path}`);
  }
  if (style.fontName.family !== family || style.fontName.style !== fontName.style) style.fontName = fontName;
  if (isNew) {
    // Sets the unit, so the numbers in the variables are read as px and not as a percentage.
    style.lineHeight = { value: 1, unit: 'PIXELS' };
    style.letterSpacing = { value: 0, unit: 'PIXELS' };
  }
  if (style.description !== description) style.description = description;
  const fields = {
    fontFamily: 'font-family',
    fontWeight: 'font-weight',
    fontSize: 'font-size',
    lineHeight: 'line-height',
    letterSpacing: 'letter-spacing',
  };
  for (const [field, part] of Object.entries(fields)) {
    const variable = variables.get(`${path}/${part}`);
    if (style.boundVariables?.[field]?.id !== variable.id) style.setBoundVariable(field, variable);
  }
}

const effectStyles = await figma.getLocalEffectStylesAsync();
for (const [path, , description, , [x, y, radius, spread]] of DATA.shadow) {
  let style = effectStyles.find((item) => item.name === path);
  const [old] = style?.effects ?? [];
  const isSame = old && old.offset.x === x && old.offset.y === y && old.radius === radius && old.spread === spread;
  if (!style) {
    style = figma.createEffectStyle();
    style.name = path;
    log(report.created, `effect style ${path}`);
  } else if (!isSame) log(report.updated, `effect style ${path}`);
  if (style.description !== description) style.description = description;
  if (!isSame) {
    const effect = {
      type: 'DROP_SHADOW',
      color: { r: 0, g: 0, b: 0, a: 1 },
      offset: { x, y },
      radius,
      spread,
      visible: true,
      blendMode: 'NORMAL',
    };
    style.effects = [figma.variables.setBoundVariableForEffect(effect, 'color', variables.get(`${path}/color`))];
  }
}

return { created: report.created.length, updated: report.updated, notInTokens: report.notInTokens };
