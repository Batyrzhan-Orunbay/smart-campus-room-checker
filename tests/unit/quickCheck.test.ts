// A6 common test suite C1-C9: the SAME inputs are run by hand in the Appsmith low-code app.
// Runs the real validation + core + output layers (checkQuick + quickMessage), fixed clock NOW = 09:00.
import { describe, it, expect } from 'vitest';
import { rooms } from '../../src/data/rooms';
import { checkQuick } from '../../src/domain/quickCheck';
import { quickHeading, quickMessage } from '../../src/components/quickText';

const A101 = rooms[0];
const run = (start: string, duration: string, blocked = false) => {
  const d = checkQuick(A101, start, duration, blocked);
  return { reason: d.reason, heading: quickHeading(d), message: quickMessage(d) };
};

describe('A6 common suite (identical to the low-code test table)', () => {
  it('C1 normal: 11:30 / 60 -> Available', () => {
    expect(run('11:30', '60')).toEqual({ reason: 'ok', heading: 'Available', message: 'Room A-101 is available.' });
  });
  it('C2 overlap: 13:30 / 60 -> overlap with Faculty Meeting', () => {
    expect(run('13:30', '60')).toEqual({ reason: 'overlap', heading: 'Not available (overlap)', message: 'Overlaps Faculty Meeting (13:00-14:00).' });
  });
  it('C3 blocked switch on: 11:30 / 60 -> blocked', () => {
    expect(run('11:30', '60', true)).toEqual({ reason: 'blocked', heading: 'Not available (blocked)', message: 'Room A-101 is blocked.' });
  });
  it('C4 boundary: duration 0 -> invalid_duration', () => {
    expect(run('11:30', '0').reason).toBe('invalid_duration');
    expect(run('11:30', '0').message).toBe('The duration must be between 1 and 120 minutes.');
  });
  it('C5 boundary: duration 121 -> invalid_duration', () => {
    expect(run('11:30', '121').reason).toBe('invalid_duration');
  });
  it('Issue #2 regression: 121 minutes names the limit and the requested length; 0 and 120 unchanged', () => {
    expect(run('11:30', '121')).toEqual({ reason: 'invalid_duration', heading: 'Not available (invalid_duration)', message: 'Bookings can be at most 120 minutes. You asked for 121 minutes.' });
    expect(run('11:30', '0').message).toBe('The duration must be between 1 and 120 minutes.');
    expect(run('14:00', '120').reason).toBe('ok');
  });
  it('C6 past start: 08:30 / 60 -> past_start', () => {
    expect(run('08:30', '60')).toEqual({ reason: 'past_start', heading: 'Not available (past_start)', message: 'The start time must be after NOW = 09:00.' });
  });
  it('C7 boundary: 10:00 / 60 touches the 09:00-10:00 lecture -> Available', () => {
    expect(run('10:00', '60').reason).toBe('ok');
  });
  it('C8 error feedback: empty start and duration -> invalid_input with a clear message', () => {
    expect(run('', '')).toEqual({ reason: 'invalid_input', heading: 'Not available (invalid_input)', message: 'Enter a start time as HH:MM (24-hour), e.g. 11:30.' });
  });
  it('C9 repeated operations: same check twice gives the same result and bookings never change', () => {
    const before = structuredClone(A101);
    const first = run('13:30', '60');
    for (const [s, d, b] of [['11:30', '60', false], ['11:30', '60', true], ['11:30', '0', false], ['11:30', '121', false], ['08:30', '60', false], ['10:00', '60', false], ['', '', false]] as const) run(s, d, b);
    expect(run('13:30', '60')).toEqual(first);
    expect(A101).toEqual(before);
  });
});
