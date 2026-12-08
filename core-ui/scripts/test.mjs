// Run after `npm run build`. Checks token references, colour contrast and rendered semantics.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as ui from '../dist/index.js';
import { cssName, loadTokens } from './build-tokens.mjs';

const css = readFileSync(new URL('../dist/styles.css', import.meta.url), 'utf8');
const tokens = loadTokens();

test('every CSS variable that is used is defined', () => {
  const defined = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  const missing = [...new Set([...css.matchAll(/var\((--[\w-]+)\)/g) /* a var() with a fallback may be set at runtime */].map((m) => m[1]))].filter((name) => !defined.has(name));
  assert.deepEqual(missing, []);
});

const LEVELS = ['foundations', 'atoms', 'molecules', 'organisms', 'templates'];
const sources = (match) => LEVELS.flatMap((level) => readdirSync(new URL(`../src/${level}`, import.meta.url)).filter((f) => match.test(f)).map((f) => ({ level, file: `${level}/${f}`, text: readFileSync(new URL(`../src/${level}/${f}`, import.meta.url), 'utf8') })));
const componentCss = sources(/\.css$/).filter((s) => !/foundations\/(tokens|typography)\.css$/.test(s.file));

test('tier rules: component styles take colour from tier 3 only', () => {
  const bad = componentCss.flatMap(({ file, text }) =>
    [...text.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/var\(--cui-(?:ref-[\w-]+|sys-color-[\w-]+)\)|#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(/g)].map((m) => `${file}: ${m[0]}`),
  );
  assert.deepEqual(bad, []);
});

test('tier rules: every component token is used, and aliases a system token', () => {
  const all = componentCss.map((s) => s.text).join('\n');
  const comp = [...tokens.tokens].filter(([path]) => path.startsWith('comp.'));
  assert.ok(comp.length > 300);
  assert.deepEqual(comp.filter(([path]) => !all.includes(`var(${cssName(path)})`)).map(([path]) => path), []);
  assert.deepEqual(comp.filter(([, t]) => !/\{sys\./.test(t.value)).map(([path]) => path), []);
});

test('tier rules: every custom property is named --cui-{ref|sys|comp}-* or is private (--_*)', () => {
  // Declarations only: a selector such as .cui-btn--primary:hover is not a custom property.
  const names = [...new Set([...css.matchAll(/[{;]\s*(--[\w-]+)\s*:/g)].map((m) => m[1]))];
  assert.ok(names.length > 600);
  assert.deepEqual(names.filter((n) => !/^--(cui-(ref|sys|comp)-[a-z0-9]+(-[a-z0-9]+)*|_[a-z-]+)$/.test(n)), []);
});

test("the atomic design page lists every component at the level it lives in", () => {
  const listed = JSON.parse(readFileSync(new URL("../website/levels.json", import.meta.url), "utf8"));
  for (const level of ["atoms", "molecules", "organisms", "templates"]) {
    const exported = sources(/\.tsx$/).filter((s) => s.level === level && !s.file.endsWith("FieldParts.tsx"))
      .flatMap((s) => [...s.text.matchAll(/^export (?:const|function) ([A-Z][a-z]\w*)/gm)].map((m) => m[1]))
      .filter((name) => name !== "RadioGroupContext");
    assert.deepEqual([...listed[level].items].sort(), exported.sort(), level);
  }
});

test('atomic design: a level imports only from its own level or below', () => {
  const bad = sources(/\.tsx?$/).flatMap(({ level, file, text }) =>
    [...text.matchAll(/from '\.\.\/(\w+)\//g)].filter((m) => LEVELS.indexOf(m[1]) > LEVELS.indexOf(level)).map((m) => `${file} imports from ${m[1]}`),
  );
  assert.deepEqual(bad, []);
});

function luminance([r, g, b]) {
  const [x, y, z] = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * x + 0.7152 * y + 0.0722 * z;
}
const blend = (fg, bg) => fg.slice(0, 3).map((v, i) => v * (fg[3] ?? 1) + bg[i] * (1 - (fg[3] ?? 1)));
const colour = (name, mode) => tokens.resolve(`sys.color.${name}`, mode.toLowerCase());
function ratio(fgName, bgName, mode) {
  const page = colour('bg-default', mode);
  const bg = blend(colour(bgName, mode), page);
  const fg = blend(colour(fgName, mode), bg);
  const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

// [foreground, backgrounds...] as used by components.css
const TEXT = [
  ['text-default', 'bg-default', 'bg-subtle'],
  ['text-subtle', 'bg-default', 'bg-subtle', 'bg-muted', 'bg-brand-subtle', 'bg-success-subtle', 'bg-warning-subtle', 'bg-error-subtle'],
  ['text-muted', 'bg-default', 'bg-subtle', 'bg-brand-subtle', 'bg-success-subtle', 'bg-warning-subtle', 'bg-error-subtle'],
  ['text-placeholder', 'bg-default'],
  ['text-inverse', 'bg-inverse'],
  ['text-brand', 'bg-default', 'bg-brand-subtle'],
  ['text-success', 'bg-success-subtle', 'bg-default'],
  ['text-warning', 'bg-warning-subtle', 'bg-default'],
  ['text-error', 'bg-error-subtle', 'bg-default'],
  ['text-on-action', 'bg-action-brand', 'bg-action-brand-hover', 'bg-action-brand-pressed', 'bg-action-error', 'bg-action-error-hover', 'bg-action-error-pressed', 'bg-success', 'bg-warning', 'bg-error'],
];
// Control boundaries, indicators and meaningful icons need 3:1.
const GRAPHICS = [
  ['border-control', 'bg-default'],
  ['border-brand', 'bg-default'],
  ['border-error-strong', 'bg-default'],
  ['icon-muted', 'bg-default'],
  ['icon-on-action', 'bg-action-brand'],
];

for (const mode of ['Light', 'Dark']) {
  for (const [label, pairs, minimum] of [['text', TEXT, 4.5], ['non-text', GRAPHICS, 3]]) {
    test(`${label} contrast >= ${minimum}:1 (${mode})`, () => {
      const failures = pairs.flatMap(([fg, ...backgrounds]) =>
        backgrounds.map((bg) => [fg, bg, ratio(fg, bg, mode)]).filter(([, , r]) => r < minimum).map(([f, b, r]) => `${f} on ${b}: ${r.toFixed(2)}`),
      );
      assert.deepEqual(failures, []);
    });
  }
}

const html = (type, props, ...children) => renderToStaticMarkup(h(type, props, ...children));

test('Input and Select use native controls with associated labels and messages', () => {
  for (const [component, tag] of [[ui.Input, 'input'], [ui.Select, 'select']]) {
    const out = html(component, { id: 'f', label: 'Email', error: 'Required' });
    assert.match(out, /<label[^>]*for="f"/);
    assert.match(out, new RegExp(`<${tag}[^>]*id="f"`));
    assert.match(out, /aria-invalid="true"/);
    assert.match(out, /aria-describedby="f-error"/);
    assert.match(out, /id="f-error"[^>]*aria-live="polite">Required/);
  }
});

test('Checkbox, Radio and Toggle render native inputs inside their label', () => {
  assert.match(html(ui.Checkbox, { label: 'A' }), /^<label.*<input[^>]*type="checkbox"/);
  assert.match(html(ui.Radio, { label: 'A' }), /<input[^>]*type="radio"/);
  assert.match(html(ui.Toggle, { label: 'A' }), /<input[^>]*role="switch"[^>]*type="checkbox"|<input[^>]*type="checkbox"[^>]*role="switch"/);
});

test('RadioGroup names its radios', () => {
  const out = html(ui.RadioGroup, { legend: 'Plan', name: 'plan' }, h(ui.Radio, { label: 'A' }), h(ui.Radio, { label: 'B' }));
  assert.match(out, /<fieldset.*<legend/);
  assert.equal(out.match(/name="plan"/g).length, 2);
});

test('Button defaults to type=button, supports disabled and loading', () => {
  assert.match(html(ui.Button, null, 'Go'), /type="button"/);
  assert.match(html(ui.Button, { disabled: true }, 'Go'), /disabled=""/);
  assert.match(html(ui.Button, { loading: true }, 'Go'), /aria-busy="true" aria-disabled="true"/);
});

test('icon-only controls have accessible names', () => {
  assert.match(html(ui.Tag, { onRemove() {} }, 'Design'), /aria-label="Remove Design"/);
  assert.match(html(ui.Alert, { title: 'T', onDismiss() {} }), /aria-label="Dismiss"/);
  assert.match(html(ui.Pagination, { page: 1, count: 3, onChange() {} }), /aria-label="Previous page" disabled=""/);
});

test('Modal is a labelled dialog', () => {
  assert.match(html(ui.Modal, { open: false, onClose() {}, title: 'Delete?' }, 'Body'), /<dialog[^>]*aria-labelledby="[^"]+"[^>]*aria-describedby=/);
});

test('Tabs wire tab and panel together', () => {
  const out = html(ui.Tabs, { defaultValue: 'a' }, h(ui.TabList, { 'aria-label': 'S' }, h(ui.Tab, { value: 'a' }, 'A'), h(ui.Tab, { value: 'b' }, 'B')), h(ui.TabPanel, { value: 'a' }, 'x'), h(ui.TabPanel, { value: 'b' }, 'y'));
  assert.equal(out.match(/aria-selected="true"/g).length, 1);
  assert.equal(out.match(/role="tabpanel"/g).length, 2);
  const controls = [...out.matchAll(/aria-controls="([^"]+)"/g)].map((m) => m[1]);
  for (const id of controls) assert.ok(out.includes(`id="${id}"`), id);
});

test('pageRange keeps first and last pages', () => {
  assert.deepEqual(ui.pageRange(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(ui.pageRange(1, 10), [1, 2, 3, 4, 5, null, 10]);
  assert.deepEqual(ui.pageRange(5, 10), [1, null, 4, 5, 6, null, 10]);
  assert.deepEqual(ui.pageRange(10, 10), [1, null, 6, 7, 8, 9, 10]);
});

test('no component uses an unknown icon', () => {
  for (const name of Object.keys(ui.iconData)) assert.match(html(ui.Icon, { name }), /<path/);
});

test('required fields are marked and keep their hint beside an error', () => {
  const out = html(ui.Textarea, { id: 'f', label: 'Notes', required: true, hint: 'Max 200', error: 'Too long' });
  assert.match(out, /class="cui-required" aria-hidden="true">\*/);
  assert.match(out, /<textarea[^>]*required=""/);
  assert.match(out, /aria-describedby="f-error f-hint"/);
  assert.match(out, /Max 200/);
});

test('menu trigger, spinner, toast region and icon button expose their roles', () => {
  const menu = html(ui.MenuButton, { trigger: h(ui.Button, null, 'Actions') }, h(ui.MenuItem, null, 'Edit'));
  assert.match(menu, /aria-haspopup="menu" aria-expanded="false"/);
  assert.match(html(ui.Spinner, {}), /role="status".*Loading/);
  assert.match(html(ui.ToastProvider, null, 'app'), /<section[^>]*aria-label="Notifications" aria-live="polite"/);
  assert.match(html(ui.Button, { 'aria-label': 'Add' }), /cui-btn--icon/);
});

test('font sizes are in rem so the browser text-size setting applies', () => {
  assert.doesNotMatch(css, /font-size:\s*\d+px|font:\s*\d{3}\s+\d+px/);
});

test('dark theme also sets color-scheme, and a system option exists', () => {
  assert.match(css, /color-scheme: dark/);
  assert.match(css, /\[data-theme=.?system.?\]/);
});

test('app components expose the right roles', () => {
  assert.match(html(ui.Drawer, { open: false, onClose() {}, title: 'Details' }), /<dialog[^>]*aria-labelledby/);
  const palette = html(ui.CommandPalette, { open: false, onOpenChange() {}, commands: [{ id: 'a', label: 'New project', onSelect() {} }] });
  assert.match(palette, /role="combobox"/);
  assert.match(palette, /role="option" aria-selected="true"/);
  const shell = html(ui.AppShell, { sidebar: 'nav', header: h(ui.SidebarTrigger) }, 'content');
  assert.match(shell, /class="cui-skip"/);
  assert.match(shell, /<main[^>]*tabindex="-1"/);
  assert.match(shell, /aria-expanded="true"/);
  assert.match(html(ui.Page, { title: 'Team', loading: true }), /<h1.*aria-busy="true".*role="status"/);
  assert.match(html(ui.PasswordInput, { label: 'Password', error: 'Wrong' }), /type="password".*cui-field__reveal/);
  assert.match(html(ui.SearchInput, {}), /aria-label="Search"/);
  assert.match(html(ui.Stat, { label: 'MRR', value: '1', change: { value: '2%', direction: 'down' } }), /cui-stat__change--bad.*Down/);
});

test('command filtering matches every word across label, group and keywords', () => {
  const list = [{ id: 'a', label: 'New project', group: 'Create', onSelect() {} }, { id: 'b', label: 'Invite member', keywords: 'user add', onSelect() {} }];
  assert.deepEqual(ui.filterCommands(list, 'create proj').map((c) => c.id), ['a']);
  assert.deepEqual(ui.filterCommands(list, 'add').map((c) => c.id), ['b']);
  assert.equal(ui.filterCommands(list, '').length, 2);
});

test('autonomy falls as risk rises and confidence drops', () => {
  assert.equal(ui.decideAutonomy('high', 'low'), 'act');
  assert.equal(ui.decideAutonomy('high', 'high'), 'confirm');
  assert.equal(ui.decideAutonomy('low', 'high'), 'escalate');
  for (const confidence of ['high', 'medium', 'low']) assert.ok(!['act', 'notify'].includes(ui.decideAutonomy(confidence, 'high')));
});

test('AI components label content, announce state and keep controls', () => {
  assert.match(html(ui.ChatMessage, { from: 'assistant' }, 'Hi'), /Assistant: .*>AI</);
  assert.match(html(ui.AgentStatus, { state: 'waiting' }), /role="status".*Waiting for approval/);
  assert.match(html(ui.AgentPlan, { steps: [{ id: 'a', label: 'Send', status: 'active', access: 'write' }] }), /aria-current="step".*In progress.*Changes data/);
  const noop = () => {};
  assert.match(html(ui.PromptComposer, { value: '', onChange: noop, onSubmit: noop, busy: true, onStop: noop }), />Stop</);
  assert.match(html(ui.ApprovalCard, { title: 'T', consequence: 'C', risk: 'high', approveLabel: 'Remove 1 member', onApprove: noop, onReject: noop }), /High risk.*cui-btn--destructive.*Remove 1 member.*Cancel/);
  assert.match(html(ui.ConfidenceBadge, { level: 'medium' }), /Needs review/);
  assert.match(html(ui.ContextBar, { items: [{ id: 'v', label: 'All rows' }], onRemove: noop }), /aria-label="Stop using All rows"/);
});

test('sortRows orders numbers and text, and leaves unsortable columns alone', () => {
  const rows = [{ n: 'Item 10', v: 5 }, { n: 'Item 2', v: 40 }, { n: 'Item 1', v: 7 }];
  const columns = [{ id: 'n', sortValue: (r) => r.n }, { id: 'v', sortValue: (r) => r.v }, { id: 'x' }];
  const names = (sort) => ui.sortRows(rows, columns, sort).map((r) => r.n);
  assert.deepEqual(names({ column: 'n', direction: 'ascending' }), ['Item 1', 'Item 2', 'Item 10']);
  assert.deepEqual(names({ column: 'v', direction: 'descending' }), ['Item 2', 'Item 1', 'Item 10']);
  assert.deepEqual(names({ column: 'x', direction: 'ascending' }), ['Item 10', 'Item 2', 'Item 1']);
  assert.equal(rows[0].n, 'Item 10', 'input is not reordered');
});

test('chart axis bound, accepted file types and byte sizes', () => {
  assert.deepEqual([0, 7, 18250, 100, 101].map(ui.niceMax), [1, 10, 20000, 100, 200]);
  const png = { name: 'A.PNG', type: 'image/png' };
  assert.ok(ui.matchesAccept(png));
  assert.ok(ui.matchesAccept(png, '.png'));
  assert.ok(ui.matchesAccept(png, 'image/*'));
  assert.ok(ui.matchesAccept(png, 'text/csv, image/png'));
  assert.ok(!ui.matchesAccept(png, '.csv,application/pdf'));
  assert.deepEqual([900, 3000, 2 * 1024 * 1024].map(ui.formatBytes), ['900 B', '3 KB', '2.0 MB']);
});

test('new form controls and disclosures use native elements with names', () => {
  const slider = html(ui.Slider, { label: 'Seats', defaultValue: 20, formatValue: (v) => `${v} seats` });
  assert.match(slider, /type="range"[^>]*aria-valuetext="20 seats"/);
  const combo = html(ui.Combobox, { label: 'Owner', options: [{ value: 'a', label: 'Amina' }], value: ['a'], onChange() {} });
  assert.match(combo, /role="combobox"[^>]*aria-expanded="false"/);
  assert.match(combo, /role="listbox"[^>]*hidden/);
  assert.match(combo, /value="Amina"/);
  assert.match(html(ui.FileUpload, { label: 'Photo', onFiles() {} }), /<label[^>]*><input[^>]*type="file"[^>]*aria-labelledby=/);
  assert.match(html(ui.Accordion, { items: [{ id: 'a', title: 'T', content: 'C' }] }), /<details[^>]*><summary/);
  assert.match(html(ui.CopyField, { label: 'Key', value: 'abc', secret: true }), /type="password"/);
  assert.match(html(ui.Link, { href: '#', external: true }, 'Docs'), /rel="noreferrer".*opens in a new tab/);
});

test('new data and status components say their state in text', () => {
  const steps = html(ui.Stepper, { current: 1, steps: [{ id: 'a', label: 'One' }, { id: 'b', label: 'Two' }] });
  assert.match(steps, /Completed[\s\S]*aria-current="step"[\s\S]*Current step/);
  const chart = html(ui.BarChart, { title: 'Revenue', data: [{ label: 'Jan', value: 5 }] });
  assert.match(chart, /aria-label="Jan: 5"/);
  assert.match(chart, />Show table</);
  assert.match(html(ui.Sparkline, { label: 'Trend', values: [1, 2, 3] }), /role="img" aria-label="Trend: from 1 to 3"/);
  const group = html(ui.AvatarGroup, { max: 1, people: [{ name: 'A B' }, { name: 'C D' }] });
  assert.match(group, /and 1 more: C D/);
  const plans = html(ui.PricingPlans, { onSelect() {}, plans: [{ id: 't', name: 'Team', price: '$12', features: ['Roles'], actionLabel: 'Switch', current: true }] });
  assert.match(plans, /Current plan[\s\S]*disabled=""[\s\S]*Your plan/);
  const notes = html(ui.NotificationList, { onMarkRead() {}, items: [{ id: '1', title: 'Hi', time: 'now', unread: true }] });
  assert.match(notes, /1 unread[\s\S]*Unread: /);
});

test('DataTable labels its row checkboxes and shows the empty slot only with no rows', () => {
  const props = { 'aria-label': 'People', rows: [{ id: '1', name: 'Amina' }], getRowId: (r) => r.id, rowLabel: (r) => r.name, selectable: true, columns: [{ id: 'name', header: 'Name', cell: (r) => r.name, sortValue: (r) => r.name }], empty: h('p', null, 'Nothing yet') };
  const filled = html(ui.DataTable, props);
  assert.match(filled, /aria-label="Select Amina"/);
  assert.match(filled, /aria-sort="none"/);
  assert.doesNotMatch(filled, /Nothing yet/);
  assert.match(html(ui.DataTable, { ...props, rows: [] }), /Nothing yet/);
});
