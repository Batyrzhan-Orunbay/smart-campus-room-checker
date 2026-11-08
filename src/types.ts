export type Equipment = 'projector' | 'whiteboard' | 'computers' | 'video-conference';

export interface Booking {
  id: string;
  title: string;
  start: number; // minutes from 00:00
  end: number;
}

export interface Room {
  id: string;
  name: string;
  building: string;
  capacity: number; // maximum number of attendees
  equipment: Equipment[];
  blocked: boolean;
  bookings: Booking[];
}

export interface IntervalCheck {
  start: number;
  end: number;
}

export type AvailabilityResult =
  | { available: true; message: string }
  | { available: false; message: string; reason: string };

/** User requirements for the room list (F1, F2). attendees === null means "no capacity filter". */
export interface RoomRequirements {
  attendees: number | null;
  equipment: Equipment[];
}
