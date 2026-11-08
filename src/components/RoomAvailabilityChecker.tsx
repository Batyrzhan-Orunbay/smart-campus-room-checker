import { useReducer } from 'react';
import { CalendarClock, Clock } from 'lucide-react';
import { rooms } from '@/data/rooms';
import { LAST_MINUTE_OF_DAY, MAX_BOOKING_MINUTES, MINUTES_PER_DAY } from '@/domain/rules';
import { minutesOrNull, parseAttendees, parseMinutes } from '@/domain/validation';
import { checkerReducer, initialState, selectedRoom, visibleRooms } from '@/domain/checkerState';
import type { CheckerAction, CheckerState } from '@/domain/checkerState';
import NumberField from './NumberField';
import RoomFilters from './RoomFilters';
import RoomSelect from './RoomSelect';
import ResultBanner from './ResultBanner';
import RoomDetails from './RoomDetails';

function getSystemTime(): string {
  const now = new Date();
  return String(now.getHours() * 60 + now.getMinutes());
}

const reducer = (s: CheckerState, a: CheckerAction) => checkerReducer(s, a, rooms);

// Page composition only: state lives in the pure reducer, rules in src/domain, data in src/data.
export default function RoomAvailabilityChecker() {
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState(rooms, getSystemTime()));
  const visible = visibleRooms(rooms, state);
  const room = selectedRoom(rooms, state);
  const currentMinutes = minutesOrNull(parseMinutes(state.currentText, LAST_MINUTE_OF_DAY));
  const setTime = (field: 'currentText' | 'startText' | 'endText') => (text: string) => dispatch({ type: 'setTime', field, text });

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-br from-slate-800 to-slate-700 px-6 py-5 sm:px-8 sm:py-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-sky-500/20 flex items-center justify-center ring-1 ring-sky-400/30">
              <CalendarClock className="w-6 h-6 text-sky-300" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">Smart Campus Room Availability</h1>
              <p className="text-sm text-slate-300 mt-0.5">Find a room that fits your group, then check your time slot</p>
            </div>
          </div>
        </div>

        <div className="px-6 py-6 sm:px-8 sm:py-7 space-y-5">
          <div className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 rounded-lg px-3 py-2 border border-slate-200">
            <Clock className="w-4 h-4 text-slate-400" />
            <NumberField compact id="current-time" label="Current time (minutes):" ariaLabel="Current time in minutes"
              value={state.currentText} onChange={setTime('currentText')} max={LAST_MINUTE_OF_DAY} placeholder="540" />
            <button onClick={() => setTime('currentText')(getSystemTime())} className="ml-auto text-xs text-sky-600 hover:text-sky-700 font-medium">
              Refresh
            </button>
          </div>

          <RoomFilters
            attendeesText={state.attendeesText}
            attendeesInvalid={parseAttendees(state.attendeesText).status === 'invalid'}
            equipment={state.equipment}
            onAttendees={(text) => dispatch({ type: 'setAttendees', text })}
            onToggle={(item) => dispatch({ type: 'toggleEquipment', item })}
          />

          <RoomSelect rooms={visible} roomId={state.roomId} onSelect={(roomId) => dispatch({ type: 'selectRoom', roomId })} />

          <div className="grid grid-cols-2 gap-4">
            <NumberField id="start-time" label="Start time (minutes)" value={state.startText} onChange={setTime('startText')} max={MINUTES_PER_DAY} placeholder="600" />
            <NumberField id="end-time" label="End time (minutes)" value={state.endText} onChange={setTime('endText')} max={MINUTES_PER_DAY} placeholder="660" />
          </div>

          <p className="text-xs text-slate-400">
            Maximum booking length: {MAX_BOOKING_MINUTES} minutes. Start must be after the current time.
          </p>

          <div className="flex gap-3">
            <button
              onClick={() => dispatch({ type: 'check' })}
              disabled={room === null}
              className="flex-1 bg-sky-600 hover:bg-sky-700 active:bg-sky-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-lg px-4 py-2.5 transition shadow-sm shadow-sky-200"
            >
              Check Availability
            </button>
            <button onClick={() => dispatch({ type: 'reset' })} className="px-4 py-2.5 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition">
              Reset
            </button>
          </div>

          {state.result && <ResultBanner result={state.result} />}

          {room && (
            <RoomDetails
              room={room}
              candidateStart={minutesOrNull(parseMinutes(state.startText))}
              candidateEnd={minutesOrNull(parseMinutes(state.endText))}
              currentMinutes={currentMinutes ?? 0}
            />
          )}
        </div>
      </div>
    </div>
  );
}
