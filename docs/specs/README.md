# Component specs

Phase 5. Each component gets a spec here before any code. Merging the pull request that adds a spec approves it, including its names.

| Group | Specs |
| --- | --- |
| Basic pieces | [Text](text.md), [Icon](icon.md), [Badge](badge.md), [Spinner](spinner.md), [ProgressBar](progress-bar.md), [Skeleton](skeleton.md) |
| Controls | Next, after the basic pieces |
| Composites | After the controls |

## Decisions in the basic pieces

1. **Color props use the token words.** `intent` and `emphasis` take the same values as the color tokens, so design and code say the same thing.
2. **A filled shape gets a thin `border.action` edge.** This keeps cobalt visible in dark mode. Details are below.
3. **Icons come from [Lucide](https://lucide.dev)** (ISC license). Only the icons a spec lists can be used.
4. **`Spinner` uses each platform's own spinner**, and nothing else in this group moves. No motion tokens are needed yet.
5. **Two new tokens**, listed below.

## Cobalt fills in dark mode

`color.bg.action.strong` is `#0047AB` in both themes. In dark mode it reaches only 2.21:1 against the page and 1.94:1 against the progress track, below our 3:1.

The rule for a filled shape without its own text: keep the cobalt fill and add a `stroke.default` (1 px) edge in `color.border.action.default.default`.

| | Light | Dark |
| --- | --- | --- |
| Edge | `#0047AB`, the same as the fill, so it doesn't show | `#5797FF` |
| Edge on the page | 8.43:1 | 6.46:1 |
| Edge on the progress track | 7.48:1 | 5.69:1 |

- **`ProgressBar`:** the edge goes around the fill. See [its spec](progress-bar.md).
- **`Checkbox`:** its spec comes with the controls and starts from this rule. When checked, the edge outlines the box, and the white tick (8.43:1 on the fill) shows the state.
- **`Button`:** no edge. Its label identifies it, which is the approved exception.

## Proposed tokens

Not in the token files yet. They are added, with these descriptions, in the first build pull request after approval.

| Token | Value | Class | Description | Why nothing existing fits |
| --- | --- | --- | --- | --- |
| `space.inset.xs` | 4 | `py-inset-xs` and the other padding classes | For: Top and bottom padding of a badge, space above and below a skeleton line. Not for: Side padding; controls. | The smallest padding is 8, which makes a badge 32 px tall, as tall as a small button. With 4 it is 24. |
| `size.track.md` | 8 | `h-track-md` | For: Height of a progress bar. Not for: Dividers; use stroke.default. | The smallest size is 16. |

`size.track.md` also needs a new primitive, `core.size.8`, and a class rule in `packages/tokens/classes.mjs`.

One description changes. `color.border.action.default.default` becomes: "For: Line under the selected tab, edge of a selected card, edge of a progress fill or checked checkbox. Not for: Focus; use the focus state."

## Rules for every component

### Color

`Text`, `Icon` and `Spinner` share one type, `ContentColor`. It allows only pairs that have a token:

```ts
type ContentColor =
  | { intent?: 'neutral'; emphasis?: 'default' | 'subtle' }
  | { intent: 'action' | 'danger'; emphasis?: 'default' | 'strong' }
  | { intent: 'info' | 'success' | 'warning'; emphasis?: 'default' };
```

- `emphasis` is `default` when left out.
- `strong` is white. Use it only on the matching `bg.*.strong` fill. The code check can't see a color passed as a prop, so the rendered contrast check has to catch mistakes. Each component's story shows it on its fill.

### Props

- `className` is for layout only: margin, width, flex. It never changes color, type or padding.
- Every component also accepts `testID`.

### Announcing changes

WCAG 4.1.3 asks that status changes reach screen readers without moving focus. The basic pieces don't announce anything themselves. The screen that starts the wait announces the start, the end and any failure, once each:

| Platform | How |
| --- | --- |
| Web | A `Text` in a container with `aria-live="polite"`. The container must be on the page before its text changes. |
| Android | The same `aria-live` container |
| iOS | `AccessibilityInfo.announceForAccessibility(message)`. React Native lists `aria-live` for Android only. On web this call does nothing in React Native Web 0.21. |

### Keyboard

None of the basic pieces takes focus or reacts to a press. Anything pressable is a control.

### Done means

- Contract in `@ds/core`, component in `@ds/ui`, checked with `satisfies`
- Storybook story with every variant, in light and dark. Storybook is set up with the first component build and runs on web only.
- The rendered contrast check covers the stories. Today it opens only the playground page.
- The same variants in the playground app, for checking on iOS and Android
- Tests for the behaviour the spec describes
- Usage doc from the spec's "Use it" and "Don't use it" lists
- Manual checks: VoiceOver on iOS and Mac, TalkBack on Android, web at 200% text size

## Checked and not checked

Checked on 2026-12-27:

- Contrast: calculated from the token build with the repo's own contrast function.
- [React Native accessibility](https://reactnative.dev/docs/0.88/accessibility) props, and the source of the installed React Native 0.88.2, React Native Web 0.21.4 and Uniwind 1.14.1.
- [WCAG 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [WCAG 2.2.2](https://www.w3.org/WAI/WCAG21/Understanding/pause-stop-hide.html) and the [`progressbar` role](https://developer.mozilla.org/docs/Web/Accessibility/ARIA/Reference/Roles/progressbar_role).
- Lucide 1.96.0 has the four icons listed in the Icon spec. Expo SDK 58 pins `react-native-svg` 15.16.0, which `lucide-react-native` accepts.

Unverified until the first build:

- How VoiceOver and TalkBack read each piece
- Tabular figures on real iOS and Android devices
- Passing token colors to icons and spinners through Uniwind's `withUniwind`. Its source supports this, but we haven't run it.
