// One number input used for current time, start and end (replaces three copies of the same markup).
interface NumberFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (text: string) => void;
  max: number;
  min?: number;
  placeholder?: string;
  compact?: boolean;
  ariaLabel?: string;
}

const INPUT = 'rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition';

export default function NumberField({ id, label, value, onChange, max, min = 0, placeholder, compact, ariaLabel }: NumberFieldProps) {
  const input = (
    <input
      id={id}
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      step="1"
      value={value}
      placeholder={placeholder}
      aria-label={ariaLabel}
      onChange={(e) => onChange(e.target.value)}
      className={compact ? `${INPUT} w-20 !px-2 !py-1 font-semibold` : `${INPUT} w-full`}
    />
  );
  if (compact) return (<><label htmlFor={id}>{label}</label>{input}</>);
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-slate-700 mb-2">{label}</label>
      {input}
    </div>
  );
}
