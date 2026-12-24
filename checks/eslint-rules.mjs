// ESLint rules that keep component and app code on semantic tokens.
// Token classes are read from the token build, so new tokens work here without a change.

import { tokens } from '../packages/tokens/generated/tokens.ts';

const tokenClasses = new Set(Object.values(tokens).flatMap(({ classes }) => classes));

// ---------------------------------------------------------------- class names

// Class prefixes that tokens control. Anything else, such as flex-row or z-10, is layout and allowed.
const side = '(?:-[trblxyse])?';
const controlled = new RegExp(
  `^-?(?:bg|fg|icon|type|text|font|leading|tracking|border${side}|rounded(?:-[a-z]{1,2})?|outline|outline-offset|ring|ring-offset|shadow|inset-shadow|inset-ring|drop-shadow|text-shadow|opacity|fill|stroke|divide(?:-[xy])?|accent|caret|decoration|placeholder|from|via|to|p[trblxyse]?|m[trblxyse]?|gap(?:-[xy])?|space-[xy]|size|w|h|min-w|min-h|max-w|max-h|basis|inset(?:-[xy])?|top|right|bottom|left|start|end)-`,
);
// Controlled prefixes also have values that aren't design decisions.
const structural = [
  /^-?(?:p[trblxyse]?|m[trblxyse]?|gap(?:-[xy])?|space-[xy]|size|w|h|min-w|min-h|max-w|max-h|basis|inset(?:-[xy])?|top|right|bottom|left|start|end)-(?:0|auto|none|full|screen|min|max|fit|\d+\/\d+)$/,
  /^(?:bg|text|border|outline|fill|stroke)-(?:transparent|current|inherit|none)$/,
  /^text-(?:left|center|right|justify|start|end|wrap|nowrap|balance|pretty|ellipsis|clip)$/,
  /^(?:border|outline|decoration|divide)-(?:solid|dashed|dotted|double|hidden)$/,
  /^border(?:-[trblxyse])?-0$/,
  /^(?:rounded|shadow)-none$/,
  /^opacity-(?:0|100)$/,
  /^bg-(?:cover|contain|center|no-repeat)$/,
  /^border-(?:collapse|separate)$/,
];

/** `medium:hover:bg-neutral!` becomes `bg-neutral`. Colons inside brackets stay. */
const withoutVariants = (word) => word.replace(/^(?:[^:[\]()]*(?:\[[^\]]*\]|\([^)]*\))?[^:[\]()]*:)+/, '').replace(/^!|!$/g, '');

function problemWith(word) {
  const name = withoutVariants(word);
  if (tokenClasses.has(name)) return null;
  if (/\[.*\]|\(--.*\)/.test(name)) return 'arbitrary';
  if (/^(?:border|rounded|shadow|ring|outline)$/.test(name)) return 'unknown';
  return controlled.test(name) && !structural.some((pattern) => pattern.test(name)) ? 'unknown' : null;
}

// Classes are often kept in a constant or a variants map, so strings outside className count when they read as classes.
const looksLikeClass = (word) => /^[!-]?[a-z][\w:./%#,()[\]&=>-]*!?$/i.test(word);
const provesClass = (word) => {
  const name = withoutVariants(word);
  return (
    tokenClasses.has(name) ||
    (/^-?(?:bg|fg|border|rounded|shadow|gap|p[trblxy]?|m[trblxy]?)-./.test(name) && name !== 'border-box') ||
    /^(?:text|icon)-[a-z]+-\d+$/.test(name)
  );
};
const isClassList = (text) => {
  const words = text.split(/\s+/).filter(Boolean);
  return words.length > 0 && words.every(looksLikeClass) && words.some(provesClass);
};

const attributeName = (node) => (node?.type === 'JSXAttribute' ? String(node.name.name) : '');
const isClassAttribute = (node) => /classname$/i.test(attributeName(node));

/** Is this string a class value, and not something compared or looked up on the way to one? */
function isInClassName(node) {
  for (let child = node, parent = node.parent; parent; child = parent, parent = parent.parent) {
    if (isClassAttribute(parent)) return true;
    if (parent.type === 'JSXAttribute' || /Function/.test(parent.type)) return false;
    if (parent.type === 'BinaryExpression' && parent.operator !== '+') return false;
    if (parent.type === 'ConditionalExpression' && parent.test === child) return false;
    if (parent.type === 'MemberExpression' && parent.property === child) return false;
  }
  return false;
}

const knownClasses = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      arbitrary: '"{{name}}" is a raw value. Use a token class from packages/tokens/generated/tokens.md.',
      unknown: '"{{name}}" is not a token class. Pick one from packages/tokens/generated/tokens.md.',
      built: 'Write the whole class name. Tailwind can\'t find "{{name}}" when part of it is filled in later.',
    },
  },
  create(context) {
    function check(node, text) {
      for (const name of text.split(/\s+/).filter(Boolean)) {
        const messageId = problemWith(name);
        if (messageId) context.report({ node, messageId, data: { name } });
      }
    }
    return {
      Literal(node) {
        if (typeof node.value !== 'string') return;
        if (isInClassName(node) || isClassList(node.value)) check(node, node.value);
      },
      TemplateLiteral(node) {
        const parts = node.quasis.map(({ value }) => value.cooked ?? '');
        if (!isInClassName(node) && !isClassList(parts.join(' '))) return;
        // A word that touches ${...} is only part of a class name.
        parts.forEach((part, index) => {
          const cutBefore = index > 0 && /^\S/.test(part);
          const cutAfter = index < parts.length - 1 && /\S$/.test(part);
          const words = part.split(/\s+/).filter(Boolean);
          const partial = [cutBefore && words.shift(), cutAfter && words.pop()].filter(Boolean);
          for (const name of partial) context.report({ node: node.quasis[index], messageId: 'built', data: { name } });
          check(node.quasis[index], words.join(' '));
        });
      },
    };
  },
};

// ---------------------------------------------------------------- raw values

const rawColor = /^\s*#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\s*$|(?:^|[\s,(])#(?:[\da-f]{8}|[\da-f]{6})\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/i;
const colorKey = /color$|^(?:fill|stroke)$/i;
const sizeKey =
  /^(?:(?:padding|margin)\w*|gap|rowGap|columnGap|(?:min|max)?(?:width|height)|\w*radius|(?:border|outline)\w*width|outlineOffset|strokeWidth|fontSize|fontWeight|fontFamily|lineHeight|letterSpacing|opacity|elevation|\w*shadow\w*)$/i;
const freeValue = /^(?:transparent|currentcolor|inherit|none|auto|0|-?[\d.]+%|\d*v[wh])$/i;

const unwrap = (node) => (/^TS(?:As|Satisfies|NonNull)/.test(node?.type ?? '') ? unwrap(node.expression) : node);

/** The hard-coded values an expression can end up as. */
function literalsIn(expression) {
  const node = unwrap(expression);
  switch (node?.type) {
    case 'Literal':
      return typeof node.value === 'string' || typeof node.value === 'number' ? [node] : [];
    case 'TemplateLiteral':
      return node.expressions.length === 0 ? [node] : [];
    case 'UnaryExpression':
      return literalsIn(node.argument);
    case 'ConditionalExpression':
      return [...literalsIn(node.consequent), ...literalsIn(node.alternate)];
    case 'LogicalExpression':
      return [...literalsIn(node.left), ...literalsIn(node.right)];
    case 'BinaryExpression': {
      const [left, right] = [literalsIn(node.left), literalsIn(node.right)];
      return left.length && right.length ? [...left, ...right] : [];
    }
    case 'JSXExpressionContainer':
      return literalsIn(node.expression);
    default:
      return [];
  }
}

const valueOf = (node) => (node.type === 'TemplateLiteral' ? node.quasis[0].value.cooked : node.value);

const noRawValues = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      raw: '{{value}} is a raw value. Use a token class, or tokens from @ds/tokens where a class can\'t reach.',
    },
  },
  create(context) {
    const reported = new Set();
    function report(node) {
      if (reported.has(node)) return;
      reported.add(node);
      context.report({ node, messageId: 'raw', data: { value: context.sourceCode.getText(node) } });
    }

    function checkPair(key, value) {
      const isColor = colorKey.test(key);
      if (!isColor && !sizeKey.test(key)) return;
      for (const node of literalsIn(value)) {
        const isVisible = key === 'opacity' && valueOf(node) === 1;
        if (!isVisible && !freeValue.test(String(valueOf(node)))) report(node);
      }
    }

    const visited = new Set();
    /** Follows a style value to its objects, through arrays, conditions and variables in the same file. */
    function checkStyle(expression) {
      const node = unwrap(expression);
      if (!node || visited.has(node)) return;
      visited.add(node);
      if (node.type === 'JSXExpressionContainer') checkStyle(node.expression);
      else if (node.type === 'ArrayExpression') node.elements.forEach(checkStyle);
      else if (node.type === 'ArrowFunctionExpression') checkStyle(node.body);
      else if (node.type === 'BlockStatement') {
        for (const statement of node.body) if (statement.type === 'ReturnStatement') checkStyle(statement.argument);
      } else if (node.type === 'ConditionalExpression') [node.consequent, node.alternate].forEach(checkStyle);
      else if (node.type === 'LogicalExpression') [node.left, node.right].forEach(checkStyle);
      else if (node.type === 'MemberExpression') checkStyle(node.object);
      else if (node.type === 'ObjectExpression') {
        for (const property of node.properties) {
          if (property.type === 'SpreadElement') checkStyle(property.argument);
          else {
            checkPair(String(property.key.name ?? property.key.value ?? ''), property.value);
            // Nested objects: the entries of StyleSheet.create or a map of styles.
            if (unwrap(property.value)?.type === 'ObjectExpression') checkStyle(property.value);
          }
        }
      } else if (node.type === 'Identifier') {
        for (let scope = context.sourceCode.getScope(node); scope; scope = scope.upper) {
          const variable = scope.set.get(node.name);
          if (!variable) continue;
          const definition = variable.defs[0]?.node;
          if (definition?.type === 'VariableDeclarator' && definition.id.type === 'Identifier') checkStyle(definition.init);
          break;
        }
      }
    }

    const checkText = (node, text) => {
      if (rawColor.test(text) && attributeName(node.parent) !== 'href') report(node);
    };
    return {
      Literal(node) {
        if (typeof node.value === 'string' && !isInClassName(node)) checkText(node, node.value);
      },
      TemplateLiteral(node) {
        if (!isInClassName(node)) checkText(node, node.quasis.map(({ value }) => value.cooked).join('0'));
      },
      JSXAttribute(node) {
        const name = attributeName(node);
        if (/style$/i.test(name)) checkStyle(node.value);
        else if (colorKey.test(name) || name === 'strokeWidth') checkPair(name, node.value);
      },
      CallExpression(node) {
        const { object, property } = node.callee;
        if (object?.name === 'StyleSheet' && property?.name === 'create') checkStyle(node.arguments[0]);
      },
    };
  },
};

// ---------------------------------------------------------------- primitives

const noCoreTokens = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      core: '"{{name}}" is a primitive. Use a semantic token.',
      source: '"{{name}}" exposes primitives and is only for pages that document the system. Import from @ds/tokens.',
    },
  },
  create(context) {
    function check(node, name) {
      if (/(?:^|[^\w.])core\.(?:color|space|size|radius|stroke|opacity|font|breakpoint|line|letter)/.test(name) || /--core-/.test(name)) {
        context.report({ node, messageId: 'core', data: { name } });
      } else if (/^@ds\/tokens\/(?!theme\.css$)|(?:^|\/)tokens\/(?:src|generated)\//.test(name)) {
        context.report({ node, messageId: 'source', data: { name } });
      }
    }
    return {
      Literal: (node) => typeof node.value === 'string' && check(node, node.value),
      TemplateElement: (node) => check(node, node.value.cooked ?? ''),
    };
  },
};

// ---------------------------------------------------------------- strong text on strong fills

/** Every class an attribute may apply, and whether some of them can't be known from this file. */
function classesOn(element) {
  const attribute = element.openingElement.attributes.find((item) => attributeName(item) === 'className');
  const hasSpread = element.openingElement.attributes.some((item) => item.type === 'JSXSpreadAttribute');
  const found = { names: [], isPartial: hasSpread };
  const add = (text) => found.names.push(...text.split(/\s+/).filter(Boolean).map(withoutVariants));
  (function visit(expression) {
    const node = unwrap(expression);
    if (!node) return;
    if (node.type === 'Literal') add(String(node.value ?? ''));
    else if (node.type === 'JSXExpressionContainer') visit(node.expression);
    else if (node.type === 'ConditionalExpression') [node.consequent, node.alternate].forEach(visit);
    else if (node.type === 'TemplateLiteral') {
      node.quasis.forEach(({ value }) => add(value.cooked ?? ''));
      node.expressions.forEach(visit);
    } else found.isPartial = true;
  })(attribute?.value);
  return found;
}

const strongFill = /^bg-(action|danger)-strong(?:-|$)/;

const strongOnStrong = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      needsFill: '"{{name}}" is white. Use it only on {{fill}}, not on "{{actual}}".',
      needsStrong: '"{{name}}" is not for solid fills. On "{{actual}}" use {{strong}}.',
    },
  },
  create(context) {
    return {
      // Looks for the nearest fill in this file. When it can't tell, the rendered check decides.
      JSXElement(node) {
        const own = classesOn(node);
        const colored = own.names.filter((name) => /^(?:fg|icon)-/.test(name) && tokenClasses.has(name));
        if (colored.length === 0) return;
        let fills = [];
        for (let parent = node; parent && fills.length === 0; parent = parent.parent) {
          if (/Function/.test(parent.type) || parent.type === 'JSXAttribute') return;
          if (parent.type !== 'JSXElement') continue;
          const { names, isPartial } = classesOn(parent);
          fills = names.filter((name) => name.startsWith('bg-') && tokenClasses.has(name));
          if (isPartial) return;
        }
        if (fills.length === 0) return;
        const [actual] = fills;
        for (const name of colored) {
          const [, kind, intent] = /^(fg|icon)-(\w+)-strong$/.exec(name) ?? [];
          if (intent) {
            if (fills.some((fill) => strongFill.exec(fill)?.[1] === intent)) continue;
            context.report({ node: node.openingElement, messageId: 'needsFill', data: { name, actual, fill: `bg-${intent}-strong` } });
          } else if (colored.length === 1 && fills.every((fill) => strongFill.test(fill))) {
            const strong = `${name.split('-')[0]}-${strongFill.exec(actual)[1]}-strong`;
            context.report({ node: node.openingElement, messageId: 'needsStrong', data: { name, actual, strong } });
          }
        }
      },
    };
  },
};

export default {
  rules: {
    'known-classes': knownClasses,
    'no-raw-values': noRawValues,
    'no-core-tokens': noCoreTokens,
    'strong-on-strong': strongOnStrong,
  },
};
