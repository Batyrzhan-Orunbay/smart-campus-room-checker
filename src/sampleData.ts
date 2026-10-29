import type { Room } from './types';

export const MAX_BOOKING_MINUTES = 120;
export const MINUTES_PER_DAY = 1440;
export const LAST_MINUTE_OF_DAY = 1439; // latest valid value for "now"

export const sampleRooms: Room[] = [
  {
    id: 'a101',
    name: 'Room A-101',
    building: 'Engineering Block',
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
    blocked: true,
    bookings: [
      { id: 'b6', title: 'Maintenance', start: 0, end: 1440 },
    ],
  },
  {
    id: 'd105',
    name: 'Room D-105',
    building: 'Arts Center',
    blocked: false,
    bookings: [
      { id: 'b7', title: 'Painting Workshop', start: 840, end: 960 },
      { id: 'b8', title: 'Open Studio', start: 1140, end: 1200 },
    ],
  },
];
