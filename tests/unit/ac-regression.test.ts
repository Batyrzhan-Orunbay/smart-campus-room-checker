// Original Lesson #07 checks (AC1-AC5), ported case-for-case from tests/availability.checks.mjs (34 checks).
// Only the import paths changed (src/availability.ts -> src/domain/*); inputs and expected values are identical.
import { describe, it, expect } from 'vitest';
import { checkAvailability } from '../../src/domain/availability';
import { parseMinutes } from '../../src/domain/validation';
import { rooms } from '../../src/data/rooms';
import type { Room } from '../../src/types';

const base: Room = { id: 't', name: 'Test', building: 'X', capacity: 10, equipment: [], blocked: false,
  bookings: [{ id: '1', title: 'e', start: 600, end: 660 }] };
const multi: Room = { ...base, bookings: [{ id: 'a', title: 'a', start: 600, end: 660 }, { id: 'b', title: 'b', start: 700, end: 760 }] };

const cases: [string, Room, number, number, number, boolean][] = [
  ['touching 660-720', base, 660, 720, 540, true],
  ['overlap 630-690', base, 630, 690, 540, false],
  ['blocked 660-720', { ...base, blocked: true }, 660, 720, 540, false],
  ['exactly 120 : 720-840', base, 720, 840, 540, true],
  ['121 min : 720-841', base, 720, 841, 540, false],
  ['starts now 540-570', base, 540, 570, 540, false],
  ['reversed 700-650', base, 700, 650, 540, false],
  ['end>1440 1380-1441', base, 1380, 1441, 540, false],
  ['start 0, now 0', { ...base, bookings: [] }, 0, 60, 0, false],
  ['1439-1440 now 1438', { ...base, bookings: [] }, 1439, 1440, 1438, true],
  ['non-integer 700.5-760', base, 700.5, 760, 540, false],
  ['touching start 541-600', base, 541, 600, 540, true],
  ['before now 500-530', base, 500, 530, 540, false],
  ['one minute after now 541-570', base, 541, 570, 540, true],
  ['zero length 700-700', base, 700, 700, 540, false],
  ['negative start -10-30', { ...base, bookings: [] }, -10, 30, 0, false],
  ['ends at 1440: 1320-1440', { ...base, bookings: [] }, 1320, 1440, 0, true],
  ['now 1439: 1439-1440', { ...base, bookings: [] }, 1439, 1440, 1439, false],
  ['inside existing 610-650', base, 610, 650, 540, false],
  ['covers existing 590-670', base, 590, 670, 540, false],
  ['unsorted bookings 910-930', { ...base, bookings: [{ id: 'a', title: 'a', start: 900, end: 960 }, { id: 'b', title: 'b', start: 600, end: 660 }] }, 910, 930, 540, false],
  ['multi: gap 660-700', multi, 660, 700, 540, true],
  ['multi: hits two 650-710', multi, 650, 710, 540, false],
];

describe('L07 checkAvailability (AC1-AC4)', () => {
  for (const [name, room, start, end, now, expected] of cases) {
    it(name, () => { expect(checkAvailability(room, { start, end }, now).available).toBe(expected); });
  }
});

const parseCases: [string, number | undefined, unknown][] = [
  ['', undefined, { status: 'empty' }],
  ['   ', undefined, { status: 'empty' }],
  ['-5', undefined, { status: 'invalid' }],
  ['60.5', undefined, { status: 'invalid' }],
  ['1500', undefined, { status: 'invalid' }],
  ['abc', undefined, { status: 'invalid' }],
  ['600', undefined, { status: 'ok', minutes: 600 }],
  ['1440', undefined, { status: 'ok', minutes: 1440 }],
  ['1440', 1439, { status: 'invalid' }],
  ['1439', 1439, { status: 'ok', minutes: 1439 }],
];

describe('L07 parseMinutes', () => {
  for (const [value, max, want] of parseCases) {
    it(`parse ${JSON.stringify(value)} ${max ?? ''}`, () => { expect(parseMinutes(value, max)).toEqual(want); });
  }
});

describe('L07 AC5', () => {
  it('data unchanged', () => {
    const before = JSON.stringify(rooms);
    checkAvailability(rooms[0], { start: 560, end: 590 }, 540);
    expect(JSON.stringify(rooms)).toBe(before);
  });
});
