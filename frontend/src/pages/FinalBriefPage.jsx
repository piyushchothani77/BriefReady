import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Sparkles,
  Copy,
  Check,
  Download,
  Save,
  RefreshCw,
  AlertCircle,
  FileText,
} from 'lucide-react';
import Layout from '../components/Layout.jsx';
import { BriefReadyIcon } from '../components/BrandLogo.jsx';
import { getBrief, generateBrief, updateBrief } from '../api/client.js';

const SECTION_LABELS = [
  ['project_overview', '1. Project Overview'],
  ['objectives', '2. Objectives'],
  ['functional_requirements', '3. Functional Requirements'],
  ['deliverables', '4. Deliverables'],
  ['technical_requirements', '5. Technical Requirements'],
  ['timeline', '6. Timeline'],
  ['dependencies_and_responsibilities', '7. Dependencies and Responsibilities'],
  ['confirmed_requirements', '8. Confirmed Requirements'],
  ['unresolved_requirements', '9. Unresolved Requirements'],
  ['open_questions', '10. Open Questions'],
  ['risks_and_contradictions', '11. Risks and Contradictions'],
  ['acceptance_criteria', '12. Acceptance Criteria'],
];

export default function FinalBriefPage() {
  const { id } = useParams();
  const [brief, setBrief] = useState(null);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await getBrief(id);
        setBrief(data.brief);
        setDraft(data.brief.draftText || '');
      } catch (err) {
        setError(err.message || 'Could not load project brief.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function handleGenerate() {
    setGenerating(true);
    setError('');
    try {
      const data = await generateBrief(id);
      setBrief(data.brief);
      setDraft(data.brief.draftText || '');
      setSavedNotice('12-section brief generated.');
      setTimeout(() => setSavedNotice(''), 2500);
    } catch (err) {
      setError(err.message || 'Brief generation failed.');
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setError('');
    try {
      const data = await updateBrief(id, { draftText: draft });
      setBrief(data.brief);
      setSavedNotice('Draft saved.');
      setTimeout(() => setSavedNotice(''), 2500);
    } catch (err) {
      setError(err.message || 'Failed to save draft.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(draft);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = draft;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleDownload() {
    const slug = (brief?.projectName || 'briefready-project')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const blob = new Blob([draft], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug || 'project'}-brief.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <Layout title="Final Project Brief">
        <div className="brand-card p-14 text-center text-sm text-slate-500 flex flex-col items-center gap-3">
          <RefreshCw className="w-5 h-5 animate-spin text-[#2563EB]" />
          Loading brief...
        </div>
      </Layout>
    );
  }

  if (!brief) {
    return (
      <Layout title="Final Project Brief">
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-4 text-sm">
          {error || 'Brief not found.'}
        </div>
      </Layout>
    );
  }

  const structured = brief.finalBrief || {};
  const hasGenerated = Boolean(structured.project_overview || draft);

  return (
    <Layout
      title={`${brief.projectName} — Final Brief`}
      subtitle="Editable 12-section development-ready project brief"
      actions={
        <Link
          to={`/briefs/${brief.id}`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-[#0F1D40]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Workspace
        </Link>
      }
    >
      <div className="space-y-6">
        {error && (
          <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl px-4 py-3 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Toolbar */}
        <div className="brand-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="brand-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              {generating ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              {generating
                ? 'Generating Brief...'
                : hasGenerated
                  ? 'Regenerate Brief'
                  : 'Generate Final Brief'}
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !draft}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#0F1D40] hover:bg-[#1A2D5C] disabled:bg-slate-300 text-white cursor-pointer transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Draft'}
            </button>
            {savedNotice && (
              <span className="text-xs font-semibold text-[#15803D] bg-[#DCFCE7] border border-[#BBF7D0] px-2.5 py-1 rounded-full">
                {savedNotice}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!draft}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-40 ${
                copied
                  ? 'border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]'
                  : 'border-slate-200 bg-white hover:bg-[#F5F7FF] text-[#0F1D40]'
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy Markdown'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!draft}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#C7D2FE] bg-[#EEF2FF] hover:bg-[#DBEAFE] text-[#1D4ED8] cursor-pointer disabled:opacity-40 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download .md
            </button>
          </div>
        </div>

        {!hasGenerated ? (
          <div className="brand-card p-14 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#EEF2FF] text-[#2563EB] flex items-center justify-center mx-auto mb-4">
              <FileText className="w-7 h-7" />
            </div>
            <h3 className="font-display font-bold text-lg text-[#0F1D40]">
              No final brief generated yet
            </h3>
            <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto leading-relaxed">
              Click <strong>Generate Final Brief</strong> above to assemble all 12 sections from your
              reviewed requirements, risks, and clarification rounds. Unknown items are clearly
              marked “To be confirmed”.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Editable Markdown Draft */}
            <div className="brand-card p-5 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-[#0F1D40]">Editable Draft (Markdown)</h3>
                <span className="text-[11px] text-slate-400">Edits are saved when you click Save Draft</span>
              </div>
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={30}
                className="w-full flex-1 font-mono text-xs leading-relaxed p-4 rounded-xl border border-slate-200 bg-[#FAFBFD] focus:bg-white text-[#0F1D40] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
              />
            </div>

            {/* Premium Document Preview */}
            <div className="brand-card p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <BriefReadyIcon size={36} />
                  <div>
                    <div className="brand-eyebrow">Project Brief Document</div>
                    <h2 className="font-display text-lg font-extrabold text-[#0F1D40]">
                      {brief.projectName}
                    </h2>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#1D4ED8] bg-[#EEF2FF] border border-[#C7D2FE] px-2.5 py-1 rounded-full tabular-nums">
                  {brief.readinessScore}% Ready
                </span>
              </div>

              <div className="space-y-5">
                {SECTION_LABELS.map(([key, heading]) => {
                  const value = structured[key];
                  return (
                    <div key={key} className="pb-4 border-b border-slate-100 last:border-b-0 last:pb-0">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB] mb-2">
                        {heading}
                      </h4>
                      {Array.isArray(value) ? (
                        <ul className="space-y-1.5 text-sm text-slate-700">
                          {value.map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#5B4DF5] mt-2 shrink-0" />
                              <span className="leading-relaxed">{item}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-slate-700 leading-relaxed">
                          {value || 'To be confirmed'}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
