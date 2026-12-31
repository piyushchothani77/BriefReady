import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, Home, Menu, X, ShieldCheck } from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';

export default function Layout({ children, title, subtitle, actions }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/new', label: 'New Project', icon: PlusCircle },
    { to: '/', label: 'Landing Page', icon: Home },
  ];

  const renderNav = (onNavigate) => (
    <nav className="space-y-1">
      <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
        Workspace
      </div>
      {navItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
              isActive
                ? 'bg-blue-600 text-white font-semibold shadow-sm'
                : 'text-slate-600 font-medium hover:bg-slate-100 hover:text-slate-900'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span>{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-62 bg-white border-r border-[#E6EAF4] px-4 py-5 fixed inset-y-0 left-0 z-40">
        <Link to="/dashboard" className="px-2 mb-8 inline-block">
          <BrandLogo size={34} showSubtitle />
        </Link>

        {renderNav()}

        <div className="mt-auto space-y-3">
          <div className="rounded-xl bg-[#F6F8FE] border border-[#E2E8F8] p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F1D40]">
              <ShieldCheck className="w-4 h-4 text-[#06B6D4] shrink-0" />
              Privacy-first AI
            </div>
            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
              Emails &amp; phone numbers are masked before storage and AI analysis.
            </p>
          </div>
          <div className="px-2 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>CodePulse48</span>
            <span className="font-semibold text-[#0F1D40]">Team O(1)</span>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0F1D40]/40 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-68 max-w-[82vw] bg-white h-full p-5 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between mb-7">
              <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
                <BrandLogo size={32} showSubtitle />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNav(() => setMobileOpen(false))}
            <div className="mt-auto pt-4 border-t border-slate-100 text-[11px] text-slate-500">
              CodePulse48 · <span className="font-semibold text-[#0F1D40]">Team O(1)</span>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-62 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-[#E6EAF4] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              {title && (
                <h1 className="text-base sm:text-lg font-bold text-[#0F1D40] tracking-tight truncate">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="text-xs text-slate-500 truncate hidden sm:block mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>
          {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
