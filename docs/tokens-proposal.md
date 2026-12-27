# Token proposal

Phase 2. Status: **approved on 2026-12-23** by merging PR 2. This file records the decisions. The current values live in `packages/tokens/src`, and `packages/tokens/generated/tokens.md` lists them.

Changed since: on 2026-12-24 the brand palette moved from `#5341C5` to `#0047AB` (OKLCH hue 260). In dark mode the main button now uses `brand.600` too, with `brand.500` on hover. The brand values, those two dark mappings and the contrast numbers below are the original ones. On 2026-12-27 the first components added `space.inset.xs` and `size.track.md`: see [their specs](specs/README.md#tokens-added-for-these-pieces). There are now 95 tokens.

93 semantic tokens: 50 color, 11 type, 12 spacing, 8 size, 8 shape and opacity, 2 shadow, 2 breakpoints. Each is there because one of the 18 approved components or six key screens needs it.

## Approved decisions

1. **`strong` text only goes on `strong` fills.** White text on the primary button is `color.fg.action.strong`. This gives text on fills a name without adding a word to the closed lists. The catch: `strong` text is white, so it disappears on a white page. The descriptions say so, and a phase 4 check should catch it.
2. **One border may be lighter than 3:1.** `color.border.neutral.subtle` is for dividers and card edges only (1.29:1 light, 1.42:1 dark). The project rule asks 3:1 of all borders, which would make every card edge heavy and work against "never visually heavy". WCAG 1.4.11 asks 3:1 only of what people need to identify a control or understand a graphic. Field, checkbox and focus borders keep 3:1. The contrast rule in `CLAUDE.md` has this one exception.
3. **Spacing grows between things, not inside them.** Padding inside a component is the same on a phone and a desktop. Page edges, section spacing and card gaps grow with the screen. Components then behave the same everywhere, and only the page layout adapts.

## Primitives: color

Raw values. Only semantic tokens may point to them. `brand.600` is exactly `#5341C5`. The other steps are made in OKLCH and mapped to sRGB by lowering chroma. Families are named by role, so a rebrand changes values, not names.

| Step | `core.color.brand` | `core.color.neutral` | `core.color.info` | `core.color.success` | `core.color.warning` | `core.color.danger` |
| --- | --- | --- | --- | --- | --- | --- |
| 0 |  | `#FFFFFF` |  |  |  |  |
| 50 | `#F5F6FF` | `#F9F9FB` | `#EFF9FC` | `#F0FAF2` | `#FDF6EE` | `#FFF4F3` |
| 100 | `#E9EBFF` | `#F1F1F4` | `#DCF1F8` | `#DFF3E3` | `#F9EAD9` | `#FFE6E4` |
| 200 | `#D4D7FF` | `#E2E2E7` | `#B9E3F1` | `#BEE7C8` | `#F3D5B3` | `#FFCDC8` |
| 300 | `#BABDFF` | `#CCCDD4` | `#89D0E7` | `#93D7A5` | `#EABA82` | `#FFABA3` |
| 400 | `#9797FF` | `#A3A4AC` | `#49B7D7` | `#5DC07D` | `#DA9845` | `#FF7871` |
| 500 | `#6C62E3` | `#80818A` | `#0095B5` | `#259F56` | `#B97500` | `#E64343` |
| 600 | `#5341C5` | `#5C5D66` | `#00758E` | `#007E3F` | `#915B00` | `#C21725` |
| 700 | `#4533AA` | `#46474F` | `#005C71` | `#006430` | `#734700` | `#9D0418` |
| 800 | `#342782` | `#2F3037` | `#004858` | `#004E24` | `#5A3700` | `#7A0812` |
| 900 | `#26215B` | `#1E1F25` | `#00313D` | `#013517` | `#3F2500` | `#520D0F` |
| 950 | `#1A183E` | `#121217` | `#001F27` | `#03210E` | `#281600` | `#340909` |
| 1000 |  | `#000000` |  |  |  |  |

`info` is a teal-cyan (OKLCH hue 220), away from the blue-violet brand (hue 282). `neutral.1000` is only for dark shadows.

## Semantic: color

Order: `color.{bg|fg|border|icon}.{intent}.{emphasis}.{state}`. The source always spells out all five parts, because in DTCG a name can't be both a token and a group. So `…strong` can't hold a value and also contain `…strong.hover`.

What emphasis means:

| | `subtle` | `default` | `strong` |
| --- | --- | --- | --- |
| `bg` | Quiet tint | The page surface (neutral only) | Solid fill |
| `fg`, `icon` | Secondary | Normal | On a `strong` fill only |
| `border` | Divider | Edge of a control | Not used |

The Light and Dark columns name the primitive, without `core.color.`. Combinations nobody needs are left out on purpose.

### Backgrounds

| Token | Light | Dark | For | Not for |
| --- | --- | --- | --- | --- |
| `color.bg.neutral.default.default` | `neutral.0` | `neutral.950` | Page, card, dialog, menu, field and secondary button background | Setting areas apart; use bg.neutral.subtle |
| `color.bg.neutral.default.hover` | `neutral.100` | `neutral.900` | Pointer over a table row, menu item, icon button or secondary button | Selected items; use bg.action.subtle |
| `color.bg.neutral.default.pressed` | `neutral.200` | `neutral.800` | The same items while pressed | Selected items |
| `color.bg.neutral.subtle.default` | `neutral.100` | `neutral.900` | Quiet areas: table header, neutral badge, progress track, skeleton, marketing band | Page background; anything that must be noticed |
| `color.bg.neutral.subtle.disabled` | `neutral.200` | `neutral.800` | Fill of any disabled button or field, whatever its intent | Read-only content |
| `color.bg.neutral.strong.default` | `neutral.950` | `neutral.950` | The layer that dims the page behind a dialog, always with opacity.scrim | Solid surfaces, or anything holding text |
| `color.bg.action.subtle.default` | `brand.50` | `brand.950` | Selected row, option or filter | Hover; decoration |
| `color.bg.action.subtle.hover` | `brand.100` | `brand.900` | Pointer over a selected item | Unselected items |
| `color.bg.action.subtle.pressed` | `brand.200` | `brand.800` | A selected item while pressed | Unselected items |
| `color.bg.action.strong.default` | `brand.600` | `brand.500` | Primary button, checked checkbox, progress fill | Large decorative areas; more than one primary action in a view |
| `color.bg.action.strong.hover` | `brand.700` | `brand.600` | Pointer over a primary button or checked checkbox | Resting state |
| `color.bg.action.strong.pressed` | `brand.800` | `brand.700` | A primary button or checked checkbox while pressed | Resting state |
| `color.bg.info.subtle.default` | `info.100` | `info.900` | Info alert or badge | Actions or selection; use action |
| `color.bg.success.subtle.default` | `success.100` | `success.900` | Success alert or badge | Positive amounts of money by color alone |
| `color.bg.warning.subtle.default` | `warning.100` | `warning.900` | Warning alert or badge | Errors that already happened; use danger |
| `color.bg.danger.subtle.default` | `danger.100` | `danger.900` | Error alert or badge | Buttons; use bg.danger.strong |
| `color.bg.danger.strong.default` | `danger.600` | `danger.600` | Button that confirms a risky or final action | Alerts and badges |
| `color.bg.danger.strong.hover` | `danger.700` | `danger.700` | Pointer over that button | Resting state |
| `color.bg.danger.strong.pressed` | `danger.800` | `danger.800` | That button while pressed | Resting state |

### Text

| Token | Light | Dark | For | Not for |
| --- | --- | --- | --- | --- |
| `color.fg.neutral.default.default` | `neutral.900` | `neutral.50` | Headings, body text, table values | Text on bg.*.strong |
| `color.fg.neutral.default.disabled` | `neutral.500` | `neutral.500` | Text in any disabled control | Quiet text people still need to read; use fg.neutral.subtle |
| `color.fg.neutral.subtle.default` | `neutral.600` | `neutral.400` | Help text, captions, placeholders, table headers | Disabled text; main content |
| `color.fg.action.default.default` | `brand.600` | `brand.400` | Links, selected tab, text-only button | Emphasis on text that does nothing |
| `color.fg.action.default.hover` | `brand.700` | `brand.300` | Pointer over those | Resting state |
| `color.fg.action.default.pressed` | `brand.800` | `brand.200` | Those while pressed | Resting state |
| `color.fg.action.strong.default` | `neutral.0` | `neutral.0` | Text on bg.action.strong only | Text on any other background: it is white |
| `color.fg.info.default.default` | `info.700` | `info.300` | Info text, on the page or on bg.info.subtle | Links; use fg.action |
| `color.fg.success.default.default` | `success.700` | `success.300` | Success text, on the page or on bg.success.subtle | The only sign of success; add an icon or words |
| `color.fg.warning.default.default` | `warning.700` | `warning.300` | Warning text, on the page or on bg.warning.subtle | The only sign of a warning |
| `color.fg.danger.default.default` | `danger.700` | `danger.300` | Error text, on the page or on bg.danger.subtle | Text on bg.danger.strong; the only sign of an error |
| `color.fg.danger.strong.default` | `neutral.0` | `neutral.0` | Text on bg.danger.strong only | Text on any other background: it is white |

### Borders

| Token | Light | Dark | For | Not for |
| --- | --- | --- | --- | --- |
| `color.border.neutral.subtle.default` | `neutral.200` | `neutral.800` | Dividers and card, menu and dialog edges | The edge of a field, checkbox or any control: it is below 3:1 |
| `color.border.neutral.default.default` | `neutral.500` | `neutral.500` | Edge of fields, checkboxes, selects and secondary buttons | Dividers; it is too heavy |
| `color.border.neutral.default.hover` | `neutral.600` | `neutral.400` | The same edges under the pointer | Resting state |
| `color.border.neutral.default.disabled` | `neutral.300` | `neutral.700` | The same edges when disabled | Quiet dividers |
| `color.border.action.default.default` | `brand.600` | `brand.400` | Line under the selected tab, edge of a selected card | Focus; use the focus state |
| `color.border.action.default.focus` | `brand.600` | `brand.400` | Keyboard focus ring on every control, whatever its intent | Selection; decoration |
| `color.border.danger.default.default` | `danger.600` | `danger.400` | Edge of a field with an error | The only sign of an error; add error text |

### Icons

| Token | Light | Dark | For | Not for |
| --- | --- | --- | --- | --- |
| `color.icon.neutral.default.default` | `neutral.700` | `neutral.300` | Icons that carry meaning, icon buttons | Icons on bg.*.strong |
| `color.icon.neutral.default.disabled` | `neutral.500` | `neutral.500` | Icons in any disabled control | Quiet icons people still need |
| `color.icon.neutral.subtle.default` | `neutral.600` | `neutral.400` | Icons that support nearby text, such as search in a field | Icon-only buttons |
| `color.icon.action.default.default` | `brand.600` | `brand.400` | Icons in links, selected navigation, spinner | Decoration |
| `color.icon.action.default.hover` | `brand.700` | `brand.300` | Pointer over those | Resting state |
| `color.icon.action.default.pressed` | `brand.800` | `brand.200` | Those while pressed | Resting state |
| `color.icon.action.strong.default` | `neutral.0` | `neutral.0` | Icons on bg.action.strong only, such as the checkbox tick | Icons on any other background: it is white |
| `color.icon.info.default.default` | `info.600` | `info.400` | Info icon in an alert or badge | Actions |
| `color.icon.success.default.default` | `success.600` | `success.400` | Success icon in an alert or badge | Decoration |
| `color.icon.warning.default.default` | `warning.600` | `warning.400` | Warning icon in an alert or badge | Errors |
| `color.icon.danger.default.default` | `danger.600` | `danger.400` | Error icon in an alert, badge or field | Icons on bg.danger.strong |
| `color.icon.danger.strong.default` | `neutral.0` | `neutral.0` | Icons on bg.danger.strong only | Icons on any other background: it is white |

## Type

Geist, with Geist Mono for `code`. Values are px. Three values mean compact / medium / wide screens.

| Token | Weight | Size | Line height | Letter spacing | For | Not for |
| --- | --- | --- | --- | --- | --- | --- |
| `type.display.lg` | 600 | 40 / 48 / 60 | 44 / 52 / 64 | -1 / -1.25 / -1.75 | Marketing homepage headline, once per page | Product screens |
| `type.heading.lg` | 600 | 28 / 32 / 36 | 36 / 40 / 44 | -0.5 / -0.6 / -0.75 | Page title; the main number on a dashboard card | More than one title per page |
| `type.heading.md` | 600 | 22 / 24 / 24 | 28 / 32 / 32 | -0.3 / -0.35 / -0.35 | Section title, dialog title | Card titles |
| `type.heading.sm` | 600 | 18 | 24 | -0.1 | Card and alert title | Field labels |
| `type.body.lg` | 400 | 18 / 18 / 20 | 28 / 28 / 32 | 0 | Marketing intro text | Product screens |
| `type.body.md` | 400 | 16 | 24 | 0 | Default text, field text, roomier table rows | Labels on controls |
| `type.body.sm` | 400 | 14 | 20 | 0 | Help text, captions, tighter table rows | Long reading |
| `type.label.md` | 500 | 16 | 24 | 0 | Button, tab and navigation text | Paragraphs |
| `type.label.sm` | 500 | 14 | 20 | 0 | Field labels, table headers, small buttons | Paragraphs |
| `type.label.xs` | 500 | 12 | 16 | 0 | Badge text | Anything longer than two or three words |
| `type.code.md` | 400 | 14 | 20 | 0 | Account numbers, transaction IDs, keys, code (Geist Mono) | Amounts of money; use tabular figures |

- DTCG stores line height as a multiple of the font size. The source will hold that number, and the build will turn it into the px value above for React Native.
- Tabular figures are not a token: DTCG's typography type has no field for them. They become an option of the `Text` component in phase 5.
- Primitives: `core.font.family.{sans|mono}`, `core.font.weight.{regular|medium|semibold}` (400, 500, 600), and `core.font.size.{px}` for each size above.

## Spacing and size

Primitives: `core.space.{px}` with 0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128. They follow a 4 px grid, plus 2.

Three screen ranges, using Tailwind's own `md` and `xl` widths:

| Token | Value | Starts |
| --- | --- | --- |
| `breakpoint.medium` | 768 | Medium: tablets and small laptops. Below it is compact: phones |
| `breakpoint.wide` | 1280 | Wide: desktop |

| Token | Value | For | Not for |
| --- | --- | --- | --- |
| `space.inset.sm` | 8 | Padding inside badges, menu items and small controls | Cards |
| `space.inset.md` | 16 | Side padding in fields, buttons and table cells; alert padding | Page edges |
| `space.inset.lg` | 24 | Padding inside cards and dialogs | Controls |
| `space.gap.2xs` | 2 | Title to its subtitle, two lines in one table cell | Separate items; padding |
| `space.gap.xs` | 4 | Label to its field, field to its help text | Separate items |
| `space.gap.sm` | 8 | Icon to text, button to button | Fields in a form |
| `space.gap.md` | 16 | Field to field, title to its content | Sections |
| `space.gap.lg` | 24 / 24 / 32 | Card to card, group to group | Items inside a group |
| `space.page.gutter` | 16 / 32 / 48 | Left and right page edge | Padding inside components |
| `space.page.section` | 48 / 64 / 96 | Between major page sections | Inside cards |
| `space.row.roomy` | 16 | Top and bottom padding of a B2C table row: 56 px with body.md | Anything but table rows |
| `space.row.tight` | 8 | Top and bottom padding of a B2B table row: 36 px with body.sm | Anything but table rows |

Sizes point to `core.size.{px}`.

| Token | Value | For | Not for |
| --- | --- | --- | --- |
| `size.control.sm` | 32 | Small button or icon button in dense desktop areas | A touch target on its own; extend it to size.target.touch |
| `size.control.md` | 48 | Default height of buttons, fields and selects | Table row actions |
| `size.target.touch` | 48 | Minimum touch area on iOS and Android, even when the control looks smaller | Visible size |
| `size.icon.sm` | 16 | Icon beside small text and in badges | Icon buttons |
| `size.icon.md` | 20 | Default icon, checkbox | Empty states |
| `size.icon.lg` | 24 | Navigation icons, alert icons | Dense tables |
| `size.page.max` | 1280 | Widest the page content gets | Reading text |
| `size.text.max` | 640 | Widest a paragraph gets | Tables |

48 covers both platform minimums: Apple asks for 44 pt and Android for 48 dp. WCAG 2.5.8 asks for 24 px.

## Shape and opacity

Primitives: `core.radius.{px}`, `core.stroke.{px}` and `core.opacity.60`.

| Token | Value | For | Not for |
| --- | --- | --- | --- |
| `radius.sm` | 4 | Checkbox, skeleton line | Cards |
| `radius.md` | 8 | Buttons, fields, selects, alerts | Page sections |
| `radius.lg` | 12 | Cards, dialogs, menus | Controls |
| `radius.full` | 999 | Badges, progress bars | Buttons |
| `stroke.default` | 1 | Every normal border and divider | Focus |
| `stroke.strong` | 2 | Focus ring, line under the selected tab | Card edges |
| `stroke.gap` | 2 | Space between a control and its focus ring, so the ring shows on any fill | Layout spacing |
| `opacity.scrim` | 0.6 | With bg.neutral.strong, dims the page behind a dialog | Disabled controls; they have their own colors |

## Shadow

Only for things that float. Format: x, y, blur, spread, then the opacity of `neutral.950` (light) or `neutral.1000` (dark). In dark mode a border does most of the work, because shadows barely show.

| Token | Light | Dark | For | Not for |
| --- | --- | --- | --- | --- |
| `shadow.raised` | 0 4 12 0 at 10% | 0 4 12 0 at 40% | Open select menu | Cards; they use a border |
| `shadow.overlay` | 0 16 40 0 at 16% | 0 16 40 0 at 56% | Dialog | Anything that does not float |

React Native's `boxShadow` draws these on iOS and Android 9 and later. Older Android shows no shadow, and the border still marks the edge.

## Contrast

Every allowed pair, in both themes: 196 pairs, 392 checks, 0 failures. The tightest are 4.66:1 in light (`fg.neutral.subtle.default` on `bg.action.subtle.pressed`, needs 4.5:1) and 4.66:1 in dark (`fg.action.default.default` on `bg.action.subtle.pressed`, needs 4.5:1). A pair that isn't listed is not allowed.

Not held to a minimum: disabled controls, which WCAG exempts, and `color.border.neutral.subtle` (decision 2).

Contrast doesn't cover color blindness. In a simulation of green-blind vision, the dark theme's success and danger icons look nearly the same, and info moves closer to action. So the approved rule stands: status always has words or a distinct icon.

<details>
<summary>All 196 pairs</summary>

| Foreground | Background | Needs | Light | Dark |
| --- | --- | --- | --- | --- |
| `fg.neutral.default.default` | `bg.neutral.default.default` | 4.5:1 | 16.43 | 17.76 |
| `fg.neutral.default.default` | `bg.neutral.default.hover` | 4.5:1 | 14.58 | 15.63 |
| `fg.neutral.default.default` | `bg.neutral.default.pressed` | 4.5:1 | 12.73 | 12.49 |
| `fg.neutral.default.default` | `bg.neutral.subtle.default` | 4.5:1 | 14.58 | 15.63 |
| `fg.neutral.default.default` | `bg.action.subtle.default` | 4.5:1 | 15.27 | 16.05 |
| `fg.neutral.default.default` | `bg.action.subtle.hover` | 4.5:1 | 13.92 | 13.76 |
| `fg.neutral.default.default` | `bg.action.subtle.pressed` | 4.5:1 | 11.71 | 11.36 |
| `fg.neutral.default.default` | `bg.info.subtle.default` | 4.5:1 | 14.07 | 13.25 |
| `fg.neutral.default.default` | `bg.success.subtle.default` | 4.5:1 | 14.14 | 13.11 |
| `fg.neutral.default.default` | `bg.warning.subtle.default` | 4.5:1 | 13.93 | 13.53 |
| `fg.neutral.default.default` | `bg.danger.subtle.default` | 4.5:1 | 13.84 | 14.03 |
| `fg.neutral.subtle.default` | `bg.neutral.default.default` | 4.5:1 | 6.54 | 7.53 |
| `fg.neutral.subtle.default` | `bg.neutral.default.hover` | 4.5:1 | 5.80 | 6.62 |
| `fg.neutral.subtle.default` | `bg.neutral.default.pressed` | 4.5:1 | 5.06 | 5.29 |
| `fg.neutral.subtle.default` | `bg.neutral.subtle.default` | 4.5:1 | 5.80 | 6.62 |
| `fg.neutral.subtle.default` | `bg.action.subtle.default` | 4.5:1 | 6.07 | 6.80 |
| `fg.neutral.subtle.default` | `bg.action.subtle.hover` | 4.5:1 | 5.54 | 5.83 |
| `fg.neutral.subtle.default` | `bg.action.subtle.pressed` | 4.5:1 | 4.66 | 4.81 |
| `fg.neutral.subtle.default` | `bg.info.subtle.default` | 4.5:1 | 5.60 | 5.62 |
| `fg.neutral.subtle.default` | `bg.success.subtle.default` | 4.5:1 | 5.62 | 5.56 |
| `fg.neutral.subtle.default` | `bg.warning.subtle.default` | 4.5:1 | 5.54 | 5.73 |
| `fg.neutral.subtle.default` | `bg.danger.subtle.default` | 4.5:1 | 5.51 | 5.95 |
| `fg.action.default.default` | `bg.neutral.default.default` | 4.5:1 | 7.17 | 7.28 |
| `fg.action.default.default` | `bg.neutral.default.hover` | 4.5:1 | 6.36 | 6.41 |
| `fg.action.default.default` | `bg.neutral.default.pressed` | 4.5:1 | 5.55 | 5.12 |
| `fg.action.default.default` | `bg.neutral.subtle.default` | 4.5:1 | 6.36 | 6.41 |
| `fg.action.default.default` | `bg.action.subtle.default` | 4.5:1 | 6.66 | 6.58 |
| `fg.action.default.default` | `bg.action.subtle.hover` | 4.5:1 | 6.07 | 5.64 |
| `fg.action.default.default` | `bg.action.subtle.pressed` | 4.5:1 | 5.11 | 4.66 |
| `fg.action.default.default` | `bg.info.subtle.default` | 4.5:1 | 6.14 | 5.43 |
| `fg.action.default.default` | `bg.success.subtle.default` | 4.5:1 | 6.17 | 5.38 |
| `fg.action.default.default` | `bg.warning.subtle.default` | 4.5:1 | 6.07 | 5.55 |
| `fg.action.default.default` | `bg.danger.subtle.default` | 4.5:1 | 6.04 | 5.75 |
| `fg.action.default.hover` | `bg.neutral.default.default` | 4.5:1 | 9.10 | 10.50 |
| `fg.action.default.hover` | `bg.neutral.default.hover` | 4.5:1 | 8.07 | 9.24 |
| `fg.action.default.hover` | `bg.neutral.default.pressed` | 4.5:1 | 7.05 | 7.39 |
| `fg.action.default.hover` | `bg.neutral.subtle.default` | 4.5:1 | 8.07 | 9.24 |
| `fg.action.default.hover` | `bg.action.subtle.default` | 4.5:1 | 8.46 | 9.49 |
| `fg.action.default.hover` | `bg.action.subtle.hover` | 4.5:1 | 7.71 | 8.14 |
| `fg.action.default.hover` | `bg.action.subtle.pressed` | 4.5:1 | 6.49 | 6.72 |
| `fg.action.default.hover` | `bg.info.subtle.default` | 4.5:1 | 7.79 | 7.84 |
| `fg.action.default.hover` | `bg.success.subtle.default` | 4.5:1 | 7.83 | 7.76 |
| `fg.action.default.hover` | `bg.warning.subtle.default` | 4.5:1 | 7.72 | 8.00 |
| `fg.action.default.hover` | `bg.danger.subtle.default` | 4.5:1 | 7.67 | 8.30 |
| `fg.action.default.pressed` | `bg.neutral.default.default` | 4.5:1 | 11.94 | 13.31 |
| `fg.action.default.pressed` | `bg.neutral.default.hover` | 4.5:1 | 10.59 | 11.71 |
| `fg.action.default.pressed` | `bg.neutral.default.pressed` | 4.5:1 | 9.25 | 9.36 |
| `fg.action.default.pressed` | `bg.neutral.subtle.default` | 4.5:1 | 10.59 | 11.71 |
| `fg.action.default.pressed` | `bg.action.subtle.default` | 4.5:1 | 11.09 | 12.03 |
| `fg.action.default.pressed` | `bg.action.subtle.hover` | 4.5:1 | 10.12 | 10.31 |
| `fg.action.default.pressed` | `bg.action.subtle.pressed` | 4.5:1 | 8.51 | 8.51 |
| `fg.action.default.pressed` | `bg.info.subtle.default` | 4.5:1 | 10.22 | 9.93 |
| `fg.action.default.pressed` | `bg.success.subtle.default` | 4.5:1 | 10.27 | 9.83 |
| `fg.action.default.pressed` | `bg.warning.subtle.default` | 4.5:1 | 10.12 | 10.14 |
| `fg.action.default.pressed` | `bg.danger.subtle.default` | 4.5:1 | 10.06 | 10.51 |
| `fg.action.strong.default` | `bg.action.strong.default` | 4.5:1 | 7.17 | 4.67 |
| `fg.danger.strong.default` | `bg.danger.strong.default` | 4.5:1 | 6.10 | 6.10 |
| `icon.action.strong.default` | `bg.action.strong.default` | 3:1 | 7.17 | 4.67 |
| `icon.danger.strong.default` | `bg.danger.strong.default` | 3:1 | 6.10 | 6.10 |
| `icon.action.default.default` | `bg.neutral.default.default` | 3:1 | 7.17 | 7.28 |
| `icon.action.default.default` | `bg.neutral.default.hover` | 3:1 | 6.36 | 6.41 |
| `icon.action.default.default` | `bg.neutral.default.pressed` | 3:1 | 5.55 | 5.12 |
| `icon.action.default.default` | `bg.neutral.subtle.default` | 3:1 | 6.36 | 6.41 |
| `icon.action.default.default` | `bg.action.subtle.default` | 3:1 | 6.66 | 6.58 |
| `icon.action.default.default` | `bg.action.subtle.hover` | 3:1 | 6.07 | 5.64 |
| `icon.action.default.default` | `bg.action.subtle.pressed` | 3:1 | 5.11 | 4.66 |
| `fg.action.strong.default` | `bg.action.strong.hover` | 4.5:1 | 9.10 | 7.17 |
| `fg.danger.strong.default` | `bg.danger.strong.hover` | 4.5:1 | 8.52 | 8.52 |
| `icon.action.strong.default` | `bg.action.strong.hover` | 3:1 | 9.10 | 7.17 |
| `icon.danger.strong.default` | `bg.danger.strong.hover` | 3:1 | 8.52 | 8.52 |
| `icon.action.default.hover` | `bg.neutral.default.default` | 3:1 | 9.10 | 10.50 |
| `icon.action.default.hover` | `bg.neutral.default.hover` | 3:1 | 8.07 | 9.24 |
| `icon.action.default.hover` | `bg.neutral.default.pressed` | 3:1 | 7.05 | 7.39 |
| `icon.action.default.hover` | `bg.neutral.subtle.default` | 3:1 | 8.07 | 9.24 |
| `icon.action.default.hover` | `bg.action.subtle.default` | 3:1 | 8.46 | 9.49 |
| `icon.action.default.hover` | `bg.action.subtle.hover` | 3:1 | 7.71 | 8.14 |
| `icon.action.default.hover` | `bg.action.subtle.pressed` | 3:1 | 6.49 | 6.72 |
| `fg.action.strong.default` | `bg.action.strong.pressed` | 4.5:1 | 11.94 | 9.10 |
| `fg.danger.strong.default` | `bg.danger.strong.pressed` | 4.5:1 | 11.22 | 11.22 |
| `icon.action.strong.default` | `bg.action.strong.pressed` | 3:1 | 11.94 | 9.10 |
| `icon.danger.strong.default` | `bg.danger.strong.pressed` | 3:1 | 11.22 | 11.22 |
| `icon.action.default.pressed` | `bg.neutral.default.default` | 3:1 | 11.94 | 13.31 |
| `icon.action.default.pressed` | `bg.neutral.default.hover` | 3:1 | 10.59 | 11.71 |
| `icon.action.default.pressed` | `bg.neutral.default.pressed` | 3:1 | 9.25 | 9.36 |
| `icon.action.default.pressed` | `bg.neutral.subtle.default` | 3:1 | 10.59 | 11.71 |
| `icon.action.default.pressed` | `bg.action.subtle.default` | 3:1 | 11.09 | 12.03 |
| `icon.action.default.pressed` | `bg.action.subtle.hover` | 3:1 | 10.12 | 10.31 |
| `icon.action.default.pressed` | `bg.action.subtle.pressed` | 3:1 | 8.51 | 8.51 |
| `fg.info.default.default` | `bg.neutral.default.default` | 4.5:1 | 7.58 | 10.88 |
| `fg.info.default.default` | `bg.neutral.default.hover` | 4.5:1 | 6.73 | 9.58 |
| `fg.info.default.default` | `bg.neutral.default.pressed` | 4.5:1 | 5.87 | 7.66 |
| `fg.info.default.default` | `bg.neutral.subtle.default` | 4.5:1 | 6.73 | 9.58 |
| `fg.info.default.default` | `bg.action.subtle.default` | 4.5:1 | 7.04 | 9.84 |
| `fg.info.default.default` | `bg.action.subtle.hover` | 4.5:1 | 6.42 | 8.44 |
| `fg.info.default.default` | `bg.action.subtle.pressed` | 4.5:1 | 5.40 | 6.96 |
| `fg.info.default.default` | `bg.info.subtle.default` | 4.5:1 | 6.49 | 8.12 |
| `icon.info.default.default` | `bg.neutral.default.default` | 3:1 | 5.34 | 8.04 |
| `icon.info.default.default` | `bg.neutral.default.hover` | 3:1 | 4.73 | 7.07 |
| `icon.info.default.default` | `bg.neutral.default.pressed` | 3:1 | 4.13 | 5.65 |
| `icon.info.default.default` | `bg.neutral.subtle.default` | 3:1 | 4.73 | 7.07 |
| `icon.info.default.default` | `bg.action.subtle.default` | 3:1 | 4.96 | 7.26 |
| `icon.info.default.default` | `bg.action.subtle.hover` | 3:1 | 4.52 | 6.23 |
| `icon.info.default.default` | `bg.action.subtle.pressed` | 3:1 | 3.80 | 5.14 |
| `icon.info.default.default` | `bg.info.subtle.default` | 3:1 | 4.57 | 6.00 |
| `fg.success.default.default` | `bg.neutral.default.default` | 4.5:1 | 7.33 | 11.12 |
| `fg.success.default.default` | `bg.neutral.default.hover` | 4.5:1 | 6.50 | 9.78 |
| `fg.success.default.default` | `bg.neutral.default.pressed` | 4.5:1 | 5.68 | 7.82 |
| `fg.success.default.default` | `bg.neutral.subtle.default` | 4.5:1 | 6.50 | 9.78 |
| `fg.success.default.default` | `bg.action.subtle.default` | 4.5:1 | 6.81 | 10.05 |
| `fg.success.default.default` | `bg.action.subtle.hover` | 4.5:1 | 6.21 | 8.62 |
| `fg.success.default.default` | `bg.action.subtle.pressed` | 4.5:1 | 5.22 | 7.11 |
| `fg.success.default.default` | `bg.success.subtle.default` | 4.5:1 | 6.30 | 8.21 |
| `icon.success.default.default` | `bg.neutral.default.default` | 3:1 | 5.18 | 8.27 |
| `icon.success.default.default` | `bg.neutral.default.hover` | 3:1 | 4.59 | 7.28 |
| `icon.success.default.default` | `bg.neutral.default.pressed` | 3:1 | 4.01 | 5.82 |
| `icon.success.default.default` | `bg.neutral.subtle.default` | 3:1 | 4.59 | 7.28 |
| `icon.success.default.default` | `bg.action.subtle.default` | 3:1 | 4.81 | 7.48 |
| `icon.success.default.default` | `bg.action.subtle.hover` | 3:1 | 4.39 | 6.41 |
| `icon.success.default.default` | `bg.action.subtle.pressed` | 3:1 | 3.69 | 5.29 |
| `icon.success.default.default` | `bg.success.subtle.default` | 3:1 | 4.45 | 6.11 |
| `fg.warning.default.default` | `bg.neutral.default.default` | 4.5:1 | 7.98 | 10.53 |
| `fg.warning.default.default` | `bg.neutral.default.hover` | 4.5:1 | 7.08 | 9.27 |
| `fg.warning.default.default` | `bg.neutral.default.pressed` | 4.5:1 | 6.18 | 7.41 |
| `fg.warning.default.default` | `bg.neutral.subtle.default` | 4.5:1 | 7.08 | 9.27 |
| `fg.warning.default.default` | `bg.action.subtle.default` | 4.5:1 | 7.42 | 9.52 |
| `fg.warning.default.default` | `bg.action.subtle.hover` | 4.5:1 | 6.76 | 8.16 |
| `fg.warning.default.default` | `bg.action.subtle.pressed` | 4.5:1 | 5.69 | 6.74 |
| `fg.warning.default.default` | `bg.warning.subtle.default` | 4.5:1 | 6.77 | 8.02 |
| `icon.warning.default.default` | `bg.neutral.default.default` | 3:1 | 5.68 | 7.61 |
| `icon.warning.default.default` | `bg.neutral.default.hover` | 3:1 | 5.03 | 6.70 |
| `icon.warning.default.default` | `bg.neutral.default.pressed` | 3:1 | 4.40 | 5.35 |
| `icon.warning.default.default` | `bg.neutral.subtle.default` | 3:1 | 5.03 | 6.70 |
| `icon.warning.default.default` | `bg.action.subtle.default` | 3:1 | 5.27 | 6.88 |
| `icon.warning.default.default` | `bg.action.subtle.hover` | 3:1 | 4.81 | 5.90 |
| `icon.warning.default.default` | `bg.action.subtle.pressed` | 3:1 | 4.04 | 4.87 |
| `icon.warning.default.default` | `bg.warning.subtle.default` | 3:1 | 4.81 | 5.80 |
| `fg.danger.default.default` | `bg.neutral.default.default` | 4.5:1 | 8.52 | 10.32 |
| `fg.danger.default.default` | `bg.neutral.default.hover` | 4.5:1 | 7.56 | 9.08 |
| `fg.danger.default.default` | `bg.neutral.default.pressed` | 4.5:1 | 6.60 | 7.26 |
| `fg.danger.default.default` | `bg.neutral.subtle.default` | 4.5:1 | 7.56 | 9.08 |
| `fg.danger.default.default` | `bg.action.subtle.default` | 4.5:1 | 7.92 | 9.33 |
| `fg.danger.default.default` | `bg.action.subtle.hover` | 4.5:1 | 7.22 | 8.00 |
| `fg.danger.default.default` | `bg.action.subtle.pressed` | 4.5:1 | 6.07 | 6.60 |
| `fg.danger.default.default` | `bg.danger.subtle.default` | 4.5:1 | 7.18 | 8.15 |
| `icon.danger.default.default` | `bg.neutral.default.default` | 3:1 | 6.10 | 7.27 |
| `icon.danger.default.default` | `bg.neutral.default.hover` | 3:1 | 5.41 | 6.40 |
| `icon.danger.default.default` | `bg.neutral.default.pressed` | 3:1 | 4.72 | 5.11 |
| `icon.danger.default.default` | `bg.neutral.subtle.default` | 3:1 | 5.41 | 6.40 |
| `icon.danger.default.default` | `bg.action.subtle.default` | 3:1 | 5.67 | 6.57 |
| `icon.danger.default.default` | `bg.action.subtle.hover` | 3:1 | 5.17 | 5.64 |
| `icon.danger.default.default` | `bg.action.subtle.pressed` | 3:1 | 4.35 | 4.65 |
| `icon.danger.default.default` | `bg.danger.subtle.default` | 3:1 | 5.14 | 5.75 |
| `icon.neutral.default.default` | `bg.neutral.default.default` | 3:1 | 9.23 | 11.78 |
| `icon.neutral.default.default` | `bg.neutral.default.hover` | 3:1 | 8.19 | 10.37 |
| `icon.neutral.default.default` | `bg.neutral.default.pressed` | 3:1 | 7.15 | 8.29 |
| `icon.neutral.default.default` | `bg.neutral.subtle.default` | 3:1 | 8.19 | 10.37 |
| `icon.neutral.default.default` | `bg.action.subtle.default` | 3:1 | 8.58 | 10.65 |
| `icon.neutral.default.default` | `bg.action.subtle.hover` | 3:1 | 7.82 | 9.13 |
| `icon.neutral.default.default` | `bg.action.subtle.pressed` | 3:1 | 6.58 | 7.53 |
| `icon.neutral.default.default` | `bg.info.subtle.default` | 3:1 | 7.90 | 8.79 |
| `icon.neutral.default.default` | `bg.success.subtle.default` | 3:1 | 7.94 | 8.70 |
| `icon.neutral.default.default` | `bg.warning.subtle.default` | 3:1 | 7.83 | 8.98 |
| `icon.neutral.default.default` | `bg.danger.subtle.default` | 3:1 | 7.78 | 9.31 |
| `icon.neutral.subtle.default` | `bg.neutral.default.default` | 3:1 | 6.54 | 7.53 |
| `icon.neutral.subtle.default` | `bg.neutral.default.hover` | 3:1 | 5.80 | 6.62 |
| `icon.neutral.subtle.default` | `bg.neutral.default.pressed` | 3:1 | 5.06 | 5.29 |
| `icon.neutral.subtle.default` | `bg.neutral.subtle.default` | 3:1 | 5.80 | 6.62 |
| `icon.neutral.subtle.default` | `bg.action.subtle.default` | 3:1 | 6.07 | 6.80 |
| `icon.neutral.subtle.default` | `bg.action.subtle.hover` | 3:1 | 5.54 | 5.83 |
| `icon.neutral.subtle.default` | `bg.action.subtle.pressed` | 3:1 | 4.66 | 4.81 |
| `icon.neutral.subtle.default` | `bg.info.subtle.default` | 3:1 | 5.60 | 5.62 |
| `icon.neutral.subtle.default` | `bg.success.subtle.default` | 3:1 | 5.62 | 5.56 |
| `icon.neutral.subtle.default` | `bg.warning.subtle.default` | 3:1 | 5.54 | 5.73 |
| `icon.neutral.subtle.default` | `bg.danger.subtle.default` | 3:1 | 5.51 | 5.95 |
| `border.neutral.default.default` | `bg.neutral.default.default` | 3:1 | 3.87 | 4.82 |
| `border.neutral.default.default` | `bg.neutral.subtle.default` | 3:1 | 3.43 | 4.25 |
| `border.neutral.default.hover` | `bg.neutral.default.default` | 3:1 | 6.54 | 7.53 |
| `border.neutral.default.hover` | `bg.neutral.subtle.default` | 3:1 | 5.80 | 6.62 |
| `border.action.default.default` | `bg.neutral.default.default` | 3:1 | 7.17 | 7.28 |
| `border.action.default.default` | `bg.neutral.subtle.default` | 3:1 | 6.36 | 6.41 |
| `border.danger.default.default` | `bg.neutral.default.default` | 3:1 | 6.10 | 7.27 |
| `border.danger.default.default` | `bg.neutral.subtle.default` | 3:1 | 5.41 | 6.40 |
| `border.neutral.default.default` | `bg.action.subtle.default` | 3:1 | 3.60 | 4.36 |
| `border.action.default.focus` | `bg.neutral.default.default` | 3:1 | 7.17 | 7.28 |
| `border.action.default.focus` | `bg.neutral.default.hover` | 3:1 | 6.36 | 6.41 |
| `border.action.default.focus` | `bg.neutral.default.pressed` | 3:1 | 5.55 | 5.12 |
| `border.action.default.focus` | `bg.neutral.subtle.default` | 3:1 | 6.36 | 6.41 |
| `border.action.default.focus` | `bg.action.subtle.default` | 3:1 | 6.66 | 6.58 |
| `border.action.default.focus` | `bg.action.subtle.hover` | 3:1 | 6.07 | 5.64 |
| `border.action.default.focus` | `bg.action.subtle.pressed` | 3:1 | 5.11 | 4.66 |
| `border.action.default.focus` | `bg.info.subtle.default` | 3:1 | 6.14 | 5.43 |
| `border.action.default.focus` | `bg.success.subtle.default` | 3:1 | 6.17 | 5.38 |
| `border.action.default.focus` | `bg.warning.subtle.default` | 3:1 | 6.07 | 5.55 |
| `border.action.default.focus` | `bg.danger.subtle.default` | 3:1 | 6.04 | 5.75 |
| `bg.action.strong.default` | `bg.neutral.default.default` | 3:1 | 7.17 | 4.00 |
| `bg.action.strong.default` | `bg.neutral.subtle.default` | 3:1 | 6.36 | 3.52 |

</details>

## Left out for now

- **Motion.** Only `Spinner`, `Skeleton` and `ProgressBar` move. Propose durations with their specs in phase 5.
- **Charts, solid info/success/warning fills, extra dark surface levels.** No approved component needs them.

## Checked and not checked

Checked on 2026-12-23:

- Contrast: calculated with the WCAG formula from the hex values in this file.
- [DTCG format](https://w3c.github.io/cg-reports/design-tokens/CG-FINAL-format-20251028/) and [color](https://w3c.github.io/cg-reports/design-tokens/CG-FINAL-color-20251028/) modules, 2025.10: naming, typography, shadow and sRGB values.
- [Tailwind theme variables](https://tailwindcss.com/docs/theme): breakpoints. [React Native `boxShadow`](https://reactnative.dev/docs/view-style-props): platform limits.
- Target sizes: [WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/understanding/target-size-minimum.html), [Apple](https://developer.apple.com/design/human-interface-guidelines/buttons), [Android](https://support.google.com/accessibility/android/answer/7101858). [WCAG 1.4.11](https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html): read in its WCAG 2.1 version.

Settled in phase 3:

- **Screen ranges:** Uniwind ignores them on CSS variables on iOS and Android, so each class holds its own ranges. The iOS and Android bundles contain the right values; a real device is still unchecked.
- **Class names:** each token gets its own class, such as `bg-action-strong`, through Tailwind's documented `@utility`.
- **Shadows:** in the bundles for all three platforms; a real device is still unchecked.
