export interface Room {
  id: string;
  name: string;
  building: string;
  blocked: boolean;
  bookings: Booking[];
}

export interface Booking {
  id: string;
  title: string;
  start: number; // minutes from 00:00
  end: number;
}

export interface IntervalCheck {
  start: number;
  end: number;
}

export type AvailabilityResult =
  | { available: true; message: string }
  | { available: false; message: string; reason: string };
