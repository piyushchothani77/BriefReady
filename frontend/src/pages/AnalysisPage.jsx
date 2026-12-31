import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ListChecks,
  ShieldAlert,
  HelpCircle,
  MessageSquareQuote,
  GitCompareArrows,
  ClipboardCheck,
  Gauge,
  FileText,
  RefreshCw,
  AlertCircle,
  Send,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  Check,
} from 'lucide-react';
import Layout from '../components/Layout.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import ReadinessMeter from '../components/ReadinessMeter.jsx';
import RiskCard from '../components/RiskCard.jsx';
import QuestionList from '../components/QuestionList.jsx';
import ContradictionCard from '../components/ContradictionCard.jsx';
import ChecklistEditor from '../components/ChecklistEditor.jsx';
import { WorkspaceSkeleton } from '../components/LoadingSkeleton.jsx';
import {
  getBrief,
  updateBrief,
  addClarification,
  rescanBrief,
} from '../api/client.js';

const TABS = [
  { id: 'requirements', label: 'Requirements', icon: ListChecks },
  { id: 'risks', label: 'Risks', icon: ShieldAlert },
  { id: 'questions', label: 'Questions', icon: HelpCircle },
  { id: 'clarification', label: 'Clarification', icon: MessageSquareQuote },
  { id: 'contradictions', label: 'Contradictions', icon: GitCompareArrows },
  { id: 'checklist', label: 'Checklist', icon: ClipboardCheck },
  { id: 'readiness', label: 'Readiness', icon: Gauge },
];

export default function AnalysisPage() {
  const { id } = useParams();
  const [brief, setBrief] = useState(null);
  const [activeTab, setActiveTab] = useState('requirements');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [answersText, setAnswersText] = useState('');
  const [submittingAnswers, setSubmittingAnswers] = useState(false);
  const [rescanning, setRescanning] = useState(false);
  const [rescanResult, setRescanResult] = useState(null);

  async function loadBrief() {
    setLoading(true);
    setError('');
    try {
      const data = await getBrief(id);
      setBrief(data.brief);
    } catch (err) {
      setError(err.message || 'Could not load project analysis.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBrief();
  }, [id]);

  async function handleSaveChecklist(updatedChecklist) {
    setSaving(true);
    setError('');
    try {
      const data = await updateBrief(id, { deliverablesChecklist: updatedChecklist });
      setBrief(data.brief);
    } catch (err) {
      setError(err.message || 'Failed to save checklist.');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleRisk(riskId) {
    const updatedRisks = (brief.riskFlags || []).map((r) =>
      r.id === riskId ? { ...r, resolved: !r.resolved } : r
    );
    try {
      const data = await updateBrief(id, { riskFlags: updatedRisks });
      setBrief(data.brief);
    } catch (err) {
      setError(err.message || 'Failed to update risk status.');
    }
  }

  async function handleUpdateContradiction(updatedItem) {
    const updatedList = (brief.contradictions || []).map((c) =>
      c.id === updatedItem.id ? updatedItem : c
    );
    try {
      const data = await updateBrief(id, { contradictions: updatedList });
      setBrief(data.brief);
    } catch (err) {
      setError(err.message || 'Failed to update contradiction.');
    }
  }

  async function handleSubmitClarification(e) {
    e.preventDefault();
    if (!answersText.trim()) {
      setError('Paste the client’s answers before submitting.');
      return;
    }

    setSubmittingAnswers(true);
    setError('');
    try {
      const data = await addClarification(id, {
        clientAnswers: answersText.trim(),
      });
      setBrief(data.brief);
      setAnswersText('');
    } catch (err) {
      setError(err.message || 'Failed to evaluate client answers.');
    } finally {
      setSubmittingAnswers(false);
    }
  }

  async function handleRescan() {
    setRescanning(true);
    setError('');
    try {
      const data = await rescanBrief(id);
      setRescanResult(data);
    } catch (err) {
      setError(err.message || 'Rescan failed.');
    } finally {
      setRescanning(false);
    }
  }

  if (loading) {
    return (
      <Layout title="Analysis Workspace">
        <WorkspaceSkeleton />
      </Layout>
    );
  }

  if (!brief) {
    return (
      <Layout title="Analysis Workspace">
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-4 text-sm">
          {error || 'Brief not found.'}
        </div>
      </Layout>
    );
  }

  const openContradictions = (brief.contradictions || []).filter(
    (c) => c.status !== 'resolved'
  ).length;

  return (
    <Layout
      title={brief.projectName}
      subtitle={`Readiness: ${brief.readinessScore}% · ${(brief.clarificationRounds || []).length} clarification round(s)`}
      actions={
        <Link
          to={`/briefs/${brief.id}/brief`}
          className="brand-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold"
        >
          <FileText className="w-4 h-4" />
          Final Brief
        </Link>
      }
    >
      <div className="space-y-6">
        {error && (
          <div className="flex items-start gap-2.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl px-4 py-3 text-sm">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Preserved Original Request Card */}
        <div className="brand-card p-5 border-l-4 border-l-[#2563EB]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="brand-eyebrow">Original Client Request (Preserved)</span>
            <div className="flex items-center gap-2">
              <StatusBadge value={brief.status} />
              <span className="text-xs font-bold text-[#1D4ED8] bg-[#EEF2FF] border border-[#C7D2FE] px-2.5 py-0.5 rounded-full tabular-nums">
                {brief.readinessScore}% Ready
              </span>
            </div>
          </div>
          <p className="text-sm text-[#0F1D40] leading-relaxed whitespace-pre-wrap">
            {brief.originalRequest}
          </p>
        </div>

        {/* Modern Pill Tab Bar */}
        <div className="bg-white/90 border border-[#E6EAF4] rounded-2xl p-1.5 flex overflow-x-auto gap-1 shadow-xs">
          {TABS.map(({ id: tabId, label, icon: Icon }) => {
            const isActive = activeTab === tabId;
            const badge =
              tabId === 'contradictions' && openContradictions > 0
                ? openContradictions
                : tabId === 'risks' && (brief.riskFlags || []).length > 0
                  ? brief.riskFlags.length
                  : null;

            return (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#EEF2FF] text-[#1D4ED8] shadow-[inset_0_0_0_1px_#C7D2FE]'
                    : 'text-slate-600 hover:text-[#0F1D40] hover:bg-slate-100/70'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#2563EB]' : 'text-slate-400'}`} />
                {label}
                {badge !== null && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                      tabId === 'contradictions'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Tab View */}
        <div className="animate-fade-in">
          {activeTab === 'requirements' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <RequirementColumn
                title="Mentioned"
                subtitle="Exact quote verified from original request"
                category="mentioned"
                icon={Check}
                iconTone="bg-[#DBEAFE] text-[#1D4ED8]"
                topBorder="border-t-[#2563EB]"
                items={brief.mentionedItems || []}
              />
              <RequirementColumn
                title="Unclear"
                subtitle="Present but vague or needs review"
                category="unclear"
                icon={HelpCircle}
                iconTone="bg-[#FEF3C7] text-[#B45309]"
                topBorder="border-t-amber-500"
                items={brief.unclearItems || []}
              />
              <RequirementColumn
                title="Missing"
                subtitle="Important details not yet decided"
                category="missing"
                icon={AlertCircle}
                iconTone="bg-[#EDE9FE] text-[#6D28D9]"
                topBorder="border-t-[#6D28D9]"
                items={brief.missingItems || []}
              />
            </div>
          )}

          {activeTab === 'risks' && (
            <div className="space-y-4">
              {(brief.riskFlags || []).length === 0 ? (
                <div className="brand-card p-10 text-center text-sm text-slate-500">
                  No project risks flagged.
                </div>
              ) : (
                brief.riskFlags.map((risk) => (
                  <RiskCard key={risk.id} risk={risk} onToggleResolved={handleToggleRisk} />
                ))
              )}
            </div>
          )}

          {activeTab === 'questions' && <QuestionList questions={brief.clientQuestions || []} />}

          {activeTab === 'clarification' && (
            <div className="space-y-6">
              <form onSubmit={handleSubmitClarification} className="brand-card p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="brand-eyebrow">Copy-Paste Clarification Loop</span>
                    <h3 className="font-display font-bold text-lg text-[#0F1D40] mt-0.5">
                      Paste Client Answers
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Evaluates completeness, detects contradictions, and creates targeted follow-up questions.
                    </p>
                  </div>
                  {(brief.clarificationRounds || []).length > 0 && (
                    <button
                      type="button"
                      onClick={handleRescan}
                      disabled={rescanning}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-[#F5F7FF] hover:border-[#C7D2FE] text-[#0F1D40] cursor-pointer transition-colors"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${rescanning ? 'animate-spin' : ''}`} />
                      {rescanning ? 'Rescanning...' : 'Rescan All Rounds'}
                    </button>
                  )}
                </div>

                <textarea
                  rows={5}
                  value={answersText}
                  onChange={(e) => setAnswersText(e.target.value)}
                  placeholder="Paste the client's reply from WhatsApp, email, or a call summary..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white text-sm leading-relaxed text-[#0F1D40] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <ShieldCheck className="w-4 h-4 text-[#06B6D4] shrink-0" />
                    Emails and phone numbers are masked before storage and AI evaluation.
                  </div>
                  <button
                    type="submit"
                    disabled={submittingAnswers}
                    className="brand-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
                  >
                    {submittingAnswers ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    {submittingAnswers ? 'Evaluating Answers...' : 'Evaluate Client Answers'}
                  </button>
                </div>
              </form>

              {rescanResult && (
                <div className="rounded-2xl bg-[#EEF2FF] border border-[#C7D2FE] p-5 space-y-2 text-sm text-[#0F1D40]">
                  <div className="flex items-center gap-2 font-bold text-[#1D4ED8]">
                    <Sparkles className="w-4 h-4" />
                    Rescan Preview
                  </div>
                  <p>{rescanResult.rescanEvaluation?.summary || 'Rescan completed.'}</p>
                  <p className="text-xs text-[#3730A3]">{rescanResult.note}</p>
                </div>
              )}

              {(brief.clarificationRounds || []).length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-base text-[#0F1D40]">
                    Clarification Round History ({brief.clarificationRounds.length})
                  </h3>
                  {[...brief.clarificationRounds].reverse().map((round) => (
                    <div key={round.id} className="brand-card p-5 space-y-4">
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide bg-[#EEF2FF] text-[#1D4ED8]">
                          Round {round.roundNumber}
                        </span>
                        <span className="text-xs text-slate-500">
                          {new Date(round.createdAt).toLocaleString()}
                        </span>
                      </div>

                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm text-[#0F1D40] whitespace-pre-wrap">
                        {round.maskedAnswers}
                      </div>

                      {round.evaluation?.summary && (
                        <p className="text-sm text-slate-700 leading-relaxed">
                          {round.evaluation.summary}
                        </p>
                      )}

                      {Array.isArray(round.evaluation?.answerEvaluations) &&
                        round.evaluation.answerEvaluations.length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {round.evaluation.answerEvaluations.map((ev, idx) => (
                              <div
                                key={idx}
                                className="border border-slate-200 bg-white rounded-xl p-3.5 text-xs space-y-1.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold text-[#0F1D40]">{ev.topic}</span>
                                  <StatusBadge value={ev.status} />
                                </div>
                                <p className="text-slate-600 leading-relaxed">{ev.explanation}</p>
                                {ev.followUpQuestion && (
                                  <p className="text-[#1D4ED8] font-semibold bg-[#EFF6FF] rounded-lg px-2.5 py-1.5">
                                    Follow-up: {ev.followUpQuestion}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                      {Array.isArray(round.evaluation?.remainingGaps) &&
                        round.evaluation.remainingGaps.length > 0 && (
                          <div className="bg-[#F5F3FF] border border-[#DDD6FE] rounded-xl p-3.5">
                            <h4 className="text-[11px] font-bold text-[#6D28D9] uppercase tracking-wider mb-1.5">
                              Remaining Gaps
                            </h4>
                            <ul className="list-disc list-inside text-xs text-[#4C1D95] space-y-1">
                              {round.evaluation.remainingGaps.map((g, i) => (
                                <li key={i}>{g}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                    </div>
                  ))}
                </div>
              )}

              <div>
                <h3 className="font-display font-bold text-base text-[#0F1D40] mb-3">
                  Current Questions &amp; Follow-ups
                </h3>
                <QuestionList questions={brief.clientQuestions || []} />
              </div>
            </div>
          )}

          {activeTab === 'contradictions' && (
            <div className="space-y-4">
              {(brief.contradictions || []).length === 0 ? (
                <div className="brand-card p-10 text-center text-sm text-slate-500">
                  No contradictions detected yet. Conflicts appear here when a client’s answer
                  contradicts the original request or an earlier clarification round.
                </div>
              ) : (
                brief.contradictions.map((c) => (
                  <ContradictionCard
                    key={c.id}
                    contradiction={c}
                    onUpdate={handleUpdateContradiction}
                  />
                ))
              )}
            </div>
          )}

          {activeTab === 'checklist' && (
            <ChecklistEditor
              items={brief.deliverablesChecklist || []}
              onSave={handleSaveChecklist}
              saving={saving}
            />
          )}

          {activeTab === 'readiness' && (
            <ReadinessMeter
              score={brief.readinessScore}
              breakdown={brief.readinessBreakdown || {}}
            />
          )}
        </div>
      </div>
    </Layout>
  );
}

function RequirementColumn({ title, subtitle, category, icon: Icon, iconTone, topBorder, items }) {
  return (
    <div className={`brand-card border-t-4 ${topBorder} p-4 flex flex-col`}>
      <div className="flex items-center justify-between gap-2 pb-3 mb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconTone}`}>
            <Icon className="w-4 h-4" strokeWidth={2.5} />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-[#0F1D40] text-sm">{title}</h3>
            <p className="text-[11px] text-slate-500 truncate">{subtitle}</p>
          </div>
        </div>
        <span className="text-xs font-bold text-[#0F1D40] bg-slate-100 px-2.5 py-0.5 rounded-full tabular-nums">
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-slate-400 py-6 text-center">No items in this category.</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[#E6EAF4] bg-[#FAFBFD] p-3.5 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-bold text-[#0F1D40] leading-snug">
                  {item.requirement}
                </span>
                <StatusBadge value={category} />
              </div>

              {item.needsReview && (
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#B45309] bg-[#FEF3C7] border border-[#FDE68A] rounded-lg px-2 py-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  Flagged for manual review
                </div>
              )}

              {item.evidence && (
                <blockquote className="text-xs italic text-[#1E3A8A] bg-[#EFF6FF] border-l-2 border-[#2563EB] px-2.5 py-1.5 rounded-r-lg">
                  “{item.evidence}”
                </blockquote>
              )}

              {item.explanation && (
                <p className="text-xs text-slate-600 leading-relaxed">{item.explanation}</p>
              )}

              {item.clarificationQuestion && (
                <p className="text-xs text-[#2563EB] font-semibold pt-1 border-t border-slate-100">
                  Ask: {item.clarificationQuestion}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
