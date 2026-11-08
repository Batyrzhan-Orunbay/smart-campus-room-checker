// Node resolve hook for the fallback runner: 'vitest' -> shim, '@/x' -> src/x, and extensionless .ts imports.
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export async function resolve(specifier, context, next) {
  if (specifier === 'vitest') return next(pathToFileURL(path.join(root, 'tests/support/vitest-shim.mjs')).href, context);
  let spec = specifier;
  if (spec.startsWith('@/')) spec = pathToFileURL(path.join(root, 'src', spec.slice(2))).href;
  if ((spec.startsWith('.') || spec.startsWith('file:')) && !path.extname(spec)) {
    const base = spec.startsWith('file:') ? fileURLToPath(spec) : fileURLToPath(new URL(spec, context.parentURL));
    if (existsSync(base + '.ts')) return next(pathToFileURL(base + '.ts').href, context);
  }
  return next(spec, context);
}
