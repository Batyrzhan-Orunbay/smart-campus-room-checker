// check:lock - compares package.json dependencies with the lockfile's root entry and installed-package entries.
import { readFileSync } from 'node:fs';
const dir = process.argv[2] || new URL('..', import.meta.url).pathname;
const pkg = JSON.parse(readFileSync(dir + '/package.json', 'utf8'));
const lock = JSON.parse(readFileSync(dir + '/package-lock.json', 'utf8'));
const root = lock.packages[''];
let bad = 0;
for (const kind of ['dependencies', 'devDependencies']) for (const [n, v] of Object.entries(pkg[kind] || {})) {
  const inRoot = (root[kind] || {})[n]; const inTree = lock.packages['node_modules/' + n];
  const ok = inRoot === v && !!inTree; if (!ok) bad++;
  if (!ok) console.log(`MISMATCH ${kind} ${n}: package.json "${v}" | lock root ${inRoot ? '"' + inRoot + '"' : 'missing'} | lock tree ${inTree ? inTree.version : 'missing'}`);
}
console.log(bad ? `${bad} dependency entries out of sync -> npm ci refuses to install` : 'package.json and package-lock.json are in sync');
process.exit(bad ? 1 : 0);
