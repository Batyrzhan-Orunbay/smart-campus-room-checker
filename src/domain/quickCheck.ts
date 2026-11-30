// A6 feature "Quick check": core decision layer. Pure: reads the room it is given, never mutates it.
import type { Booking, Room } from '@/types';
import { MAX_BOOKING_MINUTES, MINUTES_PER_DAY } from './rules';
import { validateQuickInput, type QuickReason } from './quickValidation';

/** Fixed demo clock (09:00) so every test is repeatable. Simulated, not the real time. */
export const QUICK_NOW = 540;

export interface QuickDecision {
  available: boolean;
  reason: QuickReason;
  start?: number;
  end?: number;
  field?: 'start' | 'duration';
  conflict?: Booking;
  pastMidnight?: boolean;
  roomName: string;
}

/** Order of checks (shared contract): past_start -> invalid_duration -> blocked -> overlap -> ok. */
export function decideQuick(room: Room, blocked: boolean, start: number, duration: number, now: number = QUICK_NOW): QuickDecision {
  const base = { roomName: room.name, start, end: start + duration };
  if (start <= now) return { ...base, available: false, reason: 'past_start' };
  if (duration <= 0 || duration > MAX_BOOKING_MINUTES) return { ...base, available: false, reason: 'invalid_duration' };
  // Fix RF3 (A6 review): the interval must end by 24:00 (baseline AC1: end <= 1440). 23:30 + 60 was "available".
  if (start + duration > MINUTES_PER_DAY) return { ...base, available: false, reason: 'invalid_duration', pastMidnight: true };
  // Fix RF4 (A6 review): a room blocked in the data stays blocked even if the switch is off.
  if (blocked || room.blocked) return { ...base, available: false, reason: 'blocked' };
  const end = start + duration;
  const conflict = room.bookings.find((b) => start < b.end && b.start < end); // touching endpoints are allowed
  if (conflict) return { ...base, available: false, reason: 'overlap', conflict };
  return { ...base, available: true, reason: 'ok' };
}

/** Validation + decision in one call (used by the UI and the common test suite). */
export function checkQuick(room: Room, startText: string, durationText: string, blocked: boolean, now: number = QUICK_NOW): QuickDecision {
  const input = validateQuickInput(startText, durationText);
  if (!input.ok) return { available: false, reason: 'invalid_input', field: input.field, roomName: room.name };
  return decideQuick(room, blocked, input.start, input.duration, now);
}
