import { AlertTriangle, CheckCircle2, Info, ShieldAlert, ArrowRight } from 'lucide-react';

export default function ReadinessMeter({ score = 0, breakdown = {}, compact = false }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const capped = Boolean(breakdown?.capped);
  const baseScore = breakdown?.baseScore ?? safeScore;
  const totalTracked = breakdown?.totalTracked ?? 0;
  const confirmedCount = breakdown?.confirmedCount ?? 0;
  const mentionedCount = breakdown?.mentionedCount ?? 0;
  const unclearCount = breakdown?.unclearCount ?? 0;
  const missingCount = breakdown?.missingCount ?? 0;
  const criticalCount =
    (breakdown?.criticalRiskCount ?? 0) + (breakdown?.unresolvedContradictionCount ?? 0);
  const trackingSource =
    breakdown?.trackingSource === 'checklist' ? 'checklist items' : 'extracted requirements';

  const strokeColor =
    safeScore >= 80 ? '#16A34A' : safeScore >= 50 ? '#2563EB' : '#D97706';

  const barStyle =
    safeScore >= 80
      ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
      : safeScore >= 50
        ? 'bg-gradient-to-r from-[#2563EB] to-[#5B4DF5]'
        : 'bg-gradient-to-r from-amber-500 to-orange-500';

  const textColor =
    safeScore >= 80 ? 'text-emerald-700' : safeScore >= 50 ? 'text-[#1D4ED8]' : 'text-amber-700';

  if (compact) {
    return (
      <div className="w-full">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className={`font-bold tabular-nums ${textColor}`}>{safeScore}% ready</span>
          {capped ? (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
              Capped 60%
            </span>
          ) : (
            <span className="text-[11px] text-slate-400 tabular-nums">
              {confirmedCount}/{totalTracked}
            </span>
          )}
        </div>
        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/70">
          <div
            className={`h-full rounded-full transition-all duration-300 ${barStyle}`}
            style={{ width: `${safeScore}%` }}
          />
        </div>
      </div>
    );
  }

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;

  return (
    <div className="brand-card p-6 sm:p-8 space-y-7">
      {/* Top Hero Row */}
      <div className="flex flex-col md:flex-row md:items-center gap-7">
        <div className="relative w-32 h-32 shrink-0 mx-auto md:mx-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r={radius} fill="none" stroke="#EAEEF6" strokeWidth="9" />
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={strokeColor}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`font-display text-3xl font-extrabold tabular-nums ${textColor}`}>
              {safeScore}%
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Ready
            </span>
          </div>
        </div>

        <div className="flex-1 space-y-3 text-center md:text-left">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
            <h3 className="font-display text-xl font-extrabold text-[#0F1D40] tracking-tight">
              Brief Readiness Dashboard
            </h3>
            {capped && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                <ShieldAlert className="w-3.5 h-3.5" />
                Capped at 60% (base: {baseScore}%)
              </span>
            )}
          </div>

          <p className="text-xs sm:text-sm text-slate-600">
            Tracking <strong className="text-[#0F1D40]">{confirmedCount}</strong> of{' '}
            <strong className="text-[#0F1D40]">{totalTracked}</strong> confirmed {trackingSource}{' '}
            <span className="text-slate-400">
              · Base formula: ({confirmedCount} ÷ {totalTracked || 1}) × 100 = {baseScore}%
            </span>
          </p>

          <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/70">
            <div
              className={`h-full rounded-full transition-all duration-500 ${barStyle}`}
              style={{ width: `${safeScore}%` }}
            />
          </div>
        </div>
      </div>

      {/* Exact Backend Breakdown Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <StatTile label="Confirmed" value={confirmedCount} tone="emerald" />
        <StatTile label="Mentioned" value={mentionedCount} tone="blue" />
        <StatTile label="Unclear" value={unclearCount} tone="amber" />
        <StatTile label="Missing" value={missingCount} tone="purple" />
        <StatTile label="Critical Blockers" value={criticalCount} tone="rose" />
      </div>

      {/* Transparent Explanation */}
      {breakdown.explanation && (
        <div className="flex items-start gap-3 bg-[#F5F7FF] border border-[#DDE5FF] rounded-xl p-4 text-sm text-[#0F1D40]">
          <Info className="w-4 h-4 text-[#2563EB] mt-0.5 shrink-0" />
          <p className="leading-relaxed">{breakdown.explanation}</p>
        </div>
      )}

      {/* Remaining Actions */}
      {Array.isArray(breakdown.remainingActions) && breakdown.remainingActions.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="brand-eyebrow">Remaining Actions</h4>
            <span className="text-xs text-slate-400">
              {breakdown.remainingActions.length} step(s) left
            </span>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {breakdown.remainingActions.map((action, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm text-slate-700 bg-white border border-[#E6EAF4] rounded-xl px-4 py-3"
              >
                <ArrowRight className="w-4 h-4 text-[#2563EB] mt-0.5 shrink-0" />
                <span>{action}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {safeScore >= 80 && !capped && (
        <div className="flex items-center gap-2.5 text-sm font-semibold text-[#15803D] bg-[#DCFCE7] border border-[#BBF7D0] rounded-xl px-4 py-3">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          Strong clarity achieved — this project is ready for final brief generation.
        </div>
      )}

      {capped && (
        <div className="flex items-start gap-2.5 text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
          <span>
            Why capped? A high-severity risk or unresolved contradiction prevents the score from exceeding 60% until reviewed and resolved.
          </span>
        </div>
      )}

      <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-100">
        {breakdown.disclaimer ||
          'Readiness reflects requirement clarity and preparation only; it is not an objective guarantee of project success.'}
      </p>
    </div>
  );
}

function StatTile({ label, value, tone }) {
  const colors = {
    emerald: 'text-[#15803D] bg-[#DCFCE7]/55 border-[#BBF7D0]',
    blue: 'text-[#1D4ED8] bg-[#DBEAFE]/55 border-[#BFDBFE]',
    amber: 'text-[#B45309] bg-[#FEF3C7]/65 border-[#FDE68A]',
    purple: 'text-[#6D28D9] bg-[#EDE9FE]/65 border-[#DDD6FE]',
    rose: 'text-rose-700 bg-rose-50/80 border-rose-200',
  };

  return (
    <div className={`rounded-xl border px-4 py-3.5 ${colors[tone]}`}>
      <div className="text-[10px] font-bold uppercase tracking-[0.08em] opacity-80">{label}</div>
      <div className="font-display text-2xl font-extrabold mt-1 tabular-nums">{value}</div>
    </div>
  );
}
