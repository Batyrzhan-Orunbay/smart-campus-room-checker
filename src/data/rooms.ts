import type { Equipment, Room } from '@/types';

// Fictional catalog (Assignment #04). The four A3 rooms keep their bookings unchanged; E-401 is new.
export const EQUIPMENT_OPTIONS: { id: Equipment; label: string }[] = [
  { id: 'projector', label: 'Projector' },
  { id: 'whiteboard', label: 'Whiteboard' },
  { id: 'computers', label: 'Computers' },
  { id: 'video-conference', label: 'Video conference' },
];

export const rooms: Room[] = [
  {
    id: 'a101',
    name: 'Room A-101',
    building: 'Engineering Block',
    capacity: 40,
    equipment: ['projector', 'whiteboard'],
    blocked: false,
    bookings: [
      { id: 'b1', title: 'Data Structures Lecture', start: 540, end: 600 },
      { id: 'b2', title: 'Faculty Meeting', start: 780, end: 840 },
      { id: 'b3', title: 'Study Group', start: 1020, end: 1080 },
    ],
  },
  {
    id: 'b220',
    name: 'Room B-220',
    building: 'Science Wing',
    capacity: 24,
    equipment: ['projector', 'computers'],
    blocked: false,
    bookings: [
      { id: 'b4', title: 'Physics Lab', start: 600, end: 720 },
      { id: 'b5', title: 'Seminar', start: 900, end: 960 },
    ],
  },
  {
    id: 'c310',
    name: 'Room C-310',
    building: 'Library Tower',
    capacity: 12,
    equipment: ['whiteboard', 'video-conference'],
    blocked: true,
    bookings: [
      { id: 'b6', title: 'Maintenance', start: 0, end: 1440 },
    ],
  },
  {
    id: 'd105',
    name: 'Room D-105',
    building: 'Arts Center',
    capacity: 16,
    equipment: ['whiteboard'],
    blocked: false,
    bookings: [
      { id: 'b7', title: 'Painting Workshop', start: 840, end: 960 },
      { id: 'b8', title: 'Open Studio', start: 1140, end: 1200 },
    ],
  },
  {
    id: 'e401',
    name: 'Room E-401',
    building: 'Business Hall',
    capacity: 80,
    equipment: ['projector', 'whiteboard', 'computers', 'video-conference'],
    blocked: false,
    bookings: [
      { id: 'b9', title: 'Guest Lecture', start: 600, end: 690 },
      { id: 'b10', title: 'Evening Course', start: 1080, end: 1200 },
    ],
  },
];

export const equipmentLabel = (id: Equipment): string =>
  EQUIPMENT_OPTIONS.find((o) => o.id === id)?.label ?? id;
