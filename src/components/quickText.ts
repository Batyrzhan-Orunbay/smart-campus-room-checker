// A6 feature "Quick check": user-facing output layer. Turns a decision into the exact sentence shown
// (same wording as the Appsmith version so both implementations produce identical output).
import type { QuickDecision } from '@/domain/quickCheck';
import { formatTime } from '@/domain/availability';
import { QUICK_NOW } from '@/domain/quickCheck';
import { MAX_BOOKING_MINUTES } from '@/domain/rules';

export function quickMessage(d: QuickDecision): string {
  switch (d.reason) {
    case 'invalid_input':
      return d.field === 'start' ? 'Enter a start time as HH:MM (24-hour), e.g. 11:30.' : 'Enter the duration as whole minutes.';
    case 'past_start':
      return `The start time must be after NOW = ${formatTime(QUICK_NOW)}.`;
    case 'invalid_duration':
      if (d.pastMidnight) return `The booking must end by 24:00 (requested end ${formatTime(d.end!)} next day).`;
      // Issue #1: say what the user asked for when the request is longer than the limit.
      if (d.start !== undefined && d.end !== undefined && d.end - d.start > MAX_BOOKING_MINUTES)
        return `Bookings can be at most ${MAX_BOOKING_MINUTES} minutes. You asked for ${d.end - d.start} minutes.`;
      return 'The duration must be between 1 and 120 minutes.';
    case 'blocked':
      return `${d.roomName} is blocked.`;
    case 'overlap':
      return `Overlaps ${d.conflict!.title} (${formatTime(d.conflict!.start)}-${formatTime(d.conflict!.end)}).`;
    case 'ok':
      return `${d.roomName} is available.`;
  }
}

/** Banner heading, e.g. "Available" or "Not available (overlap)". */
export const quickHeading = (d: QuickDecision) => (d.available ? 'Available' : `Not available (${d.reason})`);
