// A6 feature "Quick check": input validation layer (no React, no rules).
// Contract shared with the Appsmith low-code version: start = HH:MM text, duration = whole minutes.

export type QuickReason = 'ok' | 'overlap' | 'blocked' | 'past_start' | 'invalid_duration' | 'invalid_input';

export type QuickInput =
  | { ok: true; start: number; duration: number }
  | { ok: false; reason: 'invalid_input'; field: 'start' | 'duration' };

const HHMM = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** "11:30" -> 690. Two-digit 24-hour format only; anything else -> null. */
export function parseHHMM(text: string): number | null {
  const m = HHMM.exec(String(text ?? '').trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

/** Checks the two text fields. Range rules (past start, 1-120 minutes) belong to the core layer. */
export function validateQuickInput(startText: string, durationText: string): QuickInput {
  const start = parseHHMM(startText);
  if (start === null) return { ok: false, reason: 'invalid_input', field: 'start' };
  // Fix RF1/RF2 (A6 review): plain digits only. Number() alone accepted "1e2" (100), "0x3C" (60),
  // "60.0" (60) and turned whitespace into 0. Range (1-120) is still decided by the core layer.
  const text = String(durationText ?? '').trim();
  if (!/^\d+$/.test(text) || !Number.isSafeInteger(Number(text))) return { ok: false, reason: 'invalid_input', field: 'duration' };
  return { ok: true, start, duration: Number(text) };
}
