// Practice #09 regression tests for BUG-A (touching endpoints) and BUG-B (input mutation).
// Ported from tests/availability.regression.test.mjs: same inputs and expected values; assert -> expect.
// Every test uses a fixed clock (NOW = 540) and a fresh fixture, so no test can affect another.
import { test, expect } from 'vitest';
import { checkAvailability } from '../../src/domain/availability';
import { rooms as sampleRooms } from '../../src/data/rooms';

const NOW = 540; // fixed clock: 09:00

// Fresh fixture for every call: one room with one booking 600-660.
const room = (bookings = [{ id: 'e1', title: 'Existing', start: 600, end: 660 }], blocked = false) => ({
  id: 't', name: 'Test Room', building: 'X', capacity: 10, equipment: [] as never[], blocked, bookings,
});

// ---- BUG-A: touching endpoints must NOT be a conflict (AC4) ----
test('R-A1 AC4 request starts exactly when booking ends (660-720 vs 600-660) -> Available', () => {
  const r = checkAvailability(room(), { start: 660, end: 720 }, NOW);
  expect(r.available).toBe(true);
});

test('R-A2 AC4 request ends exactly when booking starts (541-600 vs 600-660) -> Available', () => {
  const r = checkAvailability(room(), { start: 541, end: 600 }, NOW);
  expect(r.available).toBe(true);
});

test('R-A3 AC4 back-to-back gap between two bookings (660-700 between 600-660 and 700-760) -> Available', () => {
  const two = room([
    { id: 'a', title: 'A', start: 600, end: 660 },
    { id: 'b', title: 'B', start: 700, end: 760 },
  ]);
  expect(checkAvailability(two, { start: 660, end: 700 }, NOW).available).toBe(true);
});

test('R-A4 AC4 guard against over-correction: one-minute overlap (659-720) -> Unavailable/overlap', () => {
  const r = checkAvailability(room(), { start: 659, end: 720 }, NOW);
  expect(r.available).toBe(false);
  expect(r.reason).toBe('overlap');
});

test('R-A5 AC4 guard: one-minute overlap at the other end (541-601) -> Unavailable/overlap', () => {
  const r = checkAvailability(room(), { start: 541, end: 601 }, NOW);
  expect(r.available).toBe(false);
  expect(r.reason).toBe('overlap');
});

// ---- BUG-B: checkAvailability must not change booking data (AC5) ----
test('R-B1 AC5 unsorted bookings keep their original order after a check', () => {
  const r0 = room([
    { id: 'late', title: 'Late', start: 900, end: 960 },
    { id: 'early', title: 'Early', start: 600, end: 660 },
  ]);
  const before = structuredClone(r0);
  const r = checkAvailability(r0, { start: 700, end: 720 }, NOW);
  expect(r.available).toBe(true);
  expect(r0).toEqual(before); // order and values identical
});

test('R-B2 AC5 the bookings array is not modified even when the result is Unavailable', () => {
  const bookings = [
    { id: 'late', title: 'Late', start: 900, end: 960 },
    { id: 'early', title: 'Early', start: 600, end: 660 },
  ];
  const snapshot = structuredClone(bookings);
  const r = checkAvailability(room(bookings), { start: 910, end: 930 }, NOW);
  expect(r.available).toBe(false);
  expect(bookings).toEqual(snapshot);
});

test('R-B3 AC5 repeated identical checks give identical results (no hidden state)', () => {
  const r0 = room([
    { id: 'late', title: 'Late', start: 900, end: 960 },
    { id: 'early', title: 'Early', start: 600, end: 660 },
  ]);
  const first = checkAvailability(r0, { start: 660, end: 720 }, NOW);
  const second = checkAvailability(r0, { start: 660, end: 720 }, NOW);
  expect(second).toEqual(first);
});

test('R-B4 AC5 the shared sample data is unchanged after checking every room', () => {
  const before = structuredClone(sampleRooms);
  for (const rm of sampleRooms) checkAvailability(rm, { start: 700, end: 760 }, NOW);
  expect(sampleRooms).toEqual(before);
});
