import { SlidersHorizontal } from 'lucide-react';
import type { Equipment } from '@/types';
import { EQUIPMENT_OPTIONS } from '@/data/rooms';

interface RoomFiltersProps {
  attendeesText: string;
  attendeesInvalid: boolean;
  equipment: Equipment[];
  onAttendees: (text: string) => void;
  onToggle: (item: Equipment) => void;
}

// F1 (attendees) and F2 (required equipment) inputs. Presentation only.
export default function RoomFilters({ attendeesText, attendeesInvalid, equipment, onAttendees, onToggle }: RoomFiltersProps) {
  return (
    <fieldset className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 space-y-3">
      <legend className="flex items-center gap-1.5 px-1 text-sm font-semibold text-slate-700">
        <SlidersHorizontal className="w-4 h-4 text-slate-400" /> Room requirements
      </legend>
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="attendees" className="text-sm text-slate-600">Attendees</label>
        <input
          id="attendees"
          type="number"
          inputMode="numeric"
          min="1"
          step="1"
          placeholder="any"
          value={attendeesText}
          onChange={(e) => onAttendees(e.target.value)}
          aria-invalid={attendeesInvalid}
          aria-describedby={attendeesInvalid ? 'attendees-error' : undefined}
          className="w-24 rounded border border-slate-300 bg-white px-2 py-1 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
        />
        {attendeesInvalid && (
          <span id="attendees-error" className="text-xs text-rose-600">Enter a whole number of at least 1.</span>
        )}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-2" role="group" aria-label="Required equipment">
        {EQUIPMENT_OPTIONS.map((o) => (
          <label key={o.id} className="flex items-center gap-1.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={equipment.includes(o.id)}
              onChange={() => onToggle(o.id)}
              className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-400"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
