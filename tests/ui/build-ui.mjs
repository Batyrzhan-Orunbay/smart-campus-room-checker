// Builds the real app (src/main.tsx) into tests/ui/.build for the browser UI test.
// Uses esbuild (bundled with Vite) and the project's own node_modules.
// A5 Mitigation 2: no silent fallback. If react / react-dom / lucide-react are not installed in the
// project, the build FAILS unless UI_TEST_FALLBACK_MODULES points at another node_modules folder;
// in that case every run prints which versions were really used, so a green result is never
// mistaken for evidence about the declared toolchain.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const out = path.join(root, 'tests/ui/.build');
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
const local = path.join(root, 'node_modules');
const has = (m) => existsSync(path.join(local, m, 'package.json'));
const missing = ['react', 'react-dom', 'esbuild'].filter((m) => !has(m));
const fallback = process.env.UI_TEST_FALLBACK_MODULES;

if (missing.length && !fallback) {
  console.error(`test:ui cannot run: ${missing.join(', ')} not installed in ./node_modules.`);
  console.error('Run `npm ci` first. To run anyway against another node_modules folder (results then do NOT');
  console.error('reflect the declared dependencies), set UI_TEST_FALLBACK_MODULES=/path/to/node_modules.');
  process.exit(1);
}
const usingFallback = missing.length > 0;
const req = createRequire(path.join(root, 'package.json'));
const tryReq = (m) => { try { return req(m); } catch { return createRequire(path.join(fallback, 'x.js'))(m); } };
const esbuild = tryReq('esbuild');
if (usingFallback) {
  const v = (m) => { try { return JSON.parse(readFileSync(path.join(fallback, m, 'package.json'), 'utf8')).version; } catch { return 'missing'; } };
  console.warn(`WARNING fallback modules in use (${fallback}):`);
  console.warn(`  react ${v('react')} (project declares ${pkg.dependencies.react}), react-dom ${v('react-dom')}, esbuild ${v('esbuild')}`);
  console.warn(`  lucide-react: ${has('lucide-react') ? 'project copy' : 'placeholder icons (project declares ' + pkg.dependencies['lucide-react'] + ')'}`);
  console.warn('  These UI results are behaviour evidence only, not evidence for the declared toolchain.');
}

const hasLucide = existsSync(path.join(root, 'node_modules/lucide-react'));
const plugins = [{
  name: 'alias',
  setup(b) {
    b.onResolve({ filter: /^@\// }, (a) => ({ path: path.join(root, 'src', a.path.slice(2)) + (existsSync(path.join(root, 'src', a.path.slice(2)) + '.tsx') ? '.tsx' : '.ts') }));
    if (!hasLucide) {
      b.onResolve({ filter: /^lucide-react$/ }, () => ({ path: 'lucide-stub', namespace: 'stub' }));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({
        contents: `import { createElement } from 'react';
const I = (p) => createElement('span', { className: (p.className || '') + ' inline-block rounded-sm bg-current opacity-30', 'aria-hidden': true });
export const AlertTriangle=I, Building2=I, CalendarClock=I, CheckCircle2=I, Clock=I, DoorClosed=I, SearchX=I, SlidersHorizontal=I, Users=I, XCircle=I, Zap=I;`,
        loader: 'js', resolveDir: root,
      }));
    }
  },
}];

mkdirSync(out, { recursive: true });
await esbuild.build({
  entryPoints: [path.join(root, 'src/main.tsx')], bundle: true, outfile: path.join(out, 'app.js'), format: 'iife',
  jsx: 'automatic', loader: { '.css': 'empty' }, define: { 'process.env.NODE_ENV': '"production"' },
  nodePaths: usingFallback ? [fallback] : [], plugins, logLevel: 'error',
});
const css = existsSync(path.join(out, 'app.css')) ? '<link rel="stylesheet" href="app.css">' : '';
writeFileSync(path.join(out, 'index.html'), `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${css}</head><body><div id="root"></div><script src="app.js"></script></body></html>`);
console.log(`built ${path.relative(root, out)} (lucide-react ${hasLucide ? 'real' : 'placeholder icons'})`);
