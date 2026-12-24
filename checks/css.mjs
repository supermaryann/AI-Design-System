// CSS files in apps and packages/ui may only import and scan. Values belong in the token files.
// Part of `pnpm lint`, because ESLint only reads the code files.

import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../', import.meta.url));
const files = globSync(['apps/*/*.css', 'apps/*/src/**/*.css', 'packages/{ui,core}/src/**/*.css'], { cwd });
const raw = /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(|(?<![\w-])-?(?:\d*\.)?[1-9]\d*(?:px|rem|em)\b|--core-/i;

const problems = [];
for (const file of files) {
  // Comments become spaces, so line numbers stay right.
  const css = readFileSync(cwd + file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));
  css.split('\n').forEach((line, index) => {
    const [found] = raw.exec(line) ?? [];
    if (found) problems.push(`${file}:${index + 1}  "${found}" is a raw value. Add or change a token instead.`);
  });
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
