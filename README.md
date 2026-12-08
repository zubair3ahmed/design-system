# Design System

**Core UI**: React components and design tokens built from the Core UI Figma file, with a documentation website and patterns for AI assistants.

## What's here

| Path | What it is |
|---|---|
| [`core-ui/`](core-ui) | The component library, `@core-ui/react` |
| [`core-ui/README.md`](core-ui/README.md) | Install, theming, tokens, component list and known limits |
| [`core-ui/TOKEN-MIGRATION.md`](core-ui/TOKEN-MIGRATION.md) | Old to new token names (0.3 to 0.4) |
| [`core-ui/AI-PATTERNS.md`](core-ui/AI-PATTERNS.md) | Rules for assistants and agents: when to act, ask or hand over |
| [`core-ui/website/`](core-ui/website) | Documentation site: live demos, example product pages and a copilot sample |
| [`core-ui/src/`](core-ui/src) | Components by atomic level: atoms, molecules, organisms, templates |
| [`core-ui/tokens/`](core-ui/tokens) | Three token tiers: reference, system, component |
| [`core-ui-audit.md`](core-ui-audit.md) | Audit of the original Figma file and an earlier code export, written before this library |

## Run the documentation site

Needs Node.js 22.15 or later.

```bash
cd core-ui
```

```bash
npm install
```

```bash
npm run site
```

Then open <http://localhost:4180>.

The copilot sample is scripted. No AI model is connected.

## Highlights

- Light, dark and right-to-left layouts, plus an optional compact density.
- Built to WCAG 2.2 AA guidance. It has not been tested with a screen reader.
- Needs React 18 or later in your app.

The package is private and is not published to npm.
