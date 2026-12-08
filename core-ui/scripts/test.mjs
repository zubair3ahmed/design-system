// Run after `npm run build`. Checks token references, colour contrast and rendered semantics.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as ui from '../dist/index.js';
import { loadTokens } from './build-tokens.mjs';

const css = readFileSync(new URL('../dist/styles.css', import.meta.url), 'utf8');
const tokens = loadTokens();

test('every CSS variable that is used is defined', () => {
  const defined = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  const missing = [...new Set([...css.matchAll(/var\((--[\w-]+)\)/g) /* a var() with a fallback may be set at runtime */].map((m) => m[1]))].filter((name) => !defined.has(name));
  assert.deepEqual(missing, []);
});

function luminance([r, g, b]) {
  const [x, y, z] = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * x + 0.7152 * y + 0.0722 * z;
}
const blend = (fg, bg) => fg.slice(0, 3).map((v, i) => v * (fg[3] ?? 1) + bg[i] * (1 - (fg[3] ?? 1)));
function ratio(fgName, bgName, mode) {
  const page = tokens.resolve('surface/primary', mode).color;
  const bg = blend(tokens.resolve(bgName, mode).color, page);
  const fg = blend(tokens.resolve(fgName, mode).color, bg);
  const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

// [foreground, backgrounds...] as used by components.css
const TEXT = [
  ['text/body-primary', 'surface/primary', 'surface/secondary'],
  ['text/body-secondary', 'surface/primary', 'surface/secondary', 'surface/neutral-tertiary-default', 'surface/action/secondary-default', 'surface/success-secondary-default', 'surface/warning-secondary-default', 'surface/error-secondary-default'],
  ['text/neutral-tertiary', 'surface/primary', 'surface/secondary', 'surface/action/secondary-default', 'surface/success-secondary-default', 'surface/warning-secondary-default', 'surface/error-secondary-default'],
  ['text/neutral-placeholder', 'surface/primary'],
  ['text/neutral-inverse', 'surface/neutral-inverse'],
  ['text/action-primary', 'surface/primary', 'surface/action/secondary-default'],
  ['text/success', 'surface/success-secondary-default', 'surface/primary'],
  ['text/warning', 'surface/warning-secondary-default', 'surface/primary'],
  ['text/error', 'surface/error-secondary-default', 'surface/primary'],
  ['text/on-action', 'surface/action/primary-default', 'surface/action/primary-hover', 'surface/action/primary-pressed', 'surface/action/error-default', 'surface/action/error-hover', 'surface/action/error-pressed', 'surface/success', 'surface/warning', 'surface/error'],
];
// Control boundaries, indicators and meaningful icons need 3:1.
const GRAPHICS = [
  ['border/control', 'surface/primary'],
  ['border/action/primary', 'surface/primary'],
  ['border/action/error', 'surface/primary'],
  ['icon/neutral-tertiary', 'surface/primary'],
  ['icon/on-action', 'surface/action/primary-default'],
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
