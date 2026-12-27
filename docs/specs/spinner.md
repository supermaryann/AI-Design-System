# Spinner

Shows that something is happening when nobody knows how long it takes.

**Use it** for a short wait: loading one part of a screen, or saving.
**Don't use it** when progress is known (`ProgressBar`), when the layout of what's coming is known (`Skeleton`), or for a wait under about one second, where it only flashes.

## Anatomy

The platform's own spinner, through React Native's `ActivityIndicator`. It looks slightly different on iOS, Android and web, and people already know their own.

Why not a custom one: it would need motion tokens, an animation on three platforms and more testing, for no gain in meaning.

## Sizes

| `size` | Drawn at | For |
| --- | --- | --- |
| `sm` (default) | 20 | In a button, beside text |
| `lg` | 36 | Alone in the middle of a card or screen |

These are React Native's built-in `small` and `large`, not our tokens.

## States

It is either on screen or not. Remove it when the wait ends.

## Props

```ts
type SpinnerProps = SpinnerColor & {
  label: string | null;
  size?: 'sm' | 'lg'; // default 'sm'
  className?: string;
  testID?: string;
};

// The ContentColor pairs a spinner needs. Default: action.
type SpinnerColor =
  | { intent?: 'action'; emphasis?: 'default' | 'strong' }
  | { intent: 'danger'; emphasis: 'strong' }
  | { intent: 'neutral'; emphasis?: 'default' };
```

- **Color** uses `color.icon.*`. `strong` is for a spinner on a filled button.
- **`label`** says what is loading: "Loading accounts". It is required, so nobody forgets it. Pass `null` only when visible text beside the spinner says the same.

## Accessibility

- With a label: `role="progressbar"` and `aria-label`, without a value, which is how ARIA marks unknown progress.
- With `null`: hidden from screen readers.
- The screen announces the start and the end. See [Announcing changes](README.md#announcing-changes).
- **Reduced motion:** it keeps turning. WCAG 2.2.2 allows a loading animation when nothing else can be used meanwhile and stopping it would look frozen. If other content stays usable and the wait can pass five seconds, show visible text such as "Loading accounts" in place of the spinner.
- Contrast: 8.43:1 on the page in light, 6.46:1 in dark. Platform spinners fade part of the shape, so judge the strongest part.

## Tests

- With a label, found by role `progressbar` and that name, with no current value.
- With `null`, not in the accessibility tree.
