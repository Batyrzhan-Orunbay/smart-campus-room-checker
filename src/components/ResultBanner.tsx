import { CheckCircle2, XCircle } from 'lucide-react';
import type { AvailabilityResult } from '@/types';

// Available / Unavailable banner (unchanged look and wording from A3).
export default function ResultBanner({ result }: { result: AvailabilityResult }) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="result"
      className={`flex items-start gap-3 rounded-lg px-4 py-3 text-sm border ${
        result.available ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
      }`}
    >
      {result.available ? (
        <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
      ) : (
        <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
      )}
      <div>
        <p className="font-semibold">{result.available ? 'Available' : 'Unavailable'}</p>
        <p className="mt-0.5 text-[13px] leading-relaxed">{result.message}</p>
      </div>
    </div>
  );
}
