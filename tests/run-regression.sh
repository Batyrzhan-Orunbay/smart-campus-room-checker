#!/usr/bin/env bash
# Practice #09 regression tests (node:test). Needs Node >= 22.18 (built-in TypeScript type stripping).
# No npm install needed. Usage: bash tests/run-regression.sh
set -e
cd "$(dirname "$0")"
rm -rf tmp && mkdir tmp
for f in availability types sampleData; do cp ../src/$f.ts tmp/; done
sed -i "s#from './types'#from './types.ts'#; s#from './sampleData'#from './sampleData.ts'#" tmp/availability.ts
trap 'rm -rf tmp' EXIT
node --test --test-reporter=spec "$@" availability.regression.test.mjs
