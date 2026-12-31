import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Trash2,
  ArrowUpRight,
  FolderOpen,
  AlertCircle,
  Gauge,
  FileCheck2,
  FolderKanban,
  MessageSquareQuote,
  Search,
  FileText,
  Clock,
} from 'lucide-react';
import Layout from '../components/Layout.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import ReadinessMeter from '../components/ReadinessMeter.jsx';
import { DashboardSkeleton } from '../components/LoadingSkeleton.jsx';
import { listBriefs, deleteBrief } from '../api/client.js';

const FILTERS = [
  { id: 'all', label: 'All Projects' },
  { id: 'needs_clarification', label: 'Needs Clarification' },
  { id: 'ready', label: 'Ready' },
  { id: 'brief_generated', label: 'Completed Briefs' },
];

export default function DashboardPage() {
  const [briefs, setBriefs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  async function loadBriefs() {
    setLoading(true);
    setError('');
    try {
      const data = await listBriefs();
      setBriefs(data.briefs || []);
    } catch (err) {
      setError(err.message || 'Failed to load saved projects.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBriefs();
  }, []);

  async function handleDelete(id, name) {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      await deleteBrief(id);
      setBriefs((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      setError(err.message || 'Could not delete project.');
    } finally {
      setDeletingId(null);
    }
  }

  // All KPIs computed strictly from live backend data
  const stats = useMemo(() => {
    const total = briefs.length;
    const needsClarification = briefs.filter(
      (b) => b.status === 'analysed' || b.status === 'clarifying'
    ).length;
    const completed = briefs.filter((b) => b.status === 'brief_generated').length;
    const avgReadiness =
      total > 0
        ? Math.round(briefs.reduce((sum, b) => sum + (Number(b.readinessScore) || 0), 0) / total)
        : 0;
    return { total, needsClarification, completed, avgReadiness };
  }, [briefs]);

  const filteredBriefs = useMemo(() => {
    return briefs.filter((b) => {
      const matchesSearch = b.projectName.toLowerCase().includes(search.trim().toLowerCase());
      if (!matchesSearch) return false;
      if (filter === 'needs_clarification') {
        return b.status === 'analysed' || b.status === 'clarifying';
      }
      if (filter === 'all') return true;
      return b.status === filter;
    });
  }, [briefs, search, filter]);

  return (
    <Layout
      title="Dashboard"
      subtitle="Track project clarity, clarifications, and development-ready briefs"
      actions={
        <Link
          to="/new"
          className="brand-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold"
        >
          <PlusCircle className="w-4 h-4" />
          <span className="hidden sm:inline">New Project</span>
          <span className="sm:hidden">New</span>
        </Link>
      }
    >
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <div className="brand-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-white via-white to-[#F5F7FF]">
            <div>
              <span className="brand-eyebrow">Project Overview</span>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F1D40] mt-1 tracking-tight">
                Welcome back to BriefReady
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Review open client questions, resolve contradictions, and export clear briefs.
              </p>
            </div>
            <Link
              to="/new"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#0F1D40] hover:bg-[#1A2D5C] text-white transition-colors shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              Analyse New Request
            </Link>
          </div>

          {/* 4 Live KPI Cards with vibrant solid icons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              icon={FolderKanban}
              label="Total Projects"
              value={stats.total}
              accent="border-t-blue-600"
              tone="bg-blue-600 text-white"
            />
            <KpiCard
              icon={MessageSquareQuote}
              label="Needs Clarification"
              value={stats.needsClarification}
              accent="border-t-amber-500"
              tone="bg-amber-500 text-white"
            />
            <KpiCard
              icon={FileCheck2}
              label="Completed Briefs"
              value={stats.completed}
              accent="border-t-emerald-500"
              tone="bg-emerald-500 text-white"
            />
            <KpiCard
              icon={Gauge}
              label="Average Readiness"
              value={`${stats.avgReadiness}%`}
              accent="border-t-indigo-600"
              tone="bg-indigo-600 text-white"
            />
          </div>

          {error && (
            <div className="flex items-center justify-between gap-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl px-4 py-3 text-sm">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
              <button
                type="button"
                onClick={loadBriefs}
                className="text-xs font-semibold underline cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {briefs.length === 0 ? (
            <div className="brand-card p-12 sm:p-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#EEF2FF] text-[#2563EB] flex items-center justify-center mx-auto mb-5 border border-[#C7D2FE]">
                <FolderOpen className="w-8 h-8" />
              </div>
              <h3 className="font-display font-extrabold text-xl text-[#0F1D40]">
                No projects analysed yet
              </h3>
              <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto leading-relaxed">
                Paste your first vague client request to uncover risks, verify quotes, generate
                prioritised questions, and build a development-ready brief.
              </p>
              <Link
                to="/new"
                className="brand-btn-primary mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold"
              >
                <PlusCircle className="w-4 h-4" />
                Create Your First Project
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Search & Filter Toolbar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {FILTERS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFilter(f.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        filter === f.id
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full md:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search projects..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#E6EAF4] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                  />
                </div>
              </div>

              {/* Project Cards Grid */}
              {filteredBriefs.length === 0 ? (
                <div className="brand-card p-10 text-center text-sm text-slate-500">
                  No projects match your current search or filter.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredBriefs.map((brief) => (
                    <div key={brief.id} className="brand-card-interactive p-5 flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            to={`/briefs/${brief.id}`}
                            className="font-display font-bold text-[#0F1D40] hover:text-[#2563EB] transition-colors line-clamp-1 block"
                          >
                            {brief.projectName}
                          </Link>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-1">
                            <Clock className="w-3 h-3" />
                            Updated {new Date(brief.updatedAt).toLocaleDateString()}
                          </div>
                        </div>
                        <StatusBadge value={brief.status} />
                      </div>

                      <ReadinessMeter
                        score={brief.readinessScore}
                        breakdown={brief.readinessBreakdown}
                        compact
                      />

                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                          {brief.riskCount} risk(s)
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md font-medium ${
                            brief.contradictionCount > 0
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {brief.contradictionCount} conflict(s)
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#EEF2FF] text-[#1D4ED8] font-medium">
                          {brief.questionCount} question(s)
                        </span>
                      </div>

                      <div className="pt-3 mt-auto border-t border-slate-100 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/briefs/${brief.id}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#EEF2FF] hover:bg-[#DBEAFE] text-[#1D4ED8] transition-colors"
                          >
                            Open
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                          <Link
                            to={`/briefs/${brief.id}/brief`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            Brief
                          </Link>
                        </div>

                        <button
                          type="button"
                          disabled={deletingId === brief.id}
                          onClick={() => handleDelete(brief.id, brief.projectName)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer disabled:opacity-50"
                          aria-label={`Delete ${brief.projectName}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </Layout>
  );
}

function KpiCard({ icon: Icon, label, value, tone, accent }) {
  return (
    <div className={`brand-card border-t-4 ${accent} p-5 flex items-center gap-4`}>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${tone}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-xs font-medium text-slate-500">{label}</div>
        <div className="font-display text-2xl font-extrabold text-slate-900 tabular-nums mt-0.5">
          {value}
        </div>
      </div>
    </div>
  );
}
