# ProgressBar

Shows how far a task has come when the amount is known.

**Use it** for uploads, checks with known steps, and onboarding progress.
**Don't use it** when progress is unknown (`Spinner`), for a score or a budget, or with a made-up percentage.

## Anatomy

| Part | Tokens |
| --- | --- |
| Label, above on the left | `type.label.sm`, `fg.neutral` |
| Value, above on the right | `type.body.sm`, `fg.neutral.subtle`, tabular numbers |
| Track | `bg.neutral.subtle`, `size.track.md` (proposed, 8 px), `radius.full` |
| Fill | `bg.action.strong`, `radius.full` |
| Edge of the fill | `border.action`, `stroke.default` |

`space.gap.xs` separates the text and the track. The bar is as wide as its container.

## Dark mode

The cobalt fill is 1.94:1 against the dark track, so the fill alone can't show progress. Two things do:

1. **The edge** around the fill, 5.69:1 against the track. In light mode it has the fill's color and doesn't show.
2. **The value as text**, always visible.

## Variants

None. There is one size and one color. A failed task isn't a red bar: replace the bar with an `Alert` that says what happened.

## States

| State | What shows |
| --- | --- |
| 0% | Empty track. No fill or edge. |
| In progress | Fill from the start side. Its width is never less than its height, so it stays round. |
| 100% | Full track. The screen then moves on or shows the result; a full bar doesn't stay. |

The fill jumps to each new value without animation.

## Props

```ts
type ProgressBarProps = {
  label: string;
  value: number;
  max?: number; // default 100
  valueText?: string; // default: the percentage, such as "60%"
  className?: string;
  testID?: string;
};
```

- **`value`** goes from 0 to `max`. Anything outside is moved to the nearest end.
- **`valueText`** replaces the percentage when another form is clearer: "Step 2 of 5".
- The percentage rounds down, so it never says 100% early.

## Accessibility

- The whole component is one element with `role="progressbar"`, `aria-label` (the label), `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and `aria-valuetext` (the visible value). On iOS and Android it is also `accessible`, so label and value are read once, together.
- Updates aren't announced one by one. The screen announces the end or a failure. See [Announcing changes](README.md#announcing-changes).
- At large text sizes, the value moves below the label if both don't fit.
- In right-to-left languages the fill starts on the right.

## Tests

- `value={3} max={5}` exposes 3 of 5 and shows "60%".
- `valueText` changes both the visible and the spoken value.
- 0 draws no fill. −5 and 120 are clamped. 99.9 shows "99%", and 29 shows "29%" (floating-point math can turn it into 28).
- The rendered contrast check only reads text, so the edge is checked by the token check: `border.action` on `bg.neutral.subtle` is already a rule there.
