# Core UI

React components and design tokens generated from the **Core UI — Design System** Figma file, following [Saas UI](https://saas-ui.dev) conventions where they apply.

## Documentation site

Live demos, code, tokens, a sample product screen and the guideline checklist:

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
npm install /path/to/core-ui/core-ui-react-0.3.0.tgz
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
| Rebrand | Override the `--blue-*` ramp and `--focus-ring-brand` after importing the styles |
| Tokens in JavaScript | `import tokens from '@core-ui/react/tokens.json'` |

CSS names follow Figma variable paths: `surface/action/primary-default` is `--surface-action-primary-default`. Type styles are classes, such as `cui-text-sm-medium` and `cui-display-md-bold`.

Components read the **semantic** tokens. The Figma component tokens (`--button-*`, `--input-*` and so on) are exported, but changing them does not restyle the components.

## Components

| Component | Notes |
|---|---|
| `Button` | `variant` primary, secondary, tertiary, destructive; `size` sm, md, lg; `loading`; `fullWidth` |
| `ButtonGroup`, `ButtonGroupItem` | `selected` makes an item a toggle |
| `Badge` | `color`, `variant` subtle or solid, `size`, `dot` |
| `Tag` | `onSelect`, `onRemove`, `selected`, `media` |
| `Avatar` | `name` gives initials and the accessible name; `src`, `online` |
| `Input`, `Select`, `Textarea` | `label`, `hint`, `error`, `required`; native controls |
| `PasswordInput`, `SearchInput` | Built on `Input` |
| `Checkbox`, `Radio`, `RadioGroup`, `Toggle` | `label`, `supportingText`; native inputs |
| `Tooltip` | Wraps one focusable element |
| `ProgressBar` | `value`, `label` |
| `Alert` | `variant`, `appearance`, `action`, `onDismiss` |
| `Card` | `elevation`, `media`, `title`, `onMore`, `footer` |
| `Modal` | `open`, `onClose`, `tone`, `primaryAction`, `secondaryAction` |
| `Menu`, `MenuItem`, `MenuDivider` | Surface and arrow keys only; your trigger opens and positions it |
| `Tabs`, `TabList`, `Tab`, `TabPanel` | `variant` underline, pill, segmented |
| `Breadcrumbs`, `BreadcrumbItem` | |
| `Pagination`, `PaginationItem` | Controlled: `page`, `count`, `onChange` |
| `Table`, `TableHeaderCell`, `TableCell`, `TableUserCell` | Sorting is yours; the header reports it |
| `Nav`, `NavItem` | Link or button items |
| `EmptyState` | `variant` no-data, no-results, error |
| `Icon` | The 16 Figma glyphs; directional ones mirror in right-to-left |

Added beyond the Figma file:

| Component | Notes |
|---|---|
| `AppShell`, `SidebarTrigger`, `Page` | Header, sidebar (a drawer on phones), skip link, page title and actions |
| `MenuButton` | A trigger that opens a `Menu` |
| `Drawer` | Side panel |
| `CommandPalette` | Cmd or Ctrl + K |
| `ToastProvider`, `useToast` | Notifications |
| `ConfirmProvider`, `useConfirm` | `await confirm({ title })` |
| `Spinner`, `Skeleton` | Loading states |
| `Stat`, `Persona`, `Separator` | |
| `TableRow` | Selected state |

Every component has TypeScript types, which are the full prop reference.

For assistants and agents (see [AI-PATTERNS.md](AI-PATTERNS.md)):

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
- No combobox, date picker, file upload, data grid or charts.
- The open list of `Select` is drawn by the operating system, not styled like the Figma menu.
- No automated browser or screen reader tests. `npm test` covers tokens, contrast and rendered markup.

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

This updates tokens, text styles and shadows only. Component layout in `src/styles/components.css` and the icons are maintained by hand. The `.fig` format is undocumented, so the extractor may need changes after a Figma update.
