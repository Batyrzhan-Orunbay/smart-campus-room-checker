// New feature tests: room catalog and filtering rules F1-F4.
import { describe, it, expect } from 'vitest';
import { filterRooms, matchesRequirements, nextSelection } from '../../src/domain/filters';
import { checkAvailability } from '../../src/domain/availability';
import { rooms } from '../../src/data/rooms';

const ids = (list: { id: string }[]) => list.map((r) => r.id);
const byId = (id: string) => rooms.find((r) => r.id === id)!;

describe('Catalog', () => {
  it('C1 has at least four fictional rooms with unique ids and all required fields', () => {
    expect(rooms.length >= 4).toBe(true);
    expect(new Set(ids(rooms)).size).toBe(rooms.length);
    for (const r of rooms) {
      expect(typeof r.name).toBe('string');
      expect(Number.isInteger(r.capacity) && r.capacity > 0).toBe(true);
      expect(Array.isArray(r.equipment)).toBe(true);
      expect(typeof r.blocked).toBe('boolean');
      expect(Array.isArray(r.bookings)).toBe(true);
    }
  });
});

describe('F1 capacity filter', () => {
  it('F1-a BOUNDARY exact capacity: 24 attendees keeps B-220 (capacity 24)', () => {
    expect(matchesRequirements(byId('b220'), { attendees: 24, equipment: [] })).toBe(true);
  });
  it('F1-b BOUNDARY insufficient capacity: 25 attendees removes B-220', () => {
    expect(matchesRequirements(byId('b220'), { attendees: 25, equipment: [] })).toBe(false);
  });
  it('F1-c 30 attendees shows only rooms with capacity >= 30', () => {
    expect(ids(filterRooms(rooms, { attendees: 30, equipment: [] }))).toEqual(['a101', 'e401']);
  });
  it('F1-d no attendees value applies no capacity filter', () => {
    expect(filterRooms(rooms, { attendees: null, equipment: [] })).toHaveLength(rooms.length);
  });
});

describe('F2 equipment filter (ALL selected items)', () => {
  it('F2-a projector + computers -> only rooms having both', () => {
    expect(ids(filterRooms(rooms, { attendees: null, equipment: ['projector', 'computers'] }))).toEqual(['b220', 'e401']);
  });
  it('F2-b a room with only SOME of the items is excluded (A-101 has projector but no computers)', () => {
    expect(matchesRequirements(byId('a101'), { attendees: null, equipment: ['projector', 'computers'] })).toBe(false);
  });
  it('F2-c capacity and equipment combine: 20 attendees + whiteboard -> A-101, E-401', () => {
    expect(ids(filterRooms(rooms, { attendees: 20, equipment: ['whiteboard'] }))).toEqual(['a101', 'e401']);
  });
});

describe('F3 blocked rooms', () => {
  it('F3-a a blocked room is never reported as available, for any valid interval', () => {
    const blocked = rooms.filter((r) => r.blocked);
    expect(blocked.length > 0).toBe(true);
    for (const r of blocked) for (const [s, e] of [[600, 660], [700, 820], [1380, 1440]]) {
      const res = checkAvailability(r, { start: s, end: e }, 540);
      expect(res.available).toBe(false);
    }
  });
  it('F3-b a blocked room that matches the filters stays visible (marked) but is rejected with reason "blocked"', () => {
    const visible = filterRooms(rooms, { attendees: 10, equipment: ['video-conference'] });
    expect(ids(visible)).toContain('c310');
    const res = checkAvailability(byId('c310'), { start: 660, end: 720 }, 540);
    expect(res.available ? '' : res.reason).toBe('blocked');
  });
});

describe('F4 empty state', () => {
  it('F4-a 81 attendees (largest room seats 80) -> no rooms', () => {
    expect(filterRooms(rooms, { attendees: 81, equipment: [] })).toHaveLength(0);
  });
  it('F4-b 90 attendees + computers -> no rooms, and the selection becomes null', () => {
    const visible = filterRooms(rooms, { attendees: 90, equipment: ['computers'] });
    expect(visible).toHaveLength(0);
    expect(nextSelection(visible, 'a101')).toBeNull();
  });
});

describe('Filtering is read-only (AC5 for the catalog)', () => {
  it('filterRooms does not change the catalog or its order', () => {
    const before = structuredClone(rooms);
    filterRooms(rooms, { attendees: 20, equipment: ['projector'] });
    expect(rooms).toEqual(before);
  });
});
