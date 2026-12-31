import { useState } from 'react';
import { Copy, Check, Sparkles } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';

export default function QuestionList({ questions = [] }) {
  const [copiedId, setCopiedId] = useState(null);
  const [copiedAll, setCopiedAll] = useState(false);

  async function copyText(text, key) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }

    if (key === 'all') {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1800);
    } else {
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 1800);
    }
  }

  function handleCopyAll() {
    const grouped = ['high', 'medium', 'low']
      .map((priority) => {
        const list = questions.filter((q) => q.priority === priority);
        if (list.length === 0) return null;
        return `${priority.toUpperCase()} PRIORITY:\n${list
          .map((q, idx) => `${idx + 1}. ${q.question}`)
          .join('\n')}`;
      })
      .filter(Boolean)
      .join('\n\n');

    copyText(grouped, 'all');
  }

  if (questions.length === 0) {
    return (
      <div className="brand-card p-10 text-center text-sm text-slate-500">
        No clarification questions generated yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Copy and send these prioritised questions to your client via WhatsApp, email, or chat.
        </p>
        <button
          type="button"
          onClick={handleCopyAll}
          className="brand-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
        >
          {copiedAll ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copiedAll ? 'Copied All!' : 'Copy All Questions'}
        </button>
      </div>

      <div className="space-y-3">
        {questions.map((q, idx) => {
          const numBg =
            q.priority === 'high'
              ? 'bg-[#2563EB] text-white'
              : q.priority === 'medium'
                ? 'bg-[#EEF2FF] text-[#1D4ED8]'
                : 'bg-slate-100 text-slate-600';

          return (
            <div
              key={q.id}
              className="brand-card-interactive p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${numBg}`}
                >
                  {idx + 1}
                </div>
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge value={q.priority} />
                    {q.followUp && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#EDE9FE] text-[#6D28D9] border border-[#DDD6FE]">
                        <Sparkles className="w-3 h-3" />
                        Follow-up
                      </span>
                    )}
                    {q.relatedRequirement && (
                      <span className="text-xs text-slate-500">{q.relatedRequirement}</span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-[#0F1D40] leading-snug">{q.question}</p>
                  {q.reason && <p className="text-xs text-slate-500 leading-relaxed">{q.reason}</p>}
                </div>
              </div>

              <button
                type="button"
                onClick={() => copyText(q.question, q.id)}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border shrink-0 transition-colors cursor-pointer ${
                  copiedId === q.id
                    ? 'border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]'
                    : 'border-slate-200 bg-white hover:bg-[#F5F7FF] hover:border-[#C7D2FE] text-slate-700'
                }`}
              >
                {copiedId === q.id ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
