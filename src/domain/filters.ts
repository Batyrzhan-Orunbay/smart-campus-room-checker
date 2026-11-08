import type { Room, RoomRequirements } from '@/types';

/** F1 + F2: capacity >= attendees AND the room has ALL required equipment. Pure; never mutates rooms. */
export function matchesRequirements(room: Room, req: RoomRequirements): boolean {
  const capacityOk = req.attendees === null || room.capacity >= req.attendees; // F1
  const equipmentOk = req.equipment.every((item) => room.equipment.includes(item)); // F2
  return capacityOk && equipmentOk;
}

/**
 * Rooms that satisfy the requirements, in catalog order. Blocked rooms stay visible (marked in the UI)
 * because AC3/F3 already guarantee they are never reported as available.
 */
export function filterRooms(rooms: readonly Room[], req: RoomRequirements): Room[] {
  return rooms.filter((room) => matchesRequirements(room, req));
}

/**
 * F5: which room should be selected after the visible list changes.
 * Keeps the current room while it is still visible; otherwise the first visible room; null if none (F4).
 */
export function nextSelection(visible: readonly Room[], currentId: string | null): string | null {
  if (currentId !== null && visible.some((r) => r.id === currentId)) return currentId;
  return visible.length > 0 ? visible[0].id : null;
}
