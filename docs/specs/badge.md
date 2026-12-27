# Badge

A short status label, such as "Verified" on an account.

**Use it** for the state of one thing: an account, a transaction, a document.
**Don't use it** for something to press, a count, a category filter, or a message that needs a sentence (`Alert`).

## Anatomy

| Part | Tokens |
| --- | --- |
| Container | `bg.{intent}.subtle`, `radius.full`, sides `space.inset.sm`, top and bottom `space.inset.xs` (proposed) |
| Icon, status intents only | `Icon` size `sm`, `icon.{intent}` |
| Label | `type.label.xs`, `fg.{intent}` |

`space.gap.sm` separates the icon and the label. The badge is 24 px tall at the normal text size.

## Variants

| `intent` | Icon | Example |
| --- | --- | --- |
| `neutral` (default) | None | Draft |
| `info` | `info` | In review |
| `success` | `success` | Verified |
| `warning` | `warning` | Expires soon |
| `danger` | `danger` | Blocked |

- There is no `action` badge. That color means "you can act on this".
- The icon comes with the intent and can't be turned off or changed, so the same status always looks the same.

## States

None. A badge isn't interactive.

## Props

```ts
type BadgeProps = {
  children: string;
  intent?: 'neutral' | 'info' | 'success' | 'warning' | 'danger'; // default 'neutral'
  className?: string;
  testID?: string;
};
```

`children` is one to three words. It must make sense without the color: "Blocked", not "Status".

## Behaviour

- It is as wide as its content and never stretches.
- The label stays on one line and isn't cut. In a tight layout, the badge moves to the next line.
- It grows in height with the phone's text size.

## Accessibility

- Read as plain text. The icon is hidden, because the label already says the status.
- Where the label alone is unclear, nearby text gives the subject, for example a table column headed "Status".
- If the status changes while someone is looking, the screen announces it. See [Announcing changes](README.md#announcing-changes).
- Contrast: labels are at least 6.30:1 on their fill in light and 8.02:1 in dark. Status icons are at least 4.45:1 and 5.74:1.

## Tests

- Each status intent shows its icon, and `neutral` shows none.
- A screen reader gets only the label.
- At 200% text size the label isn't clipped.
