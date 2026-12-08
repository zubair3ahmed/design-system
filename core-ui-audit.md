# Core UI design system audit

**Audited 8 December 2026**

- **Figma:** `Downloads/Figma-backups/Core UI — Design System.fig`, exported 29 October 2026 (UTC).
- **Code:** the `core-ui-design-system-4a51f803…` export inside `AL-Saada Healthcare RTL design (3)/_ds/`.

## Summary

**Reviewed:** 22 component sets (243 variants), 16 icons, 287 variables, and the 26 components in the code export.

**Score: 61/100.** This is a judgment, not a computed metric. Colour, radius and text-style binding are excellent. Two broken components, inaccessible form controls in code, and drift between Figma and code pull the score down.

**What works**

- Inside components, 100% of solid fills (737), strokes (172), radii (272) and text layers (370) use a variable or style. All 23 icon paints are bound.
- No component binds a primitive colour directly.
- All 22 variant matrices are complete, and every set has a usage description.
- The code export has no references to undefined CSS variables.

## Critical

| # | Issue | Where | Fix |
|---|---|---|---|
| 1 | All variants are locked to **10px tall** while their content is about 90–110px | Figma: Input (10 variants), Alert (8 variants) | Set height to Hug |
| 2 | Checkbox, Radio and Toggle render **no native input**, so they can't be used by keyboard or announced by a screen reader | Code | Use real `input` elements, visually styled |
| 3 | Input removes the focus outline, and focus styling appears only if you pass `state="focused"` | Code: Input | Style `:focus-visible` |
| 4 | Input and Select labels are plain `span`s, not tied to their control | Code | Use `label` with `htmlFor` |
| 5 | Modal has no dialog role or Escape handling, and the bundle has no ARIA attributes at all | Code | Add dialog semantics and focus management |
| 6 | Figma's Dev Mode names don't exist in code: **104 of 128** code-syntax names are missing (Figma says `--color-bg-primary`, CSS defines `--surface-primary`). Only spacing and radius match | Figma ↔ code | Pick one naming scheme and apply it to both |

## Naming consistency

| Issue | Where | Recommendation |
|---|---|---|
| Ramp is `blue/*` in Figma, but its code syntax says `--color-indigo-*` | Primitives | Rename to blue |
| **Brand focus ring is indigo `#444CE7`**, not brand blue `#1570EF`. Code uses blue | `Focus ring/Brand` | Rebind to brand blue |
| One idea, three words: Selected, Active, Current | Tag, Tabs, Nav, Breadcrumbs, Pagination | Use Selected for choices, Current for location |
| Boolean-like axes differ: `Off/On`, `Unchecked/Checked`, `Unselected/Selected` | Toggle, Checkbox, Radio | Align the pattern |
| Destructive is a Hierarchy in one place and a State in another | Button, Menu item | Make it a separate tone property |
| Stutter and mixed meaning: `text/text-on-dark`; `secondary` used to mean "subtle" | Semantic tokens | Rename to `text/on-dark`, `*-subtle` |
| 12 groups of tokens with identical Light and Dark values (34 tokens) | e.g. `text/disabled`, `text/placeholder`, `text/neutral-placeholder` | Merge those that aren't deliberately separate |

## Token coverage

| Category | Defined | Problem |
|---|---|---|
| Colour | 67 primitives, 90 semantic | 35 semantic tokens are bound by nothing and aliased by nothing |
| Component tokens | 44 | **No Figma node binds any of them**, although code reads some (Input, for example) |
| Spacing | 15 | 967 of 1,160 values bound (83%). The other 193 (mostly 2px and 8px) already have matching tokens |
| Radius | 9 | Fully bound |
| Typography | 33 variables, 27 text styles in use | Text styles bind **no** variables |
| Device | 29 | Nothing in this file binds them |
| Code syntax | 128 of 287 set | Missing on all typography, component and device variables, and 45 semantic tokens |
| Code literals | — | About 200 hardcoded padding, gap, radius and font-size values |

**Figma and code disagree on values**

- **Line height:** Display 2xl is 110% (about 79px) in the Figma style, but 90px in the variable and in CSS.
- **Dark `surface/primary`:** 56% opacity in Figma, solid `gray-950` in CSS. Figma uses it as the background of Modal, Card, Tooltip and menu items, so content behind can show through in dark mode.
- **Modal surface:** Figma binds `surface/primary`; code uses `surface/elevated`.

**Broken values (not used by components yet)**

- In Light mode, `surface/action/primary-disabled` and `text/action-primary-disabled` are the same solid blue as the enabled state.
- `primary/transparent` and `primary/transparent-dark` are fully opaque.

## Contrast

**In use today**

| Pair | Mode | Ratio | Needs | Affects |
|---|---|---|---|---|
| Placeholder text on surface | Light / Dark | 2.6 / 3.8 | 4.5 | Input, Select |
| White on `surface/warning` | Light | 3.5 | 4.5 | Solid Badge |
| White on `surface/success` | Light | 3.9 | 4.5 | Solid Badge |
| White on destructive hover | Dark | 3.8 | 4.5 | Button |
| `border/primary` on white | Light | 1.5 | 3.0 | Input, Select, Checkbox, Radio boundaries |

**Waiting to happen** (tokens not yet used): white on `success-default` (2.0), `error-default` (2.8) and `primary-pressed` (3.2), all in Dark mode.

## Component completeness

Scores are judgment calls covering states, layout and code behaviour.

| Component | Gaps | Score |
|---|---|---|
| Button | No Focused, Pressed or Loading; code uses `state="disabled"` instead of a `disabled` prop | 6/10 |
| Input | Collapsed height; code focus and label problems | 3/10 |
| Select | No Focused state or Size axis; label not associated | 5/10 |
| Checkbox, Radio, Toggle | States are good in Figma; not operable in code | 4/10 |
| Alert | Collapsed height | 4/10 |
| Modal | No dialog behaviour in code; dark surface is translucent | 5/10 |
| Tag | No Focused; small size is 21px tall (under the 24px target minimum) | 6/10 |
| Button group, Tabs, Nav, Menu, Breadcrumb, Pagination | No Focused state | 6/10 |
| Badge | Two contrast failures | 8/10 |
| Avatar, Tooltip, Progress, Card, Table cell, Empty state | Minor: spacing bindings, dark surface | 8/10 |

**Not in the system:** a Header Navigation component (the page exists without one), spinner or loader, Textarea, Toast, Skeleton, Divider, Popover, Accordion, Date picker.

## Priority actions

1. **Fix Input and Alert height.** Smallest job, and every instance is affected.
2. **Rebuild the code form controls** (Checkbox, Radio, Toggle, Input, Select) on native elements with visible focus.
3. **Settle one token naming scheme** across Figma code syntax and CSS, then re-export.
4. **Fix the values:** focus ring colour, dark `surface/primary`, contrast failures, disabled tokens.
5. **Add Focused states** to the nine interactive sets without one, plus Pressed and Loading on Button.
6. **Tidy the token layer:** bind the 193 spacing values, connect text styles to typography variables, and either use or delete the component tokens.

## Limits of this audit

- Figma was read from the backup file, not the live file. Later edits aren't reflected, and components weren't visually rendered.
- Code findings come from reading the compiled bundle. Nothing was run or tested with a screen reader.
- A second, different export (`…0ab9d528…`, used by the Umrah site) was not audited.
- Hyper-DS, the other Figma file from earlier in this conversation, is out of scope.
