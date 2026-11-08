// Integration: filters -> room selection -> availability check, through the same reducer the UI uses (F5).
import { describe, it, expect } from 'vitest';
import { checkerReducer, initialState, visibleRooms } from '../../src/domain/checkerState';
import type { CheckerAction, CheckerState } from '../../src/domain/checkerState';
import { rooms } from '../../src/data/rooms';

const run = (actions: CheckerAction[], s: CheckerState = initialState(rooms, '540')) =>
  actions.reduce((acc, a) => checkerReducer(acc, a, rooms), s);
const times = (start: string, end: string): CheckerAction[] => [
  { type: 'setTime', field: 'startText', text: start }, { type: 'setTime', field: 'endText', text: end }];

describe('Integration: room switching and filtering (F5)', () => {
  it('I1 the check uses the CHOSEN room bookings: 600-660 is Available in A-101 but booked in B-220', () => {
    const a = run([...times('600', '660'), { type: 'check' }]);
    expect(a.result?.available).toBe(true);
    const b = run([{ type: 'selectRoom', roomId: 'b220' }, ...times('600', '660'), { type: 'check' }]);
    expect(b.result?.available ? '' : (b.result as { reason: string }).reason).toBe('overlap');
  });
  it('I2 F5: switching room after a check refreshes the result for the new room', () => {
    const checked = run([...times('600', '660'), { type: 'check' }]);
    expect(checked.result?.message).toBe('Room A-101 is available from 10:00 to 11:00.');
    const switched = run([{ type: 'selectRoom', roomId: 'b220' }], checked);
    expect(switched.result?.message).toBe('Room B-220 is already booked during that time. Pick a different interval.');
  });
  it('I3 F5: a filter that hides the selected room moves the selection to the first match and refreshes', () => {
    const checked = run([...times('720', '780'), { type: 'check' }]); // A-101 selected, Available
    const filtered = run([{ type: 'toggleEquipment', item: 'computers' }], checked); // A-101 has no computers
    expect(filtered.roomId).toBe('b220');
    expect(filtered.result?.message).toBe('Room B-220 is available from 12:00 to 13:00.');
  });
  it('I4 F4+F5: a filter with no matches clears the selection and the result', () => {
    const checked = run([...times('720', '780'), { type: 'check' }]);
    const none = run([{ type: 'setAttendees', text: '81' }], checked);
    expect(visibleRooms(rooms, none)).toHaveLength(0);
    expect(none.roomId).toBeNull();
    expect(none.result).toBeNull();
  });
  it('I5 editing a time after a check clears the stale result (A3 behaviour kept)', () => {
    const checked = run([...times('600', '660'), { type: 'check' }]);
    expect(run([{ type: 'setTime', field: 'endText', text: '700' }], checked).result).toBeNull();
  });
  it('I6 the selected room stays selected while it still matches the filters', () => {
    const s = run([{ type: 'selectRoom', roomId: 'e401' }, { type: 'setAttendees', text: '50' }]);
    expect(s.roomId).toBe('e401');
  });
});
