# Foundations

Phase 1 inputs for the design system. Status: **approved on 2026-12-23** by merging PR 1. That covers the items marked **Proposed**.

This file records what the tokens must express. It sets no token values or token names; those are phase 2.

## Product

| | |
| --- | --- |
| Type | Finance and security product with heavy data, as a site and an app |
| Platforms | Responsive web, iOS, Android |
| Key screens | Onboarding, dashboard, details page, processing/loading, marketing homepage, product discovery/browsing |
| Audience | B2B and B2C. When a choice suits one and not the other, B2B leads, because dense data is the harder case. |

## Brand inputs

### Tone

Trustworthy, simple, clean. Never visually heavy.

What that means for design decisions (**Proposed**):

- Most of every screen is neutral. The brand color marks what people can act on, not decoration.
- Separate content with space first, then a thin border. Use shadow only for things that float, such as a dialog.
- Status is never shown by color alone. It always has text or an icon too.

### Color

Baseline: `#0047AB`, chosen on 2026-12-24. It replaces `#5341C5`, the phase 1 color that phase 2 started from.

| Pair | Contrast | Result |
| --- | --- | --- |
| `#0047AB` on white, or white on `#0047AB` | 8.44:1 | Passes for body text, buttons, icons and borders |
| `#0047AB` on black | 2.49:1 | Fails, even for icons and borders (3:1) |
| `#0047AB` on a sample dark surface, `#121212` | 2.22:1 | Fails, even for icons and borders (3:1) |

Consequences for phase 2:

- **Light theme:** the baseline works as is for the `action` intent.
- **Dark theme:** the baseline can't be text, an icon or a border on a dark surface, so those use a lighter step from the same palette. The main button keeps the baseline, as an approved exception to 3:1 (2026-12-24).
- **Info:** the baseline is blue, so a blue `info` color could be mistaken for `action`. Pick an `info` hue that is clearly different and check the two side by side.

### Typefaces

- **Geist Sans** for all interface and marketing text.
- **Geist Mono**, **Proposed**, only for strings people compare or copy character by character: account numbers, transaction IDs, keys, code.
- **Numbers in tables and totals** use Geist Sans with tabular figures, so digits line up in columns. They are not the default: Geist's normal digits have different widths. The font files include the tabular feature (`tnum`).
- **Weights**, **Proposed**: 400, 500 and 600. React Native needs one font file per weight, so each extra weight adds download size.

License: SIL Open Font License 1.1, which allows use on web, iOS and Android. `@expo-google-fonts/geist` and `@expo-google-fonts/geist-mono` ship a separate `.ttf` for each weight.

### Density

Spacious and intuitive, with one exception for data.

Use one spacing scale with generous defaults everywhere. Only table rows vary, with two densities:

- **Roomier rows** for B2C, where people check a few items at a time.
- **Tighter rows** for B2B, where people compare many rows all day.

The area around the table stays spacious in both. There is no separate B2B theme or component set, and no density setting for other components.

Why: a fully spacious table shows too few rows to compare. A density setting on every component would double the design and testing work.

## Accessibility

Target: **WCAG 2.2 AA**, confirmed.

Beyond the contrast rules in [CLAUDE.md](../CLAUDE.md), these criteria affect the first screens most:

| Criterion | Where it matters |
| --- | --- |
| 2.5.8 Target size: at least 24 by 24 CSS px, with exceptions | Table row actions, icon buttons |
| 2.4.11 Focus not fully hidden | Sticky headers over tables and long pages |
| 3.3.7 Don't ask for the same information twice | Onboarding |
| 3.3.8 Sign-in without a memory or puzzle test: allow paste and password managers | Onboarding |
| 4.1.3 Announce status changes to screen readers | Processing/loading |

## Marketing homepage

**Proposed:** build it with the same components in Expo, and turn on Expo Router's static rendering when the product app is created. Expo's docs require static rendering for search engine optimization, and it outputs an HTML file per route. A second web stack would mean a second set of components, which the project has ruled out.

Nothing changes now. The playground doesn't use Expo Router and isn't meant to be indexed.

## First component list

Every name below is approved. Each component gets a spec in phase 5 before any code.

On = onboarding, Da = dashboard, De = details, Pr = processing/loading, Ma = marketing homepage, Br = discovery/browsing.

| Component | For | On | Da | De | Pr | Ma | Br |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Basic pieces** | | | | | | | |
| `Text` | All type, including tabular numbers | ● | ● | ● | ● | ● | ● |
| `Icon` | Icons at set sizes | ● | ● | ● | ● | ● | ● |
| `Badge` | Short status label | | ● | ● | | | ● |
| `Spinner` | Short wait, unknown length | ● | ● | | ● | | |
| `ProgressBar` | Wait or task with known progress | ● | | | ● | | |
| `Skeleton` | Placeholder while content loads | | ● | ● | ● | | ● |
| **Controls** | | | | | | | |
| `Button` | Actions | ● | ● | ● | ● | ● | ● |
| `IconButton` | Action with an icon only, always labelled | | ● | ● | | ● | ● |
| `Link` | Navigation inside content | ● | ● | ● | | ● | ● |
| `TextField` | Text entry with label, help and error; also search | ● | | | | | ● |
| `Checkbox` | Consent, multiple choice, filters | ● | | | | | ● |
| `Select` | One choice from a list | ● | ● | | | | ● |
| `Tabs` | Switch views on one page | | ● | ● | | | |
| **Composites** | | | | | | | |
| `Card` | Grouped content, e.g. `Card.Header` | | ● | ● | | ● | ● |
| `Alert` | Message in the page: info, success, warning, danger | ● | ● | ● | ● | | |
| `Dialog` | Confirm a risky or final action | | | ● | | | |
| `Table` | Rows of data to scan and compare, in two row densities | | ● | ● | | | |
| `NavBar` | Main navigation | | ● | ● | | ● | ● |

18 components. Build order is basic pieces, then controls, then composites.

### Left out for now

- **Charts.** A finance dashboard will probably need them, but the type depends on which numbers it shows. Decide when the dashboard content is known.
- **Marketing sections** such as a hero. Compose them from `Text`, `Button` and `Card`.
- **Toast, tooltip, date picker, pagination.** No listed screen clearly needs them yet.

## Open questions

This doesn't block phase 2.

1. What are the main numbers on the dashboard? This decides whether charts join the list.

## Checked and not checked

Checked on 2026-12-23:

- Contrast ratios: calculated with the WCAG formula.
- Geist: license, weights and digit widths read from the font packages (`@expo-google-fonts/geist` 0.4.2, `@expo-google-fonts/geist-mono` 0.4.3).
- Figma: `Geist` and `Geist Mono` are available in the library file in the proposed weights (Regular, Medium, SemiBold).
- [WCAG 2.2 changes](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/) and [Expo static rendering](https://docs.expo.dev/router/web/static-rendering/): read in the current docs. 4.1.3 comes from WCAG 2.1 and was not re-read.

Unverified:

- Tabular figures on real iOS and Android devices. React Native documents `fontVariant: ['tabular-nums']`, but test it with the first component.
