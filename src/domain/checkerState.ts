import type { AvailabilityResult, Equipment, Room } from '@/types';
import { checkAvailability } from './availability';
import { filterRooms, nextSelection } from './filters';
import { parseAttendees, validateForm } from './validation';

// All page state transitions as one pure reducer, so F5 (room switching) is testable without a browser.

export interface CheckerState {
  attendeesText: string;
  equipment: Equipment[];
  roomId: string | null;
  currentText: string;
  startText: string;
  endText: string;
  result: AvailabilityResult | null;
}

export type CheckerAction =
  | { type: 'setAttendees'; text: string }
  | { type: 'toggleEquipment'; item: Equipment }
  | { type: 'selectRoom'; roomId: string }
  | { type: 'setTime'; field: 'currentText' | 'startText' | 'endText'; text: string }
  | { type: 'check' }
  | { type: 'reset' };

export function initialState(rooms: readonly Room[], currentText: string): CheckerState {
  return {
    attendeesText: '', equipment: [], roomId: rooms[0]?.id ?? null,
    currentText, startText: '', endText: '', result: null,
  };
}

/** Rooms shown for the current requirements. An invalid attendees value matches no room. */
export function visibleRooms(rooms: readonly Room[], s: Pick<CheckerState, 'attendeesText' | 'equipment'>): Room[] {
  const a = parseAttendees(s.attendeesText);
  if (a.status === 'invalid') return [];
  return filterRooms(rooms, { attendees: a.status === 'ok' ? a.count : null, equipment: s.equipment });
}

export function selectedRoom(rooms: readonly Room[], s: CheckerState): Room | null {
  return rooms.find((r) => r.id === s.roomId) ?? null;
}

/** Runs form validation, then AC1-AC5 against the selected room's own bookings. */
export function evaluate(rooms: readonly Room[], s: CheckerState): AvailabilityResult {
  const v = validateForm(s.currentText, s.startText, s.endText);
  if (!v.ok) return v.result;
  return checkAvailability(selectedRoom(rooms, s), { start: v.start, end: v.end }, v.now);
}

/** F5: after the room changes, a shown result is recomputed for the new room; no result stays no result. */
function withRoom(rooms: readonly Room[], s: CheckerState, roomId: string | null): CheckerState {
  if (roomId === s.roomId) return s;
  const next = { ...s, roomId };
  return { ...next, result: s.result === null || roomId === null ? null : evaluate(rooms, next) };
}

export function checkerReducer(s: CheckerState, action: CheckerAction, rooms: readonly Room[]): CheckerState {
  switch (action.type) {
    case 'setAttendees': {
      const next = { ...s, attendeesText: action.text };
      return withRoom(rooms, next, nextSelection(visibleRooms(rooms, next), s.roomId));
    }
    case 'toggleEquipment': {
      const equipment = s.equipment.includes(action.item)
        ? s.equipment.filter((e) => e !== action.item)
        : [...s.equipment, action.item];
      const next = { ...s, equipment };
      return withRoom(rooms, next, nextSelection(visibleRooms(rooms, next), s.roomId));
    }
    case 'selectRoom':
      return withRoom(rooms, s, action.roomId);
    case 'setTime':
      return { ...s, [action.field]: action.text, result: null }; // editing an input clears a stale result (as before)
    case 'check':
      return { ...s, result: evaluate(rooms, s) };
    case 'reset':
      return { ...s, startText: '', endText: '', result: null };
  }
}
