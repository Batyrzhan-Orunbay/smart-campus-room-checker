// Builds the real app (src/main.tsx) into tests/ui/.build for the browser UI test.
// Uses esbuild (bundled with Vite). If lucide-react is not installed (offline sandbox), icons are replaced
// by an empty placeholder so behaviour can still be tested; with node_modules installed the real icons are used.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const out = path.join(root, 'tests/ui/.build');
const fallback = process.env.FALLBACK_NODE_MODULES || '/opt/npm-tools/node_modules';
const req = createRequire(path.join(root, 'package.json'));
const tryReq = (m) => { try { return req(m); } catch { return createRequire(path.join(fallback, 'x.js'))(m); } };
const esbuild = tryReq('esbuild');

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
export const AlertTriangle=I, Building2=I, CalendarClock=I, CheckCircle2=I, Clock=I, DoorClosed=I, SearchX=I, SlidersHorizontal=I, Users=I, XCircle=I;`,
        loader: 'js', resolveDir: root,
      }));
    }
  },
}];

mkdirSync(out, { recursive: true });
await esbuild.build({
  entryPoints: [path.join(root, 'src/main.tsx')], bundle: true, outfile: path.join(out, 'app.js'), format: 'iife',
  jsx: 'automatic', loader: { '.css': 'empty' }, define: { 'process.env.NODE_ENV': '"production"' },
  nodePaths: existsSync(path.join(root, 'node_modules/react')) ? [] : [fallback], plugins, logLevel: 'error',
});
const css = existsSync(path.join(out, 'app.css')) ? '<link rel="stylesheet" href="app.css">' : '';
writeFileSync(path.join(out, 'index.html'), `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${css}</head><body><div id="root"></div><script src="app.js"></script></body></html>`);
console.log(`built ${path.relative(root, out)} (lucide-react ${hasLucide ? 'real' : 'placeholder icons'})`);
