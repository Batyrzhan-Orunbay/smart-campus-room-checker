import type { AvailabilityResult } from '@/types';
import { LAST_MINUTE_OF_DAY, MINUTES_PER_DAY } from './rules';

type ParsedWholeNumber = { status: 'empty' } | { status: 'invalid' } | { status: 'ok'; value: number };

/**
 * Shared parsing for every numeric text field (A5 Task 3: replaces two copies of the same conditionals).
 * 'empty' = nothing typed; 'invalid' = sign, decimal point, letters, unsafe size, or outside [min, max].
 */
function parseWholeNumber(value: string, min: number, max: number): ParsedWholeNumber {
  const text = value.trim();
  if (text === '') return { status: 'empty' };
  if (!/^\d+$/.test(text)) return { status: 'invalid' };
  const n = Number(text);
  return Number.isSafeInteger(n) && n >= min && n <= max ? { status: 'ok', value: n } : { status: 'invalid' };
}

export type ParsedTime =
  | { status: 'empty' }
  | { status: 'invalid' }
  | { status: 'ok'; minutes: number };

/**
 * Turns the text of a number field into whole minutes after midnight.
 * 'empty' (nothing typed) and 'invalid' (negative, decimal, text, too large)
 * are kept apart so the UI can show the right message for each.
 */
export function parseMinutes(value: string, max: number = MINUTES_PER_DAY): ParsedTime {
  const n = parseWholeNumber(value, 0, max);
  return n.status === 'ok' ? { status: 'ok', minutes: n.value } : n;
}

/** Minutes for a parsed value, or null (one helper instead of three copies in the UI). */
export const minutesOrNull = (p: ParsedTime): number | null => (p.status === 'ok' ? p.minutes : null);

export type FormValidation =
  | { ok: true; now: number; start: number; end: number }
  | { ok: false; result: AvailabilityResult };

/** Form-level validation, moved unchanged out of handleCheck() in the component. Messages are identical. */
export function validateForm(currentText: string, startText: string, endText: string): FormValidation {
  const now = parseMinutes(currentText, LAST_MINUTE_OF_DAY);
  const start = parseMinutes(startText);
  const end = parseMinutes(endText);
  if (now.status !== 'ok') {
    return { ok: false, result: {
      available: false,
      message: `Enter the current time as a whole number of minutes from 0 to ${LAST_MINUTE_OF_DAY}.`,
      reason: 'invalid-current-time',
    } };
  }
  if (start.status === 'empty' || end.status === 'empty') {
    return { ok: false, result: {
      available: false,
      message: 'Please enter both a start and an end time.',
      reason: 'missing-time',
    } };
  }
  if (start.status !== 'ok' || end.status !== 'ok') {
    return { ok: false, result: {
      available: false,
      message: `Times must be whole numbers of minutes from 0 to ${MINUTES_PER_DAY} (no negatives or decimals).`,
      reason: 'invalid-number',
    } };
  }
  return { ok: true, now: now.minutes, start: start.minutes, end: end.minutes };
}

export type ParsedAttendees =
  | { status: 'empty' }
  | { status: 'invalid' }
  | { status: 'ok'; count: number };

/** Attendees field: empty = no capacity filter; must otherwise be a whole number >= 1. */
export function parseAttendees(value: string): ParsedAttendees {
  const n = parseWholeNumber(value, 1, Number.MAX_SAFE_INTEGER);
  return n.status === 'ok' ? { status: 'ok', count: n.value } : n;
}
