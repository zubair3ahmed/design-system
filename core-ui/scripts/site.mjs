// Documentation site. `npm run site` serves it; `npm run site:build` writes a static copy to site/
// that opens straight from disk or can be uploaded to any static host.
import { copyFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build, context } from 'esbuild';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const serve = process.argv.includes('--serve');

execFileSync(process.execPath, ['scripts/build-tokens.mjs'], { stdio: 'inherit' });
mkdirSync('site', { recursive: true });
copyFileSync('website/index.html', 'site/index.html');

const options = {
  outdir: 'site',
  bundle: true,
  format: 'iife',
  target: 'es2022',
  jsx: 'automatic',
  minify: !serve,
  define: { 'process.env.NODE_ENV': serve ? '"development"' : '"production"' },
};
const js = { ...options, entryPoints: { app: 'website/main.tsx' } };
const css = { ...options, entryPoints: { app: 'website/site.css' } };

if (serve) {
  const jsContext = await context(js);
  const cssContext = await context(css);
  await Promise.all([jsContext.watch(), cssContext.watch()]);
  const port = Number(process.env.PORT ?? 4180);
  await jsContext.serve({ servedir: 'site', host: '127.0.0.1', port });
  console.log(`site: http://127.0.0.1:${port}/`);
} else {
  await Promise.all([build(js), build(css)]);
  console.log('built site/index.html');
}
