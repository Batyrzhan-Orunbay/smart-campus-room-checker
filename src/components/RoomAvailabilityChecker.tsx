import { useMemo, useState } from 'react';
import { Clock, DoorClosed, CheckCircle2, XCircle, CalendarClock, Building2, AlertTriangle } from 'lucide-react';
import { sampleRooms, MAX_BOOKING_MINUTES, LAST_MINUTE_OF_DAY } from '@/sampleData';
import { checkAvailability, parseMinutes } from '@/availability';
import type { AvailabilityResult } from '@/types';
import Timeline from './Timeline';

function getSystemTime(): string {
  const now = new Date();
  return String(now.getHours() * 60 + now.getMinutes());
}

export default function RoomAvailabilityChecker() {
  const [roomId, setRoomId] = useState<string>(sampleRooms[0].id);
  const [startTime, setStartTime] = useState<string>('');
  const [endTime, setEndTime] = useState<string>('');
  const [currentTime, setCurrentTime] = useState<string>(getSystemTime);
  const [result, setResult] = useState<AvailabilityResult | null>(null);

  const selectedRoom = useMemo(
    () => sampleRooms.find((r) => r.id === roomId) ?? null,
    [roomId],
  );

  const currentParsed = parseMinutes(currentTime, LAST_MINUTE_OF_DAY);
  const startParsed = parseMinutes(startTime);
  const endParsed = parseMinutes(endTime);
  const currentMinutes = currentParsed.status === 'ok' ? currentParsed.minutes : null;
  const startMin = startParsed.status === 'ok' ? startParsed.minutes : null;
  const endMin = endParsed.status === 'ok' ? endParsed.minutes : null;

  const handleCheck = () => {
    if (currentMinutes === null) {
      setResult({
        available: false,
        message: `Enter the current time as a whole number of minutes from 0 to ${LAST_MINUTE_OF_DAY}.`,
        reason: 'invalid-current-time',
      });
      return;
    }
    if (startParsed.status === 'empty' || endParsed.status === 'empty') {
      setResult({
        available: false,
        message: 'Please enter both a start and an end time.',
        reason: 'missing-time',
      });
      return;
    }
    if (startMin === null || endMin === null) {
      setResult({
        available: false,
        message: 'Times must be whole numbers of minutes from 0 to 1440 (no negatives or decimals).',
        reason: 'invalid-number',
      });
      return;
    }
    const res = checkAvailability(selectedRoom, { start: startMin, end: endMin }, currentMinutes);
    setResult(res);
  };

  const handleReset = () => {
    setStartTime('');
    setEndTime('');
    setResult(null);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-700 px-6 py-5 sm:px-8 sm:py-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-sky-500/20 flex items-center justify-center ring-1 ring-sky-400/30">
              <CalendarClock className="w-6 h-6 text-sky-300" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">Smart Campus Room Availability</h1>
              <p className="text-sm text-slate-300 mt-0.5">Check if a room is free for your time slot</p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-6 sm:px-8 sm:py-7 space-y-5">
          {/* Current time display */}
          <div className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 rounded-lg px-3 py-2 border border-slate-200">
            <Clock className="w-4 h-4 text-slate-400" />
            <label htmlFor="current-time">Current time (minutes):</label>
            <input
              id="current-time"
              type="number"
              inputMode="numeric"
              min="0"
              max={LAST_MINUTE_OF_DAY}
              step="1"
              value={currentTime}
              onChange={(e) => { setCurrentTime(e.target.value); setResult(null); }}
              placeholder="540"
              aria-label="Current time in minutes"
              className="w-20 rounded border border-slate-300 bg-white px-2 py-1 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition"
            />
            <button
              onClick={() => { setCurrentTime(getSystemTime()); setResult(null); }}
              className="ml-auto text-xs text-sky-600 hover:text-sky-700 font-medium"
            >
              Refresh
            </button>
          </div>

          {/* Room selection */}
          <div>
            <label htmlFor="room-select" className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 mb-2">
              <DoorClosed className="w-4 h-4 text-slate-400" />
              Select a room
            </label>
            <select
              id="room-select"
              value={roomId}
              onChange={(e) => { setRoomId(e.target.value); setResult(null); }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition"
            >
              {sampleRooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} — {r.building}{r.blocked ? ' (Blocked)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Time inputs */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="start-time" className="block text-sm font-semibold text-slate-700 mb-2">Start time (minutes)</label>
              <input
                id="start-time"
                type="number"
                inputMode="numeric"
                min="0"
                max="1440"
                step="1"
                placeholder="600"
                value={startTime}
                onChange={(e) => { setStartTime(e.target.value); setResult(null); }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition"
              />
            </div>
            <div>
              <label htmlFor="end-time" className="block text-sm font-semibold text-slate-700 mb-2">End time (minutes)</label>
              <input
                id="end-time"
                type="number"
                inputMode="numeric"
                min="0"
                max="1440"
                step="1"
                placeholder="660"
                value={endTime}
                onChange={(e) => { setEndTime(e.target.value); setResult(null); }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition"
              />
            </div>
          </div>

          <p className="text-xs text-slate-400">
            Maximum booking length: {MAX_BOOKING_MINUTES} minutes. Start must be after the current time.
          </p>

          {/* Action buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleCheck}
              className="flex-1 bg-sky-600 hover:bg-sky-700 active:bg-sky-800 text-white font-semibold text-sm rounded-lg px-4 py-2.5 transition shadow-sm shadow-sky-200"
            >
              Check Availability
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-2.5 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
            >
              Reset
            </button>
          </div>

          {/* Result banner */}
          {result && (
            <div
              role="status"
              aria-live="polite"
              className={`flex items-start gap-3 rounded-lg px-4 py-3 text-sm border ${
                result.available
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {result.available ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-semibold">
                  {result.available ? 'Available' : 'Unavailable'}
                </p>
                <p className="mt-0.5 text-[13px] leading-relaxed">{result.message}</p>
              </div>
            </div>
          )}

          {/* Timeline */}
          {selectedRoom && (
            <div className="border-t border-slate-100 pt-4">
              <div className="flex items-center gap-2 mb-1">
                <Building2 className="w-4 h-4 text-slate-400" />
                <h3 className="text-sm font-semibold text-slate-700">{selectedRoom.name}</h3>
                {selectedRoom.blocked && (
                  <span className="flex items-center gap-1 text-[11px] font-medium text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                    <AlertTriangle className="w-3 h-3" /> Blocked
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mb-1">{selectedRoom.building}</p>
              <Timeline
                room={selectedRoom}
                candidateStart={startMin}
                candidateEnd={endMin}
                currentMinutes={currentMinutes ?? 0}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
