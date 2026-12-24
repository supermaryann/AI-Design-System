# Design system

One component set for responsive web, iOS and Android, built with Expo, React Native and Uniwind (Tailwind v4 classes for React Native). Used by designers (Figma) and developers.

## Current phase

Phase 3, token build. Foundations (`docs/foundations.md`) and tokens (`docs/tokens-proposal.md`) are approved. Update this line when the system owner confirms QA for a phase.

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
| `packages/core` (`@ds/core`) | Prop contracts, types only. Empty until phase 5. |
| `packages/ui` (`@ds/ui`) | The shared component set. Empty until phase 5. |
| `apps/playground` | Expo app for viewing the system on web, iOS and Android. |

## Commands

- `pnpm install`
- `pnpm tokens`: rebuild everything that comes from the token files
- `pnpm web`, `pnpm ios`, `pnpm android`: rebuild the tokens and run the playground
- `pnpm typecheck`
- `pnpm build:web`: export the web build

## Platform rules

- Build each component once, for all three platforms. Add a platform file (`Name.web.tsx`, `Name.ios.tsx`, `Name.android.tsx`) only for a real exception, and write the reason in the component's spec.
- Prop contracts live in `@ds/core`. Every platform file is checked against its contract with `satisfies`.
- Web runs through Expo (Metro). Uniwind does not officially support Next.js.
- Web output comes from React Native Web, so check rendered HTML semantics, keyboard use and screen readers on web for every component.
- Shared packages that use classes must be listed with `@source` in `apps/playground/global.css`, or their styles are missing.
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
- Contrast: 4.5:1 for body text, 3:1 for large text, borders, icons and focus rings. One exception: `color.border.neutral.subtle` (dividers, card edges) may be below 3:1. The target is WCAG 2.2 AA.
- Never edit `packages/tokens/generated` by hand. Commit it with the source change.
- Figma variables mirror the token build. Sync them for major visual changes, not after every merge: run `generated/figma-sync.js`, then `figma-foundations.js`, on the library file.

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
