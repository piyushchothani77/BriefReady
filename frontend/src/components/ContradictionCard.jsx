import { useState } from 'react';
import { GitCompareArrows, CheckCircle2, RotateCcw } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';

export default function ContradictionCard({ contradiction, onUpdate }) {
  const [note, setNote] = useState(contradiction.resolutionNote || '');
  const isResolved = contradiction.status === 'resolved';

  function handleResolve() {
    onUpdate({
      ...contradiction,
      status: 'resolved',
      resolutionNote: note.trim() || 'Reviewed and resolved manually.',
    });
  }

  function handleReopen() {
    onUpdate({
      ...contradiction,
      status: 'unresolved',
    });
  }

  return (
    <div
      className={`brand-card p-5 sm:p-6 space-y-4 border-l-4 ${
        isResolved ? 'border-l-emerald-500' : 'border-l-rose-500'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              isResolved ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-rose-50 text-rose-600'
            }`}
          >
            <GitCompareArrows className="w-4.5 h-4.5" />
          </div>
          <div>
            <h4 className="font-bold text-[#0F1D40] text-sm sm:text-base">
              {contradiction.relatedRequirement || 'Conflicting Requirement'}
            </h4>
            <p className="text-[11px] text-slate-500">
              Human review required — never resolved silently
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge value={contradiction.severity} />
          <StatusBadge value={isResolved ? 'resolved' : 'unresolved'} />
        </div>
      </div>

      {/* Side-by-side comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 relative">
        <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4">
          <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#1D4ED8] mb-1.5">
            Original / Earlier Statement
          </div>
          <p className="text-sm font-medium text-[#0F1D40] leading-relaxed">
            “{contradiction.originalStatement}”
          </p>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4">
          <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-rose-700 mb-1.5">
            New Conflicting Statement
          </div>
          <p className="text-sm font-medium text-rose-950 leading-relaxed">
            “{contradiction.conflictingStatement}”
          </p>
        </div>
      </div>

      {contradiction.explanation && (
        <p className="text-sm text-slate-700 leading-relaxed">{contradiction.explanation}</p>
      )}

      {contradiction.resolutionQuestion && (
        <div className="rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] p-3.5 text-xs text-[#4C1D95]">
          <span className="font-bold">Suggested question for client: </span>
          {contradiction.resolutionQuestion}
        </div>
      )}

      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center gap-3">
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          disabled={isResolved}
          placeholder="Add resolution note (e.g., Client confirmed COD only at launch)..."
          className="flex-1 text-sm px-3.5 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] disabled:bg-slate-50 disabled:text-slate-500"
        />
        {isResolved ? (
          <button
            type="button"
            onClick={handleReopen}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reopen Conflict
          </button>
        ) : (
          <button
            type="button"
            onClick={handleResolve}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shrink-0 shadow-sm"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Mark Resolved
          </button>
        )}
      </div>
    </div>
  );
}
