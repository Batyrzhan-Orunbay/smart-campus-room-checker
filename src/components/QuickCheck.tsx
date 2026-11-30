import { useState } from 'react';
import { CheckCircle2, XCircle, Zap } from 'lucide-react';
import type { Room } from '@/types';
import { checkQuick, type QuickDecision } from '@/domain/quickCheck';
import { formatTime } from '@/domain/availability';
import { quickHeading, quickMessage } from './quickText';

const INPUT = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-400';

// A6 "Quick check" section: presentation only. Validation and rules live in src/domain/quick*.ts.
export default function QuickCheck({ room }: { room: Room }) {
  const [startText, setStartText] = useState('');
  const [durationText, setDurationText] = useState('');
  const [blocked, setBlocked] = useState(false);
  const [decision, setDecision] = useState<QuickDecision | null>(null);

  return (
    <section className="w-full max-w-2xl mx-auto mt-8 bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-200 overflow-hidden" aria-labelledby="quick-title">
      <div className="bg-gradient-to-br from-slate-700 to-slate-600 px-6 py-5 sm:px-8 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center ring-1 ring-emerald-400/30">
          <Zap className="w-5 h-5 text-emerald-300" />
        </div>
        <div>
          <h2 id="quick-title" className="text-lg font-bold text-white">Quick check: {room.name}</h2>
          <p className="text-sm text-slate-300">Start time (HH:MM) + duration · fixed demo clock NOW = 09:00</p>
        </div>
      </div>
      <div className="px-6 py-6 sm:px-8 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="quick-start" className="block text-sm font-semibold text-slate-700 mb-2">Start time (HH:MM)</label>
            <input id="quick-start" type="text" placeholder="11:30" value={startText} onChange={(e) => setStartText(e.target.value)} className={INPUT} />
          </div>
          <div>
            <label htmlFor="quick-duration" className="block text-sm font-semibold text-slate-700 mb-2">Duration (whole minutes)</label>
            <input id="quick-duration" type="text" inputMode="numeric" placeholder="60" value={durationText} onChange={(e) => setDurationText(e.target.value)} className={INPUT} />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input id="quick-blocked" type="checkbox" checked={blocked} onChange={(e) => setBlocked(e.target.checked)} className="w-4 h-4" />
          Room blocked
        </label>
        <button id="quick-check" onClick={() => setDecision(checkQuick(room, startText, durationText, blocked))}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-lg px-5 py-2.5 shadow-sm">
          Check availability
        </button>

        {decision && (
          <div role="status" aria-live="polite" data-testid="quick-result"
            className={`flex items-start gap-3 rounded-lg px-4 py-3 text-sm border ${decision.available ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'}`}>
            {decision.available ? <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" /> : <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />}
            <div>
              <p className="font-semibold" data-testid="quick-heading">{quickHeading(decision)}</p>
              <p className="mt-0.5 text-[13px]" data-testid="quick-message">{quickMessage(decision)}</p>
            </div>
          </div>
        )}

        <table className="w-full text-sm" data-testid="quick-bookings">
          <thead><tr className="text-left text-xs uppercase text-slate-400 border-b border-slate-200"><th className="py-2">Booking</th><th>Start</th><th>End</th></tr></thead>
          <tbody>
            {room.bookings.map((b) => (
              <tr key={b.id} className="border-b border-slate-100"><td className="py-2 text-slate-800">{b.title}</td><td>{formatTime(b.start)}</td><td>{formatTime(b.end)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
