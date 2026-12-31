import { CheckCircle2, ShieldAlert, ArrowRight } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';

export default function RiskCard({ risk, onToggleResolved }) {
  const severityAccent = risk.resolved
    ? 'border-l-emerald-500'
    : risk.severity === 'High'
      ? 'border-l-rose-500'
      : risk.severity === 'Low'
        ? 'border-l-sky-500'
        : 'border-l-amber-500';

  const iconBg = risk.resolved
    ? 'bg-emerald-50 text-emerald-600'
    : risk.severity === 'High'
      ? 'bg-rose-50 text-rose-600'
      : risk.severity === 'Low'
        ? 'bg-sky-50 text-sky-600'
        : 'bg-amber-50 text-amber-600';

  return (
    <div
      className={`brand-card border-l-4 ${severityAccent} p-5 transition-colors ${
        risk.resolved ? 'opacity-85' : ''
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
            <ShieldAlert className="w-4.5 h-4.5" />
          </div>
          <div>
            <h4 className="font-bold text-[#0F1D40] text-sm sm:text-base">{risk.title}</h4>
            {risk.relatedRequirement && (
              <p className="text-xs text-slate-500 mt-0.5">
                Related requirement: <span className="font-medium text-slate-700">{risk.relatedRequirement}</span>
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge value={risk.severity} />
          {risk.resolved && <StatusBadge value="resolved" />}
        </div>
      </div>

      {risk.explanation && (
        <p className="text-sm text-slate-700 leading-relaxed mt-3">{risk.explanation}</p>
      )}

      {risk.impact && (
        <p className="text-xs text-slate-600 mt-2.5">
          <span className="font-semibold text-[#0F1D40]">Potential impact:</span> {risk.impact}
        </p>
      )}

      {risk.suggestedAction && (
        <div className="mt-3.5 flex items-start gap-2 bg-[#F5F7FF] border border-[#E0E7FF] rounded-xl p-3 text-xs text-[#0F1D40]">
          <ArrowRight className="w-3.5 h-3.5 text-[#2563EB] mt-0.5 shrink-0" />
          <span>
            <span className="font-semibold">Suggested action: </span>
            {risk.suggestedAction}
          </span>
        </div>
      )}

      {onToggleResolved && (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => onToggleResolved(risk.id)}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-lg border transition-colors cursor-pointer ${
              risk.resolved
                ? 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {risk.resolved ? 'Reopen Risk' : 'Mark Addressed'}
          </button>
        </div>
      )}
    </div>
  );
}
