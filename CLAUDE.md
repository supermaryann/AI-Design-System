# Design system

One component set for responsive web, iOS and Android, built with Expo, React Native and Uniwind (Tailwind v4 classes for React Native). Used by designers (Figma) and developers.

## Current phase

Phase 5, components: specs (`docs/specs`), then code. The six basic pieces are specified and built. Next: specs for the controls. Foundations (`docs/foundations.md`), tokens (`docs/tokens-proposal.md`), the token build and the checks are approved. Update this line when the system owner confirms QA for a phase.

0. Repo and Figma library file
1. Foundations: brand inputs and the first component list
2. Settle the tokens
3. Token build (Style Dictionary), then push variables to Figma
4. Checks: lint, contrast in CI, drift audit
5. Component specs, then only the components the product needs now
6. Usage docs, releases, governance

Don't build components before the tokens are settled. Don't start a later phase early.

## Layout

| Path | What it is |
| --- | --- |
| `packages/tokens` (`@ds/tokens`) | Token source of truth, DTCG JSON in `src/`. Its [README](packages/tokens/README.md) says how to change a token. |
| `packages/core` (`@ds/core`) | Prop contracts, types only. |
| `packages/ui` (`@ds/ui`) | The shared component set. |
| `docs/specs` | One spec for each component, approved before its code. Its [README](docs/specs/README.md) has the rules they share. |
| `checks` | The automatic checks. GitHub runs them on every pull request (`.github/workflows/checks.yml`). |
| `apps/playground` | Expo app for viewing the tokens and components on web, iOS and Android. |
| `apps/storybook` | Storybook, on web only: stories, their tests and the usage docs. `Example/` stories come from Storybook's installer and aren't part of the system. |

## Commands

- `pnpm install`
- `pnpm tokens`: rebuild everything that comes from the token files
- `pnpm web`, `pnpm ios`, `pnpm android`: rebuild the tokens and run the playground
- `pnpm typecheck`
- `pnpm build:web`: export the web build
- `pnpm check`: rebuild the tokens, then check names, descriptions, contrast, raw values and types
- `pnpm storybook`: open Storybook
- `pnpm test:stories`: run the stories as tests in a real browser
- `pnpm build:storybook`: export Storybook
- `pnpm check:rendered`: check contrast on the playground page and the stories, after `pnpm build:web` and `pnpm build:storybook`. The first time, run `pnpm exec playwright install chromium`.

## Platform rules

- Build each component once, for all three platforms. Add a platform file (`Name.web.tsx`, `Name.ios.tsx`, `Name.android.tsx`) only for a real exception, and write the reason in the component's spec.
- Prop contracts live in `@ds/core`. Every platform file is checked against its contract with `satisfies`.
- Web runs through Expo (Metro). Uniwind does not officially support Next.js.
- Web output comes from React Native Web, so check rendered HTML semantics, keyboard use and screen readers on web for every component.
- Shared packages that use classes must be listed with `@source` in the `global.css` of both apps, or their styles are missing.
- `withUniwindConfig` stays the outermost Metro wrapper.
- Shared dependency versions live in the `catalog` in `pnpm-workspace.yaml`. Keep one version of React and React Native, matched to the Expo SDK.
- `uniwind-types.d.ts` is generated. Commit it, don't edit it.

## Token rules

- Two tiers: primitives `core.*` (raw values) and semantic tokens. App and component code uses semantic tokens only. Never use raw values or `core.*` there.
- Class names come from token names: `color.bg.action.strong.hover` is `bg-action-strong-hover`. The full list is `packages/tokens/generated/tokens.md`. Tailwind's default colors, sizes and type are turned off.
- Tokens that change with screen size switch inside their class. Don't put a screen range on a CSS variable: Uniwind ignores it on iOS and Android.
- Name order: `color.{bg|fg|border|icon}.{intent}.{emphasis}.{state}`. Use `fg`, never `text`.
- Closed lists: intent = neutral, action, info, success, warning, danger. Emphasis = subtle, default, strong. State = default, hover, pressed, disabled, focus. Changes need the system owner's approval.
- Name by role, never by appearance.
- Themes remap only the semantic tier.
- Every semantic token has a `$description`: what it is for and what it is not for.
- Contrast: 4.5:1 for body text, 3:1 for large text, borders, icons and focus rings. Two exceptions: `color.border.neutral.subtle` (dividers, card edges) may be below 3:1, and so may the fill of `color.bg.action.strong` against the page in dark mode. So in dark that fill can't be the only sign of a control or its state: a button has its label and a checkbox its tick, but a progress bar needs something else at 3:1, settled in its spec. The target is WCAG 2.2 AA.
- A new foreground token needs its allowed backgrounds in `checks/tokens.mjs`. The check fails without them.
- Never edit `packages/tokens/generated` by hand. Commit it with the source change.
- Figma variables mirror the token build. Sync them for major visual changes, not after every merge. `generated/figma-sync.js` lists the differences, and syncs when `WRITE` is `true`; then run `figma-foundations.js`. Steps: `packages/tokens/README.md`.

## Component rules

- Spec before code: anatomy, variants, states, props, keyboard and ARIA behaviour.
- Prefer composition (`Card.Header`) to many props.
- Only what `exports` lists is public. `className` is for layout only.
- Each component has a story, tests and a usage doc.
- Deprecate before removing, and ship a codemod with the removal.
- Accessibility includes manual keyboard, VoiceOver and TalkBack checks.

## Rules for Claude

- Never invent a token, prop or component name. If one is missing, stop and propose it.
- Check tool and version claims against current docs. Mark what you can't check as unverified.
- Solve the problem asked with the smallest change. One review pass per request.
- End each deliverable with a short QA prompt: what to check, where and how.

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. To test stories in the CLI run:
   ```sh
   npx storybook tools test run [files...]   # every story, or these story files
   npx storybook tools test run --changed    # the stories your changes affect
   ```
4. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
