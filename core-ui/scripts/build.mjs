// tokens -> CSS, TypeScript -> dist/*.js + *.d.ts, CSS -> dist/styles.css
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const run = (file, args) => execFileSync(file, args, { stdio: 'inherit' });

rmSync('dist', { recursive: true, force: true });
run(process.execPath, ['scripts/build-tokens.mjs']);

await build({
  entryPoints: ['src/index.ts'],
  outfile: 'dist/index.js',
  bundle: true,
  format: 'esm',
  target: 'es2022',
  jsx: 'automatic',
  external: ['react', 'react-dom', 'react/jsx-runtime'],
  banner: { js: "'use client';" },
});
await build({ entryPoints: ['src/styles/index.css'], outfile: 'dist/styles.css', bundle: true });

run('node_modules/.bin/tsc', ['--emitDeclarationOnly']);
console.log('built dist/');
