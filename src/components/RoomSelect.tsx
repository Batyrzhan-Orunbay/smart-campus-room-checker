import { DoorClosed, SearchX } from 'lucide-react';
import type { Room } from '@/types';

interface RoomSelectProps {
  rooms: Room[];
  roomId: string | null;
  onSelect: (id: string) => void;
}

// Shows only matching rooms, or the F4 empty state.
export default function RoomSelect({ rooms, roomId, onSelect }: RoomSelectProps) {
  return (
    <div>
      <label htmlFor="room-select" className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 mb-2">
        <DoorClosed className="w-4 h-4 text-slate-400" />
        Select a room <span className="font-normal text-slate-400">({rooms.length} matching)</span>
      </label>
      {rooms.length === 0 ? (
        <div role="status" data-testid="empty-state" className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-800">
          <SearchX className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>No rooms match your requirements. Try fewer attendees or fewer equipment items.</span>
        </div>
      ) : (
        <select
          id="room-select"
          value={roomId ?? ''}
          onChange={(e) => onSelect(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition"
        >
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} — {r.building} · {r.capacity} seats{r.blocked ? ' (Blocked)' : ''}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
