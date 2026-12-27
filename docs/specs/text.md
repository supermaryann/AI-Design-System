# Text

All type in the product, including amounts and IDs.

**Use it** for every string on screen.
**Don't use it** for links (`Link`), status labels (`Badge`) or button labels, which `Button` draws itself.

## Anatomy

One text element. A `Text` inside another `Text` is part of the same line, for example one colored word.

## Variants

`variant` is the type token without `type.`:

| `variant` | For |
| --- | --- |
| `display.lg` | Marketing homepage headline, once per page |
| `heading.lg`, `heading.md`, `heading.sm` | Page title or main number, section or dialog title, card or alert title |
| `body.lg`, `body.md`, `body.sm` | Marketing intro, default text, help text |
| `label.md`, `label.sm`, `label.xs` | Control text, field labels and table headers, badges |
| `code.md` | Account numbers, transaction IDs, keys |

Size changes with the screen are part of the token, so there is no size prop.

## States

None. Controls set the hover, pressed and disabled colors of their own labels. That is settled in the `Button` spec.

## Props

```ts
type TextProps = ContentColor & {
  children: ReactNode;
  variant?: TextVariant; // default 'body.md'
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  tabularNumbers?: boolean; // default false
  numberOfLines?: number;
  selectable?: boolean;
  className?: string;
  testID?: string;
};
```

- **Color** uses `color.fg.*`. The default is `fg-neutral`.
- **Nested `Text`** keeps the variant and color of its parent unless it sets its own.
- **`headingLevel`** makes the text a heading for screen readers. It is separate from `variant`, because a big number can look like a heading without being one.
- **`tabularNumbers`** gives every digit the same width. Use it for amounts in tables, totals and numbers that update.
- **`numberOfLines`** cuts long text with "…". Never cut amounts, IDs, errors or legal text.
- **`selectable`** lets people copy text on iOS and Android. Set it on `code.md`. Leave it out elsewhere: on web text can already be selected, and `false` would block that.

## Accessibility

- With `headingLevel`: `role="heading"` on every platform, plus `aria-level` on web, where React Native Web then renders `h1` to `h6`. React Native has no heading levels, so iOS and Android announce only "heading".
- Every screen has one level 1 heading, and levels aren't skipped.
- Text grows with the phone's text size setting. Don't turn that off or cap it. Layouts must still work at 200%.
- Paragraphs are at most `max-w-text-max` wide.

## Tests

- Each variant gets its type class.
- `headingLevel={2}` renders an `h2` on web. A heading variant without a level doesn't render a heading.
- Nested `Text` keeps the parent's variant.
- `$1,111.11` and `$8,888.88` have the same width with `tabularNumbers`.
