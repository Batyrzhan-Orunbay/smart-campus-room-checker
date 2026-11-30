// A6 Task 5: regression tests for the confirmed agentic-review findings (written BEFORE the fixes).
import { describe, it, expect } from 'vitest';
import { rooms } from '../../src/data/rooms';
import { checkQuick } from '../../src/domain/quickCheck';
import { quickMessage } from '../../src/components/quickText';

const A101 = rooms[0];
const C310 = rooms.find((r) => r.id === 'c310')!;

describe('review findings (regressions)', () => {
  it('RF1 duration must be plain digits: "1e2", "0x3C", "60.0" are invalid_input, not 100/60/60 minutes', () => {
    for (const d of ['1e2', '0x3C', '60.0', '6O']) expect(checkQuick(A101, '11:30', d, false).reason).toBe('invalid_input');
  });
  it('RF2 whitespace-only duration is missing input (invalid_input), not invalid_duration', () => {
    const r = checkQuick(A101, '11:30', '   ', false);
    expect(r.reason).toBe('invalid_input');
    expect(quickMessage(r)).toBe('Enter the duration as whole minutes.');
  });
  it('RF3 a booking may not run past midnight: 23:30 / 60 is rejected with an end-of-day message', () => {
    const r = checkQuick(A101, '23:30', '60', false);
    expect(r.reason).toBe('invalid_duration');
    expect(quickMessage(r)).toBe('The booking must end by 24:00 (requested end 00:30 next day).');
    expect(checkQuick(A101, '23:00', '60', false).reason).toBe('ok'); // ends exactly at 24:00 -> allowed
  });
  it('RF4 a room blocked in the data is blocked even when the switch is off', () => {
    expect(checkQuick(C310, '11:30', '60', false).reason).toBe('blocked');
  });
  it('RF5 boundary: exactly 120 minutes is allowed (14:00 / 120)', () => {
    expect(checkQuick(A101, '14:00', '120', false).reason).toBe('ok');
  });
});
