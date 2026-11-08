import type { Room } from '@/types';
import { formatTime } from '@/domain/availability';
import { MINUTES_PER_DAY } from '@/domain/rules';

interface TimelineProps {
  room: Room;
  candidateStart: number | null;
  candidateEnd: number | null;
  currentMinutes: number;
}

const HOURS = Array.from({ length: 25 }, (_, i) => i); // 0..24

export default function Timeline({ room, candidateStart, candidateEnd, currentMinutes }: TimelineProps) {
  const pct = (m: number) => (m / MINUTES_PER_DAY) * 100;
  const nowPct = pct(currentMinutes);

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <h4 className="text-sm font-semibold text-slate-700">Today&rsquo;s schedule</h4>
        <div className="flex items-center gap-3 text-[11px] text-slate-500">
          <span className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 rounded-sm bg-sky-500" /> Existing
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 rounded-sm bg-emerald-400" /> Candidate
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 rounded-sm bg-rose-400" /> Blocked
          </span>
        </div>
      </div>

      {/* Track */}
      <div className="relative h-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden">
        {/* Blocked overlay */}
        {room.blocked && (
          <div className="absolute inset-0 bg-rose-200/70" />
        )}

        {/* Existing bookings */}
        {room.bookings.map((b) => (
          <div
            key={b.id}
            className="absolute top-0 bottom-0 bg-sky-500/80 flex items-center justify-center overflow-hidden"
            style={{ left: `${pct(b.start)}%`, width: `${pct(b.end - b.start)}%` }}
            title={`${b.title} (${formatTime(b.start)}–${formatTime(b.end)})`}
          >
            <span className="text-[10px] text-white font-medium whitespace-nowrap px-1 truncate">
              {b.title}
            </span>
          </div>
        ))}

        {/* Candidate interval */}
        {candidateStart !== null && candidateEnd !== null && candidateStart < candidateEnd && (
          <div
            className="absolute top-0 bottom-0 bg-emerald-400/70 border border-emerald-500"
            style={{ left: `${pct(candidateStart)}%`, width: `${pct(candidateEnd - candidateStart)}%` }}
          />
        )}

        {/* Current time marker */}
        <div
          className="absolute top-0 bottom-0 w-px bg-slate-900/50 z-10"
          style={{ left: `${nowPct}%` }}
          title={`Now: ${formatTime(currentMinutes)}`}
        >
          <div className="absolute -top-0 -left-1 w-2 h-2 rounded-full bg-slate-900" />
        </div>
      </div>

      {/* Hour axis */}
      <div className="relative h-5 mt-1">
        {HOURS.filter((h) => h % 3 === 0).map((h) => (
          <div
            key={h}
            className="absolute text-[10px] text-slate-400 -translate-x-1/2"
            style={{ left: `${(h / 24) * 100}%` }}
          >
            {String(h).padStart(2, '0')}:00
          </div>
        ))}
      </div>
    </div>
  );
}
