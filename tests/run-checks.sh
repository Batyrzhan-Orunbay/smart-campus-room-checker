#!/usr/bin/env bash
# Runs the pure-logic checks (src/availability.ts) with Node >= 22.18 (built-in TypeScript type stripping).
# No npm install needed. Usage: bash tests/run-checks.sh
set -e
cd "$(dirname "$0")"
rm -rf tmp && mkdir tmp
for f in availability types sampleData; do cp ../src/$f.ts tmp/; done
sed -i "s#from './types'#from './types.ts'#; s#from './sampleData'#from './sampleData.ts'#" tmp/availability.ts
node availability.checks.mjs
rm -rf tmp
