// Reads a Figma "Save local copy" file (.fig) and writes tokens/figma.json:
// variables, text styles and effect styles. Re-run after exporting a new copy:
//   node scripts/extract-figma.mjs "/path/to/Core UI — Design System.fig"
// Needs Node 22.15+ (zstd) and the system `unzip`. The .fig format is not a public
// API, so this can break if Figma changes it.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { inflateRawSync, zstdDecompressSync } from 'node:zlib';

const figPath = process.argv[2];
if (!figPath) throw new Error('usage: node scripts/extract-figma.mjs <file.fig>');
const buf = execFileSync('unzip', ['-p', figPath, 'canvas.fig'], { maxBuffer: 512 * 1024 * 1024 });
if (buf.subarray(0, 8).toString() !== 'fig-kiwi') throw new Error('Unrecognised .fig container');

const chunks = [];
for (let off = 12; off + 4 <= buf.length; ) {
  const len = buf.readUInt32LE(off);
  off += 4;
  chunks.push(buf.subarray(off, off + len));
  off += len;
}
const inflate = (c) => (c.readUInt32LE(0) === 0xfd2fb528 ? zstdDecompressSync(c) : inflateRawSync(c));

class Reader {
  constructor(data) { this.d = data; this.i = 0; }
  byte() { return this.d[this.i++]; }
  uint() { let v = 0, s = 0, b; do { b = this.byte(); v |= (b & 127) << s; s += 7; } while (b & 128 && s < 35); return v >>> 0; }
  int() { const v = this.uint(); return v & 1 ? ~(v >>> 1) : v >>> 1; }
  uint64() { let v = 0n, s = 0n, b; while ((b = this.byte()) & 128 && s < 56n) { v |= BigInt(b & 127) << s; s += 7n; } return v | (BigInt(b) << s); }
  int64() { const v = this.uint64(); return String(v & 1n ? ~(v >> 1n) : v >> 1n); }
  float() {
    if (this.d[this.i] === 0) { this.i++; return 0; }
    const raw = this.d.readUInt32LE(this.i);
    this.i += 4;
    const t = Buffer.alloc(4);
    t.writeUInt32LE(((raw << 23) | (raw >>> 9)) >>> 0);
    return t.readFloatLE(0);
  }
  str() { const end = this.d.indexOf(0, this.i); const s = this.d.toString('utf8', this.i, end); this.i = end + 1; return s; }
}

const schema = new Reader(inflate(chunks[0]));
const defs = Array.from({ length: schema.uint() }, () => {
  const name = schema.str();
  const kind = schema.byte();
  const fields = Array.from({ length: schema.uint() }, () => ({ name: schema.str(), type: schema.int(), array: !!(schema.byte() & 1), value: schema.uint() }));
  return { name, kind, fields, byValue: new Map(fields.map((f) => [f.value, f])) };
});

const PRIMITIVES = ['bool', 'byte', 'int', 'uint', 'float', 'string', 'int64', 'uint64'];
const data = new Reader(inflate(chunks[1]));
const readPrimitive = {
  bool: () => !!data.byte(), byte: () => data.byte(), int: () => data.int(), uint: () => data.uint(),
  float: () => data.float(), string: () => data.str(), int64: () => data.int64(), uint64: () => String(data.uint64()),
};
function readType(type) {
  if (type < 0) return readPrimitive[PRIMITIVES[~type]]();
  const def = defs[type];
  if (def.kind === 0) { const v = data.uint(); return def.byValue.get(v)?.name ?? v; }
  const out = {};
  if (def.kind === 1) { for (const f of def.fields) out[f.name] = readField(f); return out; }
  for (let id = data.uint(); id !== 0; id = data.uint()) {
    const field = def.byValue.get(id);
    if (!field) throw new Error(`Unknown field ${id} in ${def.name}`);
    out[field.name] = readField(field);
  }
  return out;
}
function readField(f) {
  if (!f.array) return readType(f.type);
  const count = data.uint();
  if (f.type < 0 && PRIMITIVES[~f.type] === 'byte') { data.i += count; return null; }
  return Array.from({ length: count }, () => readType(f.type));
}

const nodes = readType(defs.findIndex((d) => d.name === 'Message')).nodeChanges.filter((n) => n.phase !== 'REMOVED');
const key = (g) => `${g.sessionID}:${g.localID}`;
const variableNodes = nodes.filter((n) => n.type === 'VARIABLE' && !n.isSoftDeleted);
const byKey = new Map(variableNodes.map((n) => [key(n.guid), n]));

const round = (n) => Math.round(n * 1000) / 1000;
const color = (c) => ({ color: [Math.round(c.r * 255), Math.round(c.g * 255), Math.round(c.b * 255), round(c.a ?? 1)] });
function value(d) {
  if (d.dataType === 'ALIAS') return { alias: byKey.get(key(d.value.alias.guid)).name };
  if (d.dataType === 'EXPRESSION') {
    const [base, alpha] = d.value.expressionValue.expressionArguments;
    return { ...value(base), alpha: round(alpha.value.floatValue / 100) };
  }
  if (d.value.colorValue) return color(d.value.colorValue);
  if (d.value.floatValue !== undefined) return { number: round(d.value.floatValue) };
  return { string: d.value.textValue };
}

const collections = nodes.filter((n) => n.type === 'VARIABLE_SET').map((set) => {
  const modes = [...set.variableSetModes].sort((a, b) => (a.sortPosition < b.sortPosition ? -1 : 1));
  return {
    name: set.name,
    modes: modes.map((m) => m.name),
    variables: variableNodes
      .filter((v) => key(v.variableSetID.guid) === key(set.guid))
      .map((v) => ({
        name: v.name,
        type: v.variableResolvedType,
        values: Object.fromEntries(modes.map((m) => [m.name, value(v.variableDataValues.entries.find((e) => key(e.modeID) === key(m.id)).variableData)])),
      })),
  };
});

const styles = nodes.filter((n) => n.styleType && !n.isSoftDeletedStyle);
const textStyles = styles
  .filter((s) => s.styleType === 'TEXT' && /^(Text|Display)\//.test(s.name))
  .map((s) => ({ name: s.name, weight: s.fontName.style, size: s.fontSize, lineHeight: round(s.lineHeight.value), lineHeightUnit: s.lineHeight.units }));
const effectStyles = styles
  .filter((s) => s.styleType === 'EFFECT')
  .map((s) => ({
    name: s.name,
    layers: s.effects.filter((e) => e.visible !== false && e.type === 'DROP_SHADOW').map((e) => ({ x: e.offset.x, y: e.offset.y, blur: e.radius, spread: e.spread ?? 0, ...color(e.color) })),
  }));

const out = { collections, textStyles, effectStyles };
writeFileSync(new URL('../tokens/figma.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(`variables ${variableNodes.length}, text styles ${textStyles.length}, effect styles ${effectStyles.length}`);
