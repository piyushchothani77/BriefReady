import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  HelpCircle,
  AlertCircle,
  ShieldAlert,
  ListChecks,
  MessageSquareQuote,
  GitCompareArrows,
  ClipboardCheck,
  Gauge,
  FileText,
  Sparkles,
  Quote,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo.jsx';

const FEATURES = [
  {
    icon: ShieldAlert,
    title: 'Risk Detection',
    desc: 'Spots vague terms, missing deadlines, unclear deliverables, and scope risks early.',
    tone: 'bg-[#FEF3C7] text-[#B45309]',
  },
  {
    icon: HelpCircle,
    title: 'Priority Questions',
    desc: 'Generates high, medium, and low priority client questions ready to copy and send.',
    tone: 'bg-[#DBEAFE] text-[#1D4ED8]',
  },
  {
    icon: ListChecks,
    title: 'Requirement Categorisation',
    desc: 'Separates every requirement into Mentioned (verified quotes), Unclear, and Missing.',
    tone: 'bg-[#CFFAFE] text-[#0E7490]',
  },
  {
    icon: MessageSquareQuote,
    title: 'Clarification Loop',
    desc: 'Paste client answers from any channel and catch vague replies with follow-ups.',
    tone: 'bg-[#EDE9FE] text-[#6D28D9]',
  },
  {
    icon: GitCompareArrows,
    title: 'Contradiction Detector',
    desc: 'Flags conflicts between original requests and later answers for human review.',
    tone: 'bg-[#FEF3C7] text-[#B45309]',
  },
  {
    icon: ClipboardCheck,
    title: 'Editable Checklist',
    desc: 'Track deliverables with pending, confirmed, and unresolved states you control.',
    tone: 'bg-[#DBEAFE] text-[#1D4ED8]',
  },
  {
    icon: Gauge,
    title: 'Brief Readiness Meter',
    desc: 'Transparent score capped at 60% whenever a critical blocker remains open.',
    tone: 'bg-[#CFFAFE] text-[#0E7490]',
  },
  {
    icon: FileText,
    title: 'Brief Generation',
    desc: 'Builds an editable 12-section project brief with copy and Markdown export.',
    tone: 'bg-[#EDE9FE] text-[#6D28D9]',
  },
];

const STEPS = [
  { num: '01', title: 'Paste Request', desc: 'Keep the client’s original wording intact while emails and phones are masked.' },
  { num: '02', title: 'Spot Gaps & Risks', desc: 'Classify requirements into Mentioned, Unclear, and Missing with exact quotes.' },
  { num: '03', title: 'Clarify & Resolve', desc: 'Copy questions, paste client answers, and catch contradictions explicitly.' },
  { num: '04', title: 'Export Final Brief', desc: 'Generate, edit, copy, or download a 12-section development-ready brief.' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen text-[#0F1D40]">
      {/* Sticky Navbar */}
      <header className="bg-white/85 backdrop-blur-md border-b border-[#E6EAF4] sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" aria-label="BriefReady Home">
            <BrandLogo size={34} />
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/dashboard"
              className="text-sm font-medium text-slate-600 hover:text-[#0F1D40] px-3 py-2 rounded-lg hover:bg-slate-100/80 transition-colors"
            >
              Dashboard
            </Link>
            <Link
              to="/new"
              className="brand-btn-primary inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-xl"
            >
              Start Analysing
              <ArrowRight className="w-4 h-4" />
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section with subtle dot-grid backdrop */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-dot-grid opacity-55 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)] pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Value Prop */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#EEF2FF] text-[#1D4ED8] border border-[#C7D2FE]">
                <Sparkles className="w-3.5 h-3.5" />
                CodePulse48 – National Hackathon · Team O(1)
              </div>

              <div>
                <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-[1.08] text-[#0F1D40]">
                  Turn Unclear Ideas Into{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2563EB] to-[#5B4DF5]">
                    Development-Ready
                  </span>{' '}
                  Briefs.
                </h1>
                <div className="brand-gradient-bar h-1.5 w-20 rounded-full mt-4 mx-auto lg:mx-0" />
              </div>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
                BriefReady transforms vague client requests into structured requirements, identifies
                risks, asks the right questions, and helps teams start development with clarity.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
                <Link
                  to="/new"
                  className="brand-btn-primary inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold w-full sm:w-auto"
                >
                  Start Analysing
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-white hover:bg-slate-50 text-[#0F1D40] border border-slate-200 shadow-xs transition-colors w-full sm:w-auto"
                >
                  Open Dashboard
                </Link>
              </div>
            </div>

            {/* Right Interactive-Style Product Workspace Preview */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-white border border-[#DCE3F2] shadow-[0_24px_60px_-20px_rgba(15,29,64,0.18)] overflow-hidden">
                {/* Mock window chrome */}
                <div className="flex items-center justify-between px-4 py-3 bg-[#F8FAFF] border-b border-[#E6EAF4]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-300" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400">
                    BriefReady Workspace Preview
                  </span>
                  <span className="text-[10px] font-bold text-[#1D4ED8] bg-[#EEF2FF] px-2 py-0.5 rounded-full">
                    Illustrative
                  </span>
                </div>

                <div className="p-5 space-y-4">
                  {/* Raw Request Box */}
                  <div className="rounded-xl bg-[#F8FAFF] border border-[#E6EAF4] p-3.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      <Quote className="w-3 h-3 text-[#2563EB]" />
                      Client Message
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-[#0F1D40] leading-relaxed">
                      “Build a{' '}
                      <mark className="bg-[#FEF3C7] text-[#92400E] rounded px-1">modern</mark>{' '}
                      sweet shop e-commerce website{' '}
                      <mark className="bg-[#FEF3C7] text-[#92400E] rounded px-1">quickly</mark>{' '}
                      with{' '}
                      <mark className="bg-[#DBEAFE] text-[#1E40AF] rounded px-1">
                        online payments
                      </mark>{' '}
                      and{' '}
                      <mark className="bg-[#EDE9FE] text-[#5B21B6] rounded px-1">
                        all important features
                      </mark>
                      .”
                    </p>
                  </div>

                  {/* Output Classification Preview */}
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3 space-y-1.5">
                      <div className="w-7 h-7 rounded-lg bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
                      </div>
                      <div className="text-[10px] font-extrabold tracking-wide text-[#1D4ED8]">
                        MENTIONED
                      </div>
                      <div className="text-[11px] font-medium text-[#0F1D40] leading-snug">
                        Online payments
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 space-y-1.5">
                      <div className="w-7 h-7 rounded-lg bg-[#FEF3C7] text-[#B45309] flex items-center justify-center">
                        <HelpCircle className="w-3.5 h-3.5" strokeWidth={2.5} />
                      </div>
                      <div className="text-[10px] font-extrabold tracking-wide text-[#B45309]">
                        UNCLEAR
                      </div>
                      <div className="text-[11px] font-medium text-[#0F1D40] leading-snug">
                        “Modern”, “quickly”
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] p-3 space-y-1.5">
                      <div className="w-7 h-7 rounded-lg bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center">
                        <AlertCircle className="w-3.5 h-3.5" strokeWidth={2.5} />
                      </div>
                      <div className="text-[10px] font-extrabold tracking-wide text-[#6D28D9]">
                        MISSING
                      </div>
                      <div className="text-[11px] font-medium text-[#0F1D40] leading-snug">
                        Launch date, content
                      </div>
                    </div>
                  </div>

                  {/* Output Mini Readiness Strip */}
                  <div className="rounded-xl border border-slate-200 bg-white p-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Structured Outputs
                      </div>
                      <div className="text-xs font-semibold text-[#0F1D40] truncate">
                        Risks · Priority Questions · Checklist · 12-Section Brief
                      </div>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0] shrink-0">
                      60% Cap Guard
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Strip */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        <div className="text-center mb-10">
          <span className="brand-eyebrow">How It Works</span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F1D40] mt-2 tracking-tight">
            Four Steps From Raw Chat to Clear Scope
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STEPS.map((s) => (
            <div key={s.num} className="brand-card p-5 space-y-2.5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-[#EEF2FF] text-[#1D4ED8] text-xs font-extrabold">
                  {s.num}
                </span>
              </div>
              <h3 className="font-bold text-[#0F1D40] text-base">{s.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 8 Core Features Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        <div className="text-center mb-10">
          <span className="brand-eyebrow">Core Capabilities</span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F1D40] mt-2 tracking-tight">
            Eight Core Features Built for Clarity
          </h2>
          <p className="text-sm text-slate-600 mt-2 max-w-xl mx-auto">
            Designed for freelancers, small development teams, digital agencies, and project managers.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map(({ icon: Icon, title, desc, tone }) => (
            <div key={title} className="brand-card-interactive p-5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${tone}`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-[#0F1D40] text-sm">{title}</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        <div className="brand-gradient-bar rounded-2xl p-8 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
          <div className="text-center md:text-left">
            <h2 className="font-display text-2xl font-extrabold tracking-tight">
              Start every project with crystal-clear requirements.
            </h2>
            <p className="text-sm text-blue-100 mt-1.5">
              No messaging integrations required — paste requests and answers directly.
            </p>
          </div>
          <Link
            to="/new"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold bg-white text-[#1D4ED8] hover:bg-blue-50 transition-colors shrink-0 shadow-sm"
          >
            Start Analysing
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E6EAF4] bg-white/85 py-7">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <BrandLogo size={26} />
          <span>CodePulse48 – National Hackathon · Team O(1)</span>
        </div>
      </footer>
    </div>
  );
}
