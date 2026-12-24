// Runs inside Figma (Plugin API) after figma-sync.js and draws the Foundations page.
// It holds no token data: names, values and descriptions are read from the variables and styles in
// the file, and every color, size, radius, text and shadow is bound to them, so nothing here needs
// an update when a token changes. Safe to run again: it replaces only the frame it made before.
// This is documentation, so unlike product designs it shows core variables.
const PAGE = 'Foundations';
const FRAME = "Foundations (generated, don't edit)";

// ---- Read the file.
const collections = {};
for (const collection of await figma.variables.getLocalVariableCollectionsAsync())
  collections[collection.name] = collection;
const variables = await figma.variables.getLocalVariablesAsync();
const byName = new Map(variables.map((variable) => [variable.name, variable]));
const byId = new Map(variables.map((variable) => [variable.id, variable]));
const textStyles = await figma.getLocalTextStylesAsync();
const effectStyles = await figma.getLocalEffectStylesAsync();
for (const style of textStyles) await figma.loadFontAsync(style.fontName);

const get = (name) => {
  if (!byName.has(name)) throw new Error(`The file has no variable "${name}". Run figma-sync.js first.`);
  return byName.get(name);
};
const startingWith = (prefix) => variables.filter((variable) => variable.name.startsWith(prefix));
const modesOf = (name) => collections[name].modes;
// The primitive a variable points to in one mode, or the variable itself.
const target = (variable, modeId) => {
  const value = variable.valuesByMode[modeId];
  return value?.type === 'VARIABLE_ALIAS' ? byId.get(value.id) : variable;
};
const valueOf = (variable, modeId) => {
  const end = target(variable, modeId);
  return end === variable ? variable.valuesByMode[modeId] : Object.values(end.valuesByMode)[0];
};
const hex = ({ r, g, b }) =>
  `#${[r, g, b].map((part) => Math.round(part * 255).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
const luminance = ({ r, g, b }) => {
  const [x, y, z] = [r, g, b].map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
  return 0.2126 * x + 0.7152 * y + 0.0722 * z;
};
const uses = (description) => {
  const [, use = description, avoid = ''] = description.match(/^For: (.*?)\. Not for: (.*?)\.?$/s) ?? [];
  return { use, avoid };
};
const px = (value) => `${Math.round(value * 100) / 100} px`;

// ---- Drawing helpers. Every visual value is a variable or style name.
const paint = (name) =>
  figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', get(name));
const bind = (node, fields, name) => {
  for (const field of fields) node.setBoundVariable(field, get(name));
};
const CORNERS = ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'];
const EDGES = ['strokeTopWeight', 'strokeRightWeight', 'strokeBottomWeight', 'strokeLeftWeight'];

const box = (parent, name, options = {}) => {
  const node = figma.createFrame();
  node.name = name;
  node.layoutMode = options.row ? 'HORIZONTAL' : 'VERTICAL';
  node.fills = options.fill ? [paint(options.fill)] : [];
  node.clipsContent = options.clip ?? false;
  if (options.border) {
    node.strokes = [paint(options.border)];
    const edges = options.edges ?? EDGES;
    for (const edge of EDGES) if (!edges.includes(edge)) node[edge] = 0;
    bind(node, edges, options.stroke ?? 'stroke/default');
  }
  if (options.gap) bind(node, ['itemSpacing'], options.gap);
  if (options.padX) bind(node, ['paddingLeft', 'paddingRight'], options.padX);
  if (options.padY) bind(node, ['paddingTop', 'paddingBottom'], options.padY);
  if (options.radius) bind(node, CORNERS, options.radius);
  if (options.align) node.counterAxisAlignItems = options.align;
  if (options.justify) node.primaryAxisAlignItems = options.justify;
  parent.appendChild(node);
  node.layoutSizingVertical = 'HUG';
  size(node, options.width ?? 'HUG');
  return node;
};
// width: 'HUG', 'FILL' or a layout width in px (columns of this page only).
const size = (node, width) => {
  if (typeof width === 'number') {
    node.resize(width, node.height);
    node.layoutSizingHorizontal = 'FIXED';
  } else node.layoutSizingHorizontal = width;
};
const styleOf = (name) => {
  const style = textStyles.find((item) => item.name === `type/${name}`);
  if (!style) throw new Error(`The file has no text style "type/${name}". Run figma-sync.js first.`);
  return style;
};
const text = async (parent, characters, style, color = 'color/fg/neutral/default/default', width = 'HUG') => {
  const node = figma.createText();
  parent.appendChild(node);
  await node.setTextStyleIdAsync(styleOf(style).id);
  node.characters = characters;
  node.fills = [paint(color)];
  if (width !== 'HUG') {
    size(node, width);
    node.textAutoResize = 'HEIGHT';
  }
  return node;
};
const QUIET = 'color/fg/neutral/subtle/default';
const DIVIDER = 'color/border/neutral/subtle/default';
const block = (parent, name, fill, width, height) => {
  const node = figma.createRectangle();
  node.name = name;
  node.fills = [paint(fill)];
  parent.appendChild(node);
  node.resize(width, height);
  return node;
};

const drawn = [];
const section = async (title, intro) => {
  const node = box(root, title, {
    width: 'FILL', gap: 'space/gap/lg', padY: 'space/page/section', border: DIVIDER, edges: ['strokeTopWeight'],
  });
  const head = box(node, 'Heading', { gap: 'space/gap/2xs', width: 'FILL' });
  await text(head, title, 'heading/lg');
  await text(head, intro, 'body/md', QUIET);
  drawn.push(title);
  return node;
};
const tableRow = (parent, name) =>
  box(parent, name, {
    row: true, width: 'FILL', gap: 'space/gap/md', padY: 'space/row/roomy', border: DIVIDER, edges: ['strokeTopWeight'],
  });
const nameCell = async (parent, variable) => {
  const cell = box(parent, 'Token', { width: 360 });
  await text(cell, variable.name, 'label/sm', undefined, 'FILL');
  await text(cell, variable.codeSyntax.WEB ?? '', 'code/md', QUIET, 'FILL');
};
const useCells = async (parent, variable) => {
  const { use, avoid } = uses(variable.description);
  await text(parent, use, 'body/sm', undefined, 'FILL');
  await text(parent, avoid, 'body/sm', QUIET, 'FILL');
};
const tableHead = async (parent, labels) => {
  const head = box(parent, 'Header', { row: true, width: 'FILL', gap: 'space/gap/md', padY: 'space/row/tight' });
  for (const [label, width] of labels) await text(head, label, 'label/sm', QUIET, width);
};

const ramp = async (parent, hue) => {
  const steps = box(parent, `${hue} ramp`, {
    row: true, width: 'FILL', radius: 'radius/lg', clip: true, border: DIVIDER,
  });
  for (const step of startingWith(`core/color/${hue}/`)) {
    const color = Object.values(step.valuesByMode)[0];
    const label = luminance(color) > 0.179 ? 'core/color/neutral/1000' : 'core/color/neutral/0';
    const cell = box(steps, step.name, {
      width: 'FILL', fill: step.name, padX: 'space/inset/sm', padY: 'space/inset/md', gap: 'space/gap/md',
    });
    await text(cell, step.name.split('/').pop(), 'label/sm', label);
    await text(cell, hex(color), 'label/xs', label);
  }
};

// ---- Sketch of the colors together. Not components: those come later, as real Figma components.
const button = async (parent, label, bg, fg, border) => {
  const node = box(parent, label, {
    row: true, fill: bg, border, padX: 'space/inset/md', radius: 'radius/md', align: 'CENTER',
  });
  node.layoutSizingVertical = 'FIXED';
  bind(node, ['height'], 'size/control/md');
  await text(node, label, 'label/md', fg);
};
const sketch = async (parent, mode) => {
  const panel = box(parent, `${mode.name} sketch`, {
    width: 'FILL', fill: 'color/bg/neutral/default/default', border: DIVIDER,
    padX: 'space/inset/lg', padY: 'space/inset/lg', gap: 'space/gap/md', radius: 'radius/lg',
  });
  panel.setExplicitVariableModeForCollection(collections.Color, mode.modeId);
  const head = box(panel, 'Title', { gap: 'space/gap/2xs' });
  await text(head, `${mode.name} account overview`, 'heading/md');
  await text(head, 'Updated 2 minutes ago', 'body/sm', QUIET);

  const card = box(panel, 'Card', {
    width: 'FILL', border: DIVIDER, padX: 'space/inset/lg', padY: 'space/inset/lg', gap: 'space/gap/xs', radius: 'radius/lg',
  });
  await text(card, 'Total balance', 'body/sm', QUIET);
  await text(card, '$48,210.50', 'heading/lg');
  const link = await text(card, 'View details', 'body/sm', 'color/fg/action/default/default');
  link.textDecoration = 'UNDERLINE';

  const badges = box(panel, 'Badges', { row: true, gap: 'space/gap/sm' });
  for (const [label, intent] of [
    ['In review', 'info'], ['Verified', 'success'], ['Expires soon', 'warning'], ['Blocked', 'danger'],
  ]) {
    const badge = box(badges, label, {
      fill: `color/bg/${intent}/subtle/default`, padX: 'space/inset/sm', padY: 'space/gap/2xs', radius: 'radius/full',
    });
    await text(badge, label, 'label/xs', `color/fg/${intent}/default/default`);
  }

  const field = box(panel, 'Field', { width: 'FILL', gap: 'space/gap/xs' });
  await text(field, 'Email', 'label/sm');
  const input = box(field, 'Input', {
    row: true, width: 'FILL', border: 'color/border/neutral/default/default',
    padX: 'space/inset/md', radius: 'radius/md', align: 'CENTER',
  });
  input.layoutSizingVertical = 'FIXED';
  bind(input, ['height'], 'size/control/md');
  await text(input, 'name@example.com', 'body/md', QUIET);

  const action = 'color/bg/action/strong';
  const onAction = 'color/fg/action/strong/default';
  const buttons = box(panel, 'Buttons', { row: true, gap: 'space/gap/sm' });
  await button(buttons, 'Continue', `${action}/default`, onAction);
  await button(buttons, 'Cancel', 'color/bg/neutral/default/default', 'color/fg/neutral/default/default', 'color/border/neutral/default/default');
  await button(buttons, 'Delete', 'color/bg/danger/strong/default', 'color/fg/danger/strong/default');
  await button(buttons, 'Disabled', 'color/bg/neutral/subtle/disabled', 'color/fg/neutral/default/disabled');
  const states = box(panel, 'Button states', { row: true, gap: 'space/gap/sm', align: 'CENTER' });
  const ring = box(states, 'Focus ring', {
    border: 'color/border/action/default/focus', stroke: 'stroke/strong', padX: 'stroke/gap', padY: 'stroke/gap', radius: 'radius/lg',
  });
  ring.strokesIncludedInLayout = true;
  await button(ring, 'Focused', `${action}/default`, onAction);
  await button(states, 'Hover', `${action}/hover`, onAction);
  await button(states, 'Pressed', `${action}/pressed`, onAction);
};

// ---- Draw the page.
let page = figma.root.children.find((item) => item.name === PAGE);
if (!page) {
  page = figma.root.children.find((item) => item.name === 'Page 1' && item.children.length === 0) ?? figma.createPage();
  page.name = PAGE;
}
await figma.setCurrentPageAsync(page);
const previous = page.children.filter((node) => node.name === FRAME);

const [light] = modesOf('Color');
const layoutModes = modesOf('Layout');
const wide = layoutModes[layoutModes.length - 1];
const root = box(page, `${FRAME} in progress`, {
  width: 1440, fill: 'color/bg/neutral/default/default', padX: 'space/page/gutter',
});
try {
  root.setExplicitVariableModeForCollection(collections.Color, light.modeId);
  root.setExplicitVariableModeForCollection(collections.Layout, wide.modeId);

  const intro = box(root, 'Design tokens', { width: 'FILL', gap: 'space/gap/lg', padY: 'space/page/section' });
  await text(intro, 'Design tokens', 'display/lg');
  await text(
    intro,
    'The brand color is step 600. It fills the main button in light mode. Dark mode uses step 500 for fills and 400 for links and icons. This page is drawn from the variables and styles in this file, which come from the token files in the code. Change a value there, not here.',
    'body/md', QUIET, 720,
  );
  await ramp(intro, 'brand');

  const palettes = await section('Supporting palettes', 'Neutral carries most of every screen. The others mark status.');
  const hues = new Set(startingWith('core/color/').map((variable) => variable.name.split('/')[2]));
  for (const hue of hues) {
    if (hue === 'brand') continue;
    const group = box(palettes, hue, { width: 'FILL', gap: 'space/gap/sm' });
    await text(group, hue[0].toUpperCase() + hue.slice(1), 'label/md');
    await ramp(group, hue);
  }

  const inUse = await section('In use, light and dark', 'A sketch with made-up content to show the colors together. These are not the final components.');
  const panels = box(inUse, 'Sketches', { row: true, width: 'FILL', gap: 'space/gap/lg' });
  for (const mode of modesOf('Color')) await sketch(panels, mode);

  const colors = await section('Color tokens', 'Use these in designs. Each has a job and a “not for”. The second line is the class in code.');
  for (const [title, prefix] of [
    ['Backgrounds', 'color/bg/'], ['Text', 'color/fg/'], ['Borders', 'color/border/'], ['Icons', 'color/icon/'],
  ]) {
    const group = box(colors, title, { width: 'FILL' });
    const tokens = startingWith(prefix);
    await text(group, `${title} (${tokens.length})`, 'heading/sm');
    await tableHead(group, [
      ['Token', 360], ...modesOf('Color').map((mode) => [mode.name, 176]), ['For', 'FILL'], ['Not for', 'FILL'],
    ]);
    for (const token of tokens) {
      const row = tableRow(group, token.name);
      await nameCell(row, token);
      for (const mode of modesOf('Color')) {
        const cell = box(row, mode.name, { row: true, width: 176, gap: 'space/gap/sm' });
        const chip = box(cell, 'Swatch', { fill: token.name, border: DIVIDER, radius: 'radius/sm' });
        chip.setExplicitVariableModeForCollection(collections.Color, mode.modeId);
        chip.layoutSizingHorizontal = 'FIXED';
        chip.layoutSizingVertical = 'FIXED';
        bind(chip, ['width'], 'size/control/md');
        bind(chip, ['height'], 'size/control/sm');
        const label = box(cell, 'Value');
        await text(label, target(token, mode.modeId).name.replace('core/color/', ''), 'label/sm');
        await text(label, hex(valueOf(token, mode.modeId)), 'label/xs', QUIET);
      }
      await useCells(row, token);
    }
  }

  const samples = {
    display: 'Know where your money is', heading: 'Account activity', body: 'Your transfer is on its way.',
    label: 'Send money', code: 'TXN-4821-0093-77F',
  };
  const type = await section('Type', 'Use the text styles. Headings shrink on phones; interface text never does. Samples show the desktop size.');
  const typeList = box(type, 'Text styles', { width: 'FILL' });
  for (const style of textStyles) {
    const row = box(typeList, style.name, {
      width: 'FILL', gap: 'space/gap/sm', padY: 'space/row/roomy', border: DIVIDER, edges: ['strokeTopWeight'],
    });
    const name = style.name.replace('type/', '');
    await text(row, samples[name.split('/')[0]] ?? 'Sample text', name);
    const sizes = layoutModes.map((mode) =>
      ['font-size', 'line-height'].map((part) => valueOf(get(`${style.name}/${part}`), mode.modeId)).join('/'));
    const same = new Set(sizes).size === 1;
    const about = box(row, 'About', { row: true, width: 'FILL', gap: 'space/gap/md' });
    await text(about, style.name, 'label/sm', undefined, 176);
    await text(about, same ? `${sizes[0]} px everywhere` : `${sizes.join(', ')} px on phone, tablet, desktop`, 'body/sm', QUIET, 360);
    await useCells(about, style);
  }

  const spacing = await section('Spacing, from phone to desktop', 'Page spacing grows with the screen. Padding inside components stays fixed.');
  const scale = box(spacing, 'The scale', { row: true, gap: 'space/gap/sm', align: 'MAX' });
  for (const step of startingWith('core/space/')) {
    const value = Object.values(step.valuesByMode)[0];
    if (!value) continue;
    const item = box(scale, step.name, { gap: 'space/gap/xs', align: 'CENTER' });
    bind(block(item, 'Step', 'color/bg/action/strong/default', value, value), ['width', 'height'], step.name);
    await text(item, String(value), 'label/xs', QUIET);
  }
  const spaceTable = box(spacing, 'Spacing tokens', { width: 'FILL' });
  await tableHead(spaceTable, [['Token', 360], ['Size', 368], ['For', 'FILL'], ['Not for', 'FILL']]);
  const SCREENS = { Compact: 'phone', Medium: 'tablet', Wide: 'desktop' };
  for (const token of startingWith('space/')) {
    const row = tableRow(spaceTable, token.name);
    await nameCell(row, token);
    const bars = box(row, 'Size', { width: 368, gap: 'space/gap/xs' });
    const same = new Set(layoutModes.map((mode) => valueOf(token, mode.modeId))).size === 1;
    for (const mode of same ? [wide] : layoutModes) {
      const value = valueOf(token, mode.modeId);
      const line = box(bars, same ? 'All screens' : mode.name, { row: true, gap: 'space/gap/sm', align: 'CENTER' });
      const bar = block(line, 'Bar', 'color/bg/action/strong/default', value, 8);
      bar.setExplicitVariableModeForCollection(collections.Layout, mode.modeId);
      bind(bar, ['width'], token.name);
      bind(bar, ['height'], 'space/gap/sm');
      await text(line, same ? px(value) : `${px(value)}, ${SCREENS[mode.name] ?? mode.name}`, 'body/sm', QUIET);
    }
    await useCells(row, token);
  }
  const densities = box(spacing, 'Row density', { row: true, width: 'FILL', gap: 'space/gap/lg' });
  for (const [title, padding, style] of [
    ['Roomier rows (B2C)', 'space/row/roomy', 'body/md'], ['Tighter rows (B2B)', 'space/row/tight', 'body/sm'],
  ]) {
    const table = box(densities, title, { width: 'FILL' });
    const heading = box(table, 'Title', { width: 'FILL', padY: 'space/inset/sm' });
    await text(heading, title, 'heading/sm');
    for (const [label, amount] of [
      ['Rent', '−$1,450.00'], ['Salary', '+$4,200.00'], ['Groceries', '−$86.12'], ['Transfer to savings', '−$500.00'],
    ]) {
      const row = box(table, label, {
        row: true, width: 'FILL', padX: 'space/inset/md', padY: padding, border: DIVIDER, edges: ['strokeTopWeight'], justify: 'SPACE_BETWEEN',
      });
      await text(row, label, style);
      await text(row, amount, style);
    }
  }

  const valueTable = async (parent, tokens) => {
    const table = box(parent, 'Tokens', { width: 'FILL' });
    await tableHead(table, [['Token', 360], ['Value', 176], ['For', 'FILL'], ['Not for', 'FILL']]);
    for (const token of tokens) {
      const row = tableRow(table, token.name);
      await nameCell(row, token);
      const value = valueOf(token, wide.modeId);
      await text(row, token.name.startsWith('opacity/') ? `${value}%` : px(value), 'body/sm', QUIET, 176);
      await useCells(row, token);
    }
  };
  const SHAPES = ['radius/', 'stroke/', 'opacity/'];
  const isShape = (variable) => SHAPES.some((prefix) => variable.name.startsWith(prefix));
  const sizes = await section('Sizes and screens', 'Heights, touch areas, icons, widest content, and where each screen range starts.');
  await valueTable(sizes, variables.filter((variable) =>
    variable.variableCollectionId === collections.Layout.id && !isShape(variable) && !/^(space|type)\//.test(variable.name)));

  const shapes = await section('Corners, lines and shadow', 'Only a menu and a dialog cast a shadow. Everything else uses space and thin borders.');
  const cards = box(shapes, 'Corners and shadows', { row: true, width: 'FILL', gap: 'space/gap/lg' });
  const card = async (name, note, radius, effect) => {
    const node = box(cards, name, {
      width: 'FILL', fill: 'color/bg/neutral/default/default', border: DIVIDER, radius,
      padX: 'space/inset/md', padY: 'space/inset/lg', align: 'CENTER', gap: 'space/gap/2xs',
    });
    if (effect) await node.setEffectStyleIdAsync(effect.id);
    await text(node, name, 'label/sm');
    await text(node, note, 'body/sm', QUIET);
  };
  for (const token of startingWith('radius/')) await card(token.name, px(valueOf(token, wide.modeId)), token.name);
  for (const effect of effectStyles) await card(effect.name, uses(effect.description).use, 'radius/lg', effect);
  await valueTable(shapes, variables.filter(isShape));

  root.x = previous[0]?.x ?? 0;
  root.y = previous[0]?.y ?? 0;
  root.name = FRAME;
  for (const node of previous) node.remove();
} catch (error) {
  root.remove();
  throw error;
}
return {
  page: page.id, frame: root.id, width: root.width, height: root.height,
  replaced: previous.length, layers: root.findAll(() => true).length, sections: drawn,
};
