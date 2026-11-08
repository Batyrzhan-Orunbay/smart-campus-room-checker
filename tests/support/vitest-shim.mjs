// Minimal adapter: lets the Vitest-style test files run on Node's built-in runner (node:test)
// in environments where the vitest package cannot be installed. In Bolt / locally, `npm test` uses real Vitest.
import { describe, it, test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

function matchers(actual, negate) {
  const check = (pass, msg) => { if (negate ? pass : !pass) assert.fail(negate ? `not: ${msg}` : msg); };
  const deepEq = (a, b) => { try { assert.deepStrictEqual(a, b); return true; } catch { return false; } };
  return {
    toBe: (exp) => check(Object.is(actual, exp), `expected ${JSON.stringify(actual)} to be ${JSON.stringify(exp)}`),
    toEqual: (exp) => check(deepEq(actual, exp), `expected ${JSON.stringify(actual)} to equal ${JSON.stringify(exp)}`),
    toStrictEqual: (exp) => check(deepEq(actual, exp), `expected ${JSON.stringify(actual)} to strictly equal ${JSON.stringify(exp)}`),
    toBeNull: () => check(actual === null, `expected ${JSON.stringify(actual)} to be null`),
    toContain: (item) => check(actual.includes(item), `expected ${JSON.stringify(actual)} to contain ${JSON.stringify(item)}`),
    toHaveLength: (n) => check(actual.length === n, `expected length ${actual.length} to be ${n}`),
    toMatch: (re) => check(new RegExp(re).test(actual), `expected ${JSON.stringify(actual)} to match ${re}`),
  };
}
export function expect(actual) { const m = matchers(actual, false); m.not = matchers(actual, true); return m; }
export { describe, it, test, beforeEach };
