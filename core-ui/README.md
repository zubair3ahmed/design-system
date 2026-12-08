# Core UI

React components and design tokens generated from the **Core UI — Design System** Figma file, following [Saas UI](https://saas-ui.dev) conventions where they apply.

## Documentation site

Live demos, code, tokens, example product pages and the guideline checklist:

```bash
npm run site
```

`npm run site:build` writes a static copy to `site/`. Open `site/index.html` directly or upload the folder to any static host.

## Use it in an app

The package is private and not published. Build a tarball here:

```bash
npm pack
```

Then, in your app:

```bash
npm install /path/to/core-ui/core-ui-react-0.4.0.tgz
```

```tsx
import '@core-ui/react/styles.css';
import { Button, Icon, Input } from '@core-ui/react';

<Input label="Email" type="email" error="Enter a full email address." />
<Button leadingIcon={<Icon name="plus" />}>New project</Button>
```

Needs React 18 or later and a bundler (Vite, Next.js and similar). Load the **Inter** font yourself; the library falls back to the system font.

## Theming

| Need | Do |
|---|---|
| Dark mode | `data-theme="dark"` (or class `dark`) on `<html>` or any container; `data-theme="system"` follows the device |
| Saas UI sizing | `data-density="compact"`: 32px controls, 6px radius, 14px text (mouse devices only) |
| Tablet / desktop device tokens | `data-mode="tablet"` or `data-mode="desktop"` |
| Right to left | `dir="rtl"` on `<html>` |
| Rebrand the whole app | Override the `--cui-ref-color-blue-*` ramp and `--cui-sys-focus-ring-brand` on `:root`, after importing the styles |
| Rebrand one area | Put `data-brand` on a container and override `--cui-sys-*` tokens on it |
| Restyle one component | Override its `--cui-comp-*` token |
| Tokens in JavaScript | `import tokens from '@core-ui/react/tokens.json'` |

```css
:root { --cui-comp-button-primary-bg: #6d28d9; --cui-comp-button-primary-bg-hover: #5b21b6; }
```

Check text contrast again after changing colours. `npm test` only checks the built-in ones.

## Tokens

Three tiers. Each one points only to the tier below it, or to its own.

| Tier | Prefix | Holds | Example |
|---|---|---|---|
| 1. Reference | `--cui-ref-*` | Raw palette and scales | `--cui-ref-color-blue-600` |
| 2. System | `--cui-sys-*` | Jobs, with light and dark values; space, radius, type, motion | `--cui-sys-color-bg-action-brand` |
| 3. Component | `--cui-comp-*` | One part of one component | `--cui-comp-button-primary-bg` |

Component names read `--cui-comp-{component}-{variant}-{part}-{property}-{state}`, leaving out what does not apply. Component styles take **colour** from tier 3 only. Space, radius and type come straight from tier 2.

Type styles are classes, such as `cui-text-sm-medium` and `cui-display-md-bold`.

| Source file | Edit it to |
|---|---|
| `tokens/figma.json` | Do not edit: extracted from Figma |
| `tokens/fixes.json` | Change a Figma value, with the reason |
| `tokens/naming.json` | Name a Figma variable in code |
| `tokens/foundations.json` | Add values Figma does not have (motion, layers, compact density) |
| `tokens/component.json` | Add or repoint a component token |

Then run `npm run tokens`. `src/foundations/tokens.css` and `tokens/tokens.json` are generated.

Coming from 0.3, every variable was renamed: see [TOKEN-MIGRATION.md](TOKEN-MIGRATION.md).

## Components

Organised by atomic design. A level imports only from itself or the levels below, and a test enforces it. Pages (templates filled with content) are examples in [`website/`](website), not part of the package.

### Atoms (`src/atoms`)

| Component | Notes |
|---|---|
| `Button` | `variant` primary, secondary, tertiary, destructive; `size` sm, md, lg; `loading`; `fullWidth` |
| `Link` | `variant`, `external` |
| `Badge`, `Tag` | Colour, size; tags can be selected or removed |
| `Avatar` | `name` gives initials and the accessible name; `src`, `online` |
| `Checkbox`, `Radio`, `Toggle` | `label`, `supportingText`; native inputs |
| `Slider` | Native range input; `formatValue` |
| `Tooltip` | Wraps one focusable element |
| `ProgressBar`, `Spinner`, `Skeleton` | Progress and loading |
| `Separator`, `Kbd`, `ConfidenceBadge` | |

`Icon` (the 16 Figma glyphs; directional ones mirror in right-to-left) is in `src/foundations`.

### Molecules (`src/molecules`)

| Component | Notes |
|---|---|
| `Input`, `Select`, `Textarea`, `PasswordInput`, `SearchInput` | `label`, `hint`, `error`, `required`; native controls |
| `Combobox` | Type to filter; one value or `multiple` |
| `RadioGroup` | Names a set of radios |
| `FileUpload` | Choose or drop; checks type and size. Your app uploads |
| `CopyField` | Read-only value with Copy; `secret` masks it |
| `ButtonGroup`, `Menu`, `MenuButton` | `Menu` is the surface; `MenuButton` opens it |
| `Tabs`, `Breadcrumbs`, `Pagination`, `Stepper` | Moving around |
| `Card`, `Accordion`, `Stat`, `Persona`, `AvatarGroup`, `DescriptionList` | Showing things |
| `Alert`, `EmptyState` | Messages |

### Organisms (`src/organisms`)

| Component | Notes |
|---|---|
| `DataTable` | Search, sort, select, bulk actions and paging for rows already in the browser |
| `Table` | Presentational; use it when the server sorts and pages |
| `BarChart`, `Sparkline` | One series. `BarChart` has a table view |
| `Nav`, `NavItem` | Link or button items |
| `Modal`, `Drawer`, `CommandPalette` | Overlays; the palette opens with Cmd or Ctrl + K |
| `ToastProvider`, `useToast`, `ConfirmProvider`, `useConfirm` | `await confirm({ title })` |
| `PricingPlans`, `NotificationList`, `SettingsSection` | Common SaaS sections |

### Templates (`src/templates`)

| Component | Notes |
|---|---|
| `AppShell`, `SidebarTrigger` | Header, sidebar (a drawer on phones), skip link |
| `Page` | Title, description, breadcrumbs and actions |
| `AuthLayout` | Sign in, sign up, password reset |
| `SettingsLayout` | Side navigation and sections |
| `DashboardGrid`, `DashboardPanel` | Panels that wrap to fit |
| `StatusPage` | Not found, no access, error |

Every component has TypeScript types, which are the full prop reference.

### Example pages

In the documentation site: dashboard, team, account detail, projects (with first-run empty state), billing, settings, notifications, audit log, help, sign in, sign up, password reset, onboarding, 404, 403 and 500. They use made-up data and send nothing.

### Assistants and agents

See [AI-PATTERNS.md](AI-PATTERNS.md).

| Component | Notes |
|---|---|
| `CopilotPanel`, `ChatMessage`, `PromptComposer` | Panel, messages labelled as AI, send and Stop |
| `SuggestionChips`, `ContextBar`, `FeedbackBar` | Starters, what is being used, rating |
| `AgentStatus`, `AgentPlan`, `ActivityLog` | Named states, steps, record |
| `ApprovalCard`, `OutcomeCard`, `FailureCard`, `SuggestionCard` | Control, result, recovery |
| `ConfidenceBadge`, `Sources`, `decideAutonomy` | Trust and act-or-ask rules |

These do not call a model. Your app supplies the intelligence and enforces permissions.

## Where code differs from Figma

Token changes are listed with reasons in [`tokens/fixes.json`](tokens/fixes.json). The visible ones:

- Input, select, checkbox, radio and switch outlines are darker (`border/control`, new).
- Solid success and warning fills are darker, so white text is readable.
- Field icons, chevrons and close buttons are darker in light mode.
- The focus ring is brand blue, not indigo.
- Dark `surface/primary` is opaque.

Component choices that differ:

- Error fields use `border/action/error`; the destructive button uses `surface/action/error-default`.
- The switch knob is white in both themes.
- Button has pressed and loading states, which the Figma file does not draw.
- Heights follow content, so nothing is clipped.
- Font sizes are in `rem`; touch screens get 44px targets.
- Line heights follow the Figma **text styles**. The `line-height/*` variables disagree with them in places.

## Known limits

- `Tooltip` shifts to stay on screen for `top` and `bottom` only.
- Toasts appear behind an open modal or drawer.
- No date picker (use `<Input type="date">`), popover, rich text editor or kanban board.
- `DataTable` has no virtual rows or server mode. Charts are bar and sparkline only.
- The open list of `Select` is drawn by the operating system, not styled like the Figma menu.
- No automated browser or screen reader tests. `npm test` covers tokens, tier and level rules, contrast and rendered markup.

## Work on the library

```bash
npm test
```

```bash
npm run check
```

To pull in a newer Figma file, use **File → Save local copy** in Figma, then:

```bash
node scripts/extract-figma.mjs "/path/to/Core UI — Design System.fig"
```

```bash
npm test
```

This updates tokens, text styles and shadows only. Component styles (one CSS file beside each component) and the icons are maintained by hand. A new Figma variable stops the build until you name it in `tokens/naming.json`. The `.fig` format is undocumented, so the extractor may need changes after a Figma update.
