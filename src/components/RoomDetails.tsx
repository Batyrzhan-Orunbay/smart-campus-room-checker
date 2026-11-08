import { AlertTriangle, Building2, Users } from 'lucide-react';
import type { Room } from '@/types';
import { equipmentLabel } from '@/data/rooms';
import Timeline from './Timeline';

interface RoomDetailsProps {
  room: Room;
  candidateStart: number | null;
  candidateEnd: number | null;
  currentMinutes: number;
}

// Selected room header (capacity, equipment, blocked badge) + its own bookings timeline.
export default function RoomDetails({ room, candidateStart, candidateEnd, currentMinutes }: RoomDetailsProps) {
  return (
    <div className="border-t border-slate-100 pt-4" data-testid="room-details">
      <div className="flex flex-wrap items-center gap-2 mb-1">
        <Building2 className="w-4 h-4 text-slate-400" />
        <h3 className="text-sm font-semibold text-slate-700">{room.name}</h3>
        {room.blocked && (
          <span className="flex items-center gap-1 text-[11px] font-medium text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
            <AlertTriangle className="w-3 h-3" /> Blocked
          </span>
        )}
      </div>
      <p className="text-xs text-slate-400">{room.building}</p>
      <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[11px]">
        <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">
          <Users className="w-3 h-3" /> {room.capacity} seats
        </span>
        {room.equipment.map((e) => (
          <span key={e} className="rounded-full bg-sky-50 px-2 py-0.5 text-sky-700">{equipmentLabel(e)}</span>
        ))}
      </div>
      <Timeline room={room} candidateStart={candidateStart} candidateEnd={candidateEnd} currentMinutes={currentMinutes} />
    </div>
  );
}
