# Skeleton

Gray shapes where content will appear, so the page doesn't jump when it loads.

**Use it** when the layout is known before the data: dashboard cards, tables, a details page.
**Don't use it** for a short save (`Spinner`), a task with known progress (`ProgressBar`), or content that may turn out empty.

## Anatomy

| Part | Draws | Tokens |
| --- | --- | --- |
| `Skeleton.Text` | One bar for each line of text | `bg.neutral.subtle`, `radius.sm`, line height of the type token, `space.inset.xs` |
| `Skeleton.Block` | One rectangle, for a card, chart or image | `bg.neutral.subtle`, `radius.lg` |

Compose them in the same layout as the real content, with the same gaps. There is no ready-made "card skeleton".

`Skeleton.Text` takes its height from the text it stands in for. Each line keeps its full line height, and the bar sits inside it with `space.inset.xs` (proposed, 4 px) above and below. So the bars look separate, and the block is exactly as tall as the real text.

## States

It doesn't pulse or shimmer. That keeps the page calm, needs no motion tokens, and leaves nothing to switch off for reduced motion.

## Props

```ts
type SkeletonTextProps = {
  variant?: TextVariant; // default 'body.md'
  lines?: number; // default 1
  className?: string;
  testID?: string;
};

type SkeletonBlockProps = {
  className?: string; // sets the width and height
  testID?: string;
};
```

With two or more `lines`, the last is 60% wide, like the end of a paragraph.

## Accessibility

- Every shape is hidden from screen readers with `aria-hidden`.
- The area being loaded has `aria-busy="true"` until the content is there. The screen announces "Loading accounts" and then the result. See [Announcing changes](README.md#announcing-changes).
- The shapes are faint on purpose, 1.12:1 in light and 1.13:1 in dark, so they can't be the only sign of loading. Show visible text as well, such as "Loading accounts".
- Replace all shapes in one area at once, and don't move focus.

## Tests

- No shape is in the accessibility tree.
- `Skeleton.Text` is as tall as `Text` with the same `variant` and number of lines, on all three screen ranges.
- `lines={3}` draws three bars, the last at 60%.
