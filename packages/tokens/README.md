# @ds/tokens

The token files in `src/` are the source of truth. `pnpm tokens` turns them into everything in `generated/`:

| File | For |
| --- | --- |
| `theme.css` | Classes for web, iOS and Android |
| `tokens.ts` | Final values, for places a class can't reach |
| `tokens.md` | The list of tokens, classes, values and uses |
| `reference.ts` | Names, values and uses for documentation pages, such as the playground page. Don't use it in products. |
| `figma-sync.js` | Compares the Figma library with the tokens, and updates it when asked |

Don't edit `generated/`; the next build overwrites it.

## Change a value

1. Edit it in `src/core`, for example `core.color.brand.600` in `src/core/color.json`. Every token that points to it changes too.
2. Run `pnpm tokens`. It lists what changed, or says that nothing did. If the playground is running, it updates by itself. A primitive can be used in one mode only: brand 600 fills the main button in light mode, brand 500 in dark.
3. Run `pnpm check:tokens`. It checks contrast in light and dark, and so does every pull request.
4. Commit `src` and `generated` together.
5. After the merge, sync Figma if the visual change is major. Smaller changes wait for the next sync.

To point a token at a different primitive, edit it in `src/semantic`. The dark value, and values for medium and wide screens, sit next to the main one under `ds.modes`.

## Add a token

Add it to `src/semantic` with a `$description` that says what it is for and not for. New names need the system owner's approval. The build stops if it doesn't know which class or Figma field a new kind of token belongs to.

## Rename or remove a token

Designs and code use the names, so this breaks things. Deprecate first, then remove with a codemod.

## Compare Figma with the code

Figma's variables API for scripts needs an Enterprise plan, so this can't run on a pull request. Ask Claude to run `generated/figma-sync.js` on the library file through the Figma connector. As it is, the script changes nothing. It returns three lists: `missingInFigma`, `different` (with both values) and `onlyInFigma`. Differences are expected between syncs and don't block anything.

## Sync Figma

Ask Claude to run the same script with `WRITE` set to `true` in the pasted copy. It checks its own data before writing, changes only what differs, and never deletes. What exists only in Figma is listed, not removed.

Then run `figma-foundations.js` the same way. It redraws the Foundations page from the variables and styles in the file. It replaces only its own frame, so don't add anything inside that frame.

Figma's color picker shows fewer colors than the Foundations page, on purpose: it offers `bg` tokens for frame fills, `fg` for text, `border` for strokes and `icon` for shapes and strokes. `core` colors never appear there, because designs use semantic tokens only. The Variables panel lists them all.

## Two choices to know about

- Colors are written as hex (`#5341C5`). The 2025.10 DTCG color format is an object with separate red, green and blue numbers, which is hard to edit by hand. Style Dictionary reads both.
- `ds.modes`, `ds.opacity` and `ds.fontFiles` are our own additions under `$extensions`, which DTCG reserves for this. Other tools ignore them and see the light, compact values.
