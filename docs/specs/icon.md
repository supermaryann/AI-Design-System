# Icon

One icon from the approved list, at a set size.

**Use it** next to text to make it quicker to scan, or alone when the meaning is clear and labelled.
**Don't use it** as a button (`IconButton`), as decoration, or for logos and illustrations.

## Anatomy

One Lucide icon, drawn as an outline in a single color.

## Names

`name` is a closed list. Each spec that needs an icon adds it here, so designers and developers pick from the same set.

| `name` | Lucide icon | Added for |
| --- | --- | --- |
| `info` | `info` | `Badge`, `Alert` |
| `success` | `circle-check` | `Badge`, `Alert` |
| `warning` | `triangle-alert` | `Badge`, `Alert` |
| `danger` | `octagon-x` | `Badge`, `Alert` |

Warning and danger have their own outer shape, a triangle and an octagon. Info and success share a circle and differ by the mark inside. In a green-blind simulation the dark success and danger icons look nearly the same color, so shape has to tell them apart.

## Sizes

| `size` | Token | For |
| --- | --- | --- |
| `sm` | `size.icon.sm`, 16 | Beside small text, in badges |
| `md` (default) | `size.icon.md`, 20 | Beside body text |
| `lg` | `size.icon.lg`, 24 | Navigation, alerts |

Lucide's line gets thinner with the icon: 2 px at 24 and 1.33 px at 16. Keep that, because it suits "never visually heavy".

## States

None. Controls color their own icons.

## Props

```ts
type IconProps = ContentColor & {
  name: IconName;
  size?: 'sm' | 'md' | 'lg'; // default 'md'
  label?: string;
  className?: string;
  testID?: string;
};
```

- **Color** uses `color.icon.*`. The default is `icon-neutral`.
- **`label`** is what a screen reader says. Leave it out when nearby text already says the same.

## Accessibility

- Without `label`: hidden from screen readers with `aria-hidden`.
- With `label`: `role="img"` and `aria-label`.
- Icons don't grow with the phone's text size, so an icon is never the only way to read something important.

## Build notes

- Adds `lucide-react-native` and `react-native-svg` (Expo's pinned version) to `@ds/ui`.
- Import icons one by one, never the whole library: the package is about 35 MB unpacked.
- In Figma, icons become components drawn from the same Lucide version.

## Tests

- No `label`: not in the accessibility tree. With `label`: found by role `img` and that name.
- Each size matches its token.
- An unknown `name` fails the type check.
