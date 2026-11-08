// Form validation moved out of the component: messages must be identical to the A3 version.
import { describe, it, expect } from 'vitest';
import { parseAttendees, validateForm } from '../../src/domain/validation';

const msg = (v: ReturnType<typeof validateForm>) => (v.ok ? 'ok' : v.result.message);

describe('validateForm (same messages as A3 handleCheck)', () => {
  it('V1 invalid current time', () => {
    expect(msg(validateForm('abc', '600', '660'))).toBe('Enter the current time as a whole number of minutes from 0 to 1439.');
  });
  it('V2 empty start -> missing-time message', () => {
    expect(msg(validateForm('540', '', '660'))).toBe('Please enter both a start and an end time.');
  });
  it('V3 "-5" -> invalid-number message (not the missing-time message)', () => {
    expect(msg(validateForm('540', '-5', '60'))).toBe('Times must be whole numbers of minutes from 0 to 1440 (no negatives or decimals).');
  });
  it('V4 valid input returns the parsed minutes', () => {
    expect(validateForm('540', '600', '660')).toEqual({ ok: true, now: 540, start: 600, end: 660 });
  });
});

describe('parseAttendees', () => {
  it('V5 empty = no filter, "0" / "-3" / "2.5" invalid, "25" ok', () => {
    expect(parseAttendees('')).toEqual({ status: 'empty' });
    expect(parseAttendees('0')).toEqual({ status: 'invalid' });
    expect(parseAttendees('-3')).toEqual({ status: 'invalid' });
    expect(parseAttendees('2.5')).toEqual({ status: 'invalid' });
    expect(parseAttendees('25')).toEqual({ status: 'ok', count: 25 });
  });
});
