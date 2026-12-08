// Three-tier tokens -> CSS custom properties and tokens.json (W3C design token format).
//
//   Tier 1 reference  --cui-ref-*   raw values. Components never read these.
//   Tier 2 system     --cui-sys-*   purpose, themed. Aliases tier 1.
//   Tier 3 component  --cui-comp-*  one part of one component. Aliases tier 2.
//
// Sources: tokens/figma.json (extracted) + fixes.json (deliberate differences) + naming.json
// (Figma name -> code name) + foundations.json (code-only tokens) + component.json (tier 3).
import { readFileSync, writeFileSync } from 'node:fs';

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const write = (p, s) => writeFileSync(new URL(p, import.meta.url), s);

export const cssName = (path) => `--cui-${path.replaceAll('.', '-')}`;
const ALIAS = /^\{([^}]+)\}$/;
const MIX = /^color-mix\(in srgb, \{([^}]+)\} ([\d.]+)%, transparent\)$/;

const rgb = ([r, g, b, a]) => (a >= 1 ? `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}` : `rgb(${r} ${g} ${b} / ${Math.round(a * 100)}%)`);
const rem = (n) => (n === 0 ? '0' : `${n / 16}rem`);
const px = (n) => (n === 0 ? '0' : `${n}px`);

/** The Figma file with the deliberate fixes applied, still under Figma names. */
function loadFigma() {
  const figma = read('../tokens/figma.json');
  const fixes = read('../tokens/fixes.json');
  const collections = structuredClone(figma.collections);
  const all = () => collections.flatMap((c) => c.variables);

  for (const extra of fixes.add) {
    collections.find((c) => c.name === extra.collection).variables.push({ name: extra.name, type: 'COLOR', values: extra.values });
  }
  for (const o of fixes.override) {
    const target = all().find((v) => v.name === o.name);
    if (!target) throw new Error(`fixes.json overrides an unknown token: ${o.name}`);
    Object.assign(target.values, o.values);
  }
  const omit = new Set(fixes.omit.map((o) => o.name));
  for (const c of collections) c.variables = c.variables.filter((v) => !omit.has(v.name));

  const effects = figma.effectStyles.map((s) => {
    const fix = fixes.effects.find((f) => f.name === s.name);
    return fix ? { ...s, layers: s.layers.map((l) => ({ ...l, color: fix.color })) } : s;
  });
  return { collections, textStyles: figma.textStyles, effects };
}

export function loadTokens() {
  const { collections, textStyles, effects } = loadFigma();
  const naming = read('../tokens/naming.json');
  const foundations = read('../tokens/foundations.json');
  const component = read('../tokens/component.json');

  /** "tier.category.name" -> { type, value, dark?, figma? } */
  const tokens = new Map();
  const add = (path, token) => {
    if (tokens.has(path)) throw new Error(`Token defined twice: ${path}`);
    if (!/^(ref|sys|comp)\.[a-z0-9-]+\.[a-z0-9-]+$/.test(path)) throw new Error(`Token name breaks the grammar: ${path}`);
    tokens.set(path, token);
  };
  const variables = (name) => collections.find((c) => c.name === name).variables.filter((v) => !naming.omit[v.name]);
  const paths = new Map(); // Figma name -> token path

  // ---- Tier 1: colours ----
  const byRgb = new Map(); // "r,g,b,a" -> ref path
  // Figma keeps a few aliases among its primitives. An alias is a decision, so those go to tier 2.
  const brandAliases = variables('Primitives').filter((v) => v.values.Value.alias);
  for (const v of variables('Primitives').filter((v) => !v.values.Value.alias)) {
    const [group, shade] = v.name.split('/');
    const name = naming.primitives[v.name] ?? (naming.hues[group] && `${naming.hues[group]}-${shade}`);
    if (!name) throw new Error(`naming.json has no name for primitive ${v.name}`);
    const path = `ref.color.${name}`;
    paths.set(v.name, path);
    add(path, { type: 'color', value: rgb(v.values.Value.color), figma: v.name });
    const key = v.values.Value.color.join(',');
    if (!byRgb.has(key)) byRgb.set(key, path);
  }

  // ---- Tier 1 and 2: spacing, radius, type ----
  const step = (n) => String(n * 25); // 4px = 100
  const scale = (collection, figmaCategory, category, refName, format) => {
    for (const v of variables(collection)) {
      const [group, name] = v.name.split('/');
      if (group !== figmaCategory) continue;
      const n = v.values.Value.number;
      const ref = `ref.${category}.${refName(n, name)}`;
      if (!tokens.has(ref)) add(ref, { type: 'dimension', value: format(n) });
      add(`sys.${category}.${name}`, { type: 'dimension', value: `{${ref}}`, figma: v.name });
    }
  };
  scale('Spacing', 'spacing', 'space', step, px);
  scale('Radius', 'radius', 'radius', (n) => (n >= 9999 ? 'full' : step(n)), px);
  scale('Typography', 'font-size', 'font-size', String, rem);
  scale('Typography', 'line-height', 'line-height', String, rem);
  scale('Typography', 'paragraph-spacing', 'paragraph-spacing', step, px);
  scale('Typography', 'letter-spacing', 'letter-spacing', (n, name) => name, px);
  scale('Typography', 'font-weight', 'font-weight', (n, name) => name, String);

  // ---- Tier 2: semantic colours ----
  for (const v of variables('Semantic Tokens')) {
    const name = naming.semantic[v.name];
    if (!name) throw new Error(`naming.json has no system name for ${v.name}`);
    paths.set(v.name, `sys.color.${name}`);
  }
  /** A Figma value as a code value: always an alias, so tiers 2 and 3 never hold a raw colour. */
  const colour = (value) => {
    if (value.alias) {
      const target = paths.get(value.alias);
      if (!target) throw new Error(`Alias to an unknown or omitted variable: ${value.alias}`);
      return value.alpha === undefined ? `{${target}}` : `color-mix(in srgb, {${target}} ${value.alpha * 100}%, transparent)`;
    }
    const exact = byRgb.get(value.color.join(','));
    if (exact) return `{${exact}}`;
    const [r, g, b, a] = value.color;
    const opaque = byRgb.get(`${r},${g},${b},1`);
    if (opaque) return `color-mix(in srgb, {${opaque}} ${Math.round(a * 100)}%, transparent)`;
    const path = `ref.color.${r}-${g}-${b}-a${Math.round(a * 100)}`;
    if (!tokens.has(path)) add(path, { type: 'color', value: rgb(value.color) });
    return `{${path}}`;
  };
  for (const v of brandAliases) add(`sys.color.${naming.primitives[v.name]}`, { type: 'color', value: colour(v.values.Value), figma: v.name });
  for (const v of variables('Semantic Tokens')) {
    add(paths.get(v.name), { type: 'color', value: colour(v.values.Light), dark: colour(v.values.Dark), figma: v.name });
  }

  // ---- Code-only tokens ----
  for (const tier of ['ref', 'sys']) {
    for (const [category, entries] of Object.entries(foundations[tier])) {
      for (const [name, value] of Object.entries(entries)) add(`${tier}.${category}.${name}`, { type: category, value });
    }
  }

  // ---- Elevation and focus rings ----
  for (const s of effects) {
    const [group, name] = s.name.toLowerCase().replaceAll(' ', '-').split('/');
    const category = group === 'shadow' ? 'elevation' : group;
    add(`sys.${category}.${name}`, { type: 'shadow', value: s.layers.map((l) => `${l.x}px ${l.y}px ${l.blur}px ${l.spread}px ${rgb(l.color)}`).join(', '), figma: s.name });
  }

  // ---- Device modes ----
  const device = [];
  for (const v of variables('Device')) {
    const path = `sys.device.${v.name.replaceAll('/', '-')}`;
    const format = v.name === 'grid/columns' ? String : px;
    add(path, { type: 'dimension', value: format(v.values.Mobile.number), figma: v.name });
    device.push({ path, tablet: format(v.values.Tablet.number), desktop: format(v.values.Desktop.number) });
  }

  // ---- Tier 3: Figma component variables, then component.json ----
  for (const v of variables('Component Tokens')) {
    const target = naming.component[v.name];
    if (!target) throw new Error(`naming.json has no component name for ${v.name}`);
    add(`comp.${target}`, { type: 'color', value: colour(v.values.Light), dark: colour(v.values.Dark), figma: v.name });
  }
  for (const [block, entries] of Object.entries(component)) {
    if (block.startsWith('$')) continue;
    for (const [name, value] of Object.entries(entries)) add(`comp.${block}.${name}`, { type: 'color', value });
  }

  // Aliases must exist and point down: comp -> sys, sys -> ref or sys.
  for (const [path, token] of tokens) {
    for (const value of [token.value, token.dark]) {
      for (const [, target] of String(value ?? '').matchAll(/\{([^}]+)\}/g)) {
        if (!tokens.has(target)) throw new Error(`${path} points to a missing token: ${target}`);
        const allowed = path.startsWith('comp.') ? target.startsWith('sys.') : path.startsWith('sys.') && !target.startsWith('comp.');
        if (!allowed) throw new Error(`${path} must not point to ${target}`);
      }
    }
  }

  /** Final raw value of a token for 'light' or 'dark'. Colours come back as [r, g, b, a]. */
  function resolve(path, mode = 'light') {
    const token = tokens.get(path);
    if (!token) throw new Error(`Unknown token: ${path}`);
    const value = mode === 'dark' ? token.dark ?? token.value : token.value;
    const alias = value.match(ALIAS)?.[1];
    if (alias) return resolve(alias, mode);
    const mix = value.match(MIX);
    if (mix) {
      const [r, g, b, a] = resolve(mix[1], mode);
      return [r, g, b, a * (Number(mix[2]) / 100)];
    }
    if (value.startsWith('#')) return [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)).concat(1);
    const fn = value.match(/^rgb\((\d+) (\d+) (\d+) \/ (\d+)%\)$/);
    return fn ? [Number(fn[1]), Number(fn[2]), Number(fn[3]), Number(fn[4]) / 100] : value;
  }

  return { tokens, textStyles, device, foundations, resolve };
}

const toCss = (value) => value.replace(/\{([^}]+)\}/g, (_, path) => `var(${cssName(path)})`);

function build() {
  const { tokens, textStyles, device, foundations, resolve } = loadTokens();
  const entries = [...tokens];
  const block = (selector, list, pick = (t) => t.value, extra = '') =>
    `${selector} {\n${list.map(([path, t]) => `  ${cssName(path)}: ${toCss(pick(t))};`).join('\n')}\n${extra}}\n`;
  const tier = (name) => entries.filter(([path]) => path.startsWith(`${name}.`));
  const themed = tier('sys').filter(([, t]) => t.dark !== undefined);
  const comp = tier('comp');
  const compThemed = comp.filter(([, t]) => t.dark !== undefined && t.dark !== t.value);
  const darkPick = (t) => t.dark;
  const compact = Object.entries(foundations.density.compact).flatMap(([category, list]) => Object.entries(list).map(([name, value]) => [`sys.${category}.${name}`, { value }]));

  const css = [
    '/* Generated by scripts/build-tokens.mjs. Do not edit: change the files in tokens/. */\n',
    '/* ===== Tier 1: reference ===== */',
    block(':root', tier('ref')),
    '/* ===== Tier 2: system ===== */',
    block(':root', tier('sys').filter(([, t]) => t.dark === undefined)),
    // Themed tokens are repeated per theme so a nested data-theme re-resolves every alias.
    block(':root, [data-theme="light"]', themed, undefined, '  color-scheme: light;\n'),
    block('[data-theme="dark"], .dark', themed, darkPick, '  color-scheme: dark;\n'),
    `@media (prefers-color-scheme: dark) {\n${block('[data-theme="system"]', themed, darkPick, '  color-scheme: dark;\n')}}\n`,
    block('[data-mode="tablet"]', device.map((d) => [d.path, { value: d.tablet }])),
    block('[data-mode="desktop"]', device.map((d) => [d.path, { value: d.desktop }])),
    `@media (pointer: fine) {\n${block("[data-density='compact']", compact)}}\n`,
    '/* ===== Tier 3: component ===== */',
    '/* Declared again wherever theme or brand changes, so aliases follow. Zero specificity: any override wins. */',
    block(':where(:root, [data-theme], [data-brand], .dark)', comp),
    ...(compThemed.length ? [block('[data-theme="dark"], .dark', compThemed, darkPick)] : []),
  ].join('\n');
  write('../src/foundations/tokens.css', css);

  const weights = { Regular: 400, Medium: 500, 'Semi Bold': 600, Bold: 700 };
  const type = textStyles.map((s) => {
    const cls = `cui-${s.name.toLowerCase().replaceAll('/', '-').replaceAll(' ', '')}`;
    const lh = s.lineHeightUnit === 'RAW' ? s.lineHeight : `${s.lineHeight}${s.lineHeightUnit === 'PERCENT' ? '%' : 'px'}`;
    return `.${cls} { font-family: var(--cui-sys-font-family-sans); font-weight: ${weights[s.weight]}; font-size: ${s.size / 16}rem; line-height: ${lh}; margin: 0; }`;
  });
  write('../src/foundations/typography.css', `/* Generated from the Figma text styles. */\n${type.join('\n')}\n`);

  // W3C design token format: tier > category > name.
  const out = {};
  for (const [path, t] of tokens) {
    const [tierName, category, name] = path.split('.');
    const flat = (mode) => {
      const v = resolve(path, mode);
      return Array.isArray(v) ? rgb(v.map((n, i) => (i < 3 ? Math.round(n) : n))) : v;
    };
    ((out[tierName] ??= {})[category] ??= {})[name] = {
      $type: t.type,
      $value: t.value,
      $extensions: {
        'cui.css': cssName(path),
        'cui.light': flat('light'),
        'cui.dark': flat('dark'),
        ...(t.dark !== undefined && { 'cui.darkValue': t.dark }),
        ...(t.figma && { 'cui.figma': t.figma }),
      },
    };
  }
  write('../tokens/tokens.json', JSON.stringify(out, null, 1) + '\n');
  console.log(`tokens: ${tier('ref').length} reference, ${tier('sys').length} system, ${comp.length} component; ${type.length} type classes`);
}

if (process.argv[1]?.endsWith('build-tokens.mjs')) build();
