const STYLES = {
  // Risk severities & priorities
  high: { pill: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
  medium: { pill: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-500' },
  low: { pill: 'bg-sky-50 text-sky-700 border-sky-200', dot: 'bg-sky-500' },

  // Standard vibrant requirement categories
  mentioned: { pill: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-600' },
  unclear: { pill: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-500' },
  missing: { pill: 'bg-violet-50 text-violet-700 border-violet-200', dot: 'bg-violet-600' },

  // Checklist & resolution statuses
  confirmed: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  pending: { pill: 'bg-slate-100 text-slate-700 border-slate-200', dot: 'bg-slate-400' },
  unresolved: { pill: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
  resolved: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },

  // Project lifecycle statuses
  analysed: { pill: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-600' },
  clarifying: { pill: 'bg-violet-50 text-violet-700 border-violet-200', dot: 'bg-violet-600' },
  ready: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  brief_generated: { pill: 'bg-indigo-50 text-indigo-700 border-indigo-200', dot: 'bg-indigo-600' },

  // Answer evaluation statuses
  sufficient: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  incomplete: { pill: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-500' },
  contradictory: { pill: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
};

const LABELS = {
  brief_generated: 'Brief Generated',
  analysed: 'Analysed',
  clarifying: 'Clarifying',
  ready: 'Ready',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  mentioned: 'Mentioned',
  unclear: 'Unclear',
  missing: 'Missing',
  confirmed: 'Confirmed',
  pending: 'Pending',
  unresolved: 'Unresolved',
  resolved: 'Resolved',
  sufficient: 'Sufficient',
  incomplete: 'Incomplete',
  contradictory: 'Contradictory',
};

export default function StatusBadge({ value, label, className = '' }) {
  const key = String(value || '').toLowerCase();
  const cfg = STYLES[key] || STYLES.pending;
  const text = label || LABELS[key] || value || 'Pending';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${cfg.pill} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cfg.dot}`} />
      {text}
    </span>
  );
}
