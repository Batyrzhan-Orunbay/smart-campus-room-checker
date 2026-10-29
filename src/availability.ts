import type { Room, IntervalCheck, AvailabilityResult } from './types';
import { MAX_BOOKING_MINUTES, MINUTES_PER_DAY } from './sampleData';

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
  const text = value.trim();
  if (text === '') return { status: 'empty' };
  if (!/^\d+$/.test(text)) return { status: 'invalid' };
  const minutes = Number(text);
  return Number.isSafeInteger(minutes) && minutes <= max
    ? { status: 'ok', minutes }
    : { status: 'invalid' };
}

function overlapsExisting(start: number, end: number, room: Room): boolean {
  // Check bookings in time order so the earliest conflict is found first.
  const ordered = room.bookings.sort((a, b) => a.start - b.start);
  // Touching endpoints are allowed: [a,b) and [b,c) do NOT overlap.
  return ordered.some(
    (b) => start <= b.end && end >= b.start,
  );
}

export function checkAvailability(
  room: Room | null,
  interval: IntervalCheck,
  currentMinutes: number,
): AvailabilityResult {
  if (!room) {
    return {
      available: false,
      message: 'Please select a room.',
      reason: 'no-room',
    };
  }

  const { start, end } = interval;

  // AC1: 0 ≤ start < end ≤ 1440 and start after current time
  if (
    !Number.isInteger(start) ||
    !Number.isInteger(end) ||
    start < 0 ||
    end > MINUTES_PER_DAY ||
    start >= end
  ) {
    return {
      available: false,
      message: 'The time interval is not valid. Start must be earlier than end, and both must be whole minutes within 00:00–24:00.',
      reason: 'invalid-interval',
    };
  }
  if (start <= currentMinutes) {
    return {
      available: false,
      message: `The start time must be after the current time (${formatTime(currentMinutes)}).`,
      reason: 'past-time',
    };
  }

  // AC2: Reject bookings longer than 120 minutes
  if (end - start > MAX_BOOKING_MINUTES) {
    return {
      available: false,
      message: `Bookings cannot be longer than ${MAX_BOOKING_MINUTES} minutes. Your request is ${end - start} minutes.`,
      reason: 'too-long',
    };
  }

  // AC3: Reject when room is blocked
  if (room.blocked) {
    return {
      available: false,
      message: `${room.name} is currently blocked and cannot be booked.`,
      reason: 'blocked',
    };
  }

  // AC4: Reject overlapping intervals (touching endpoints OK)
  if (overlapsExisting(start, end, room)) {
    return {
      available: false,
      message: `${room.name} is already booked during that time. Pick a different interval.`,
      reason: 'overlap',
    };
  }

  // AC5: Available decision — booking data unchanged
  return {
    available: true,
    message: `${room.name} is available from ${formatTime(start)} to ${formatTime(end)}.`,
  };
}

export function formatTime(minutes: number): string {
  const m = ((minutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const h = Math.floor(m / 60);
  const min = m % 60;
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}
