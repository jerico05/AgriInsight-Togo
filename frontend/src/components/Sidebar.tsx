import { NavLink, useLocation } from 'react-router-dom';
import {
  Brain,
  ChevronDown,
  Handshake,
  LayoutDashboard,
  Navigation,
  Sparkles,
  Sprout,
  Store,
  MapPinned,
  TreePine,
  Wheat,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { DATASETS } from '../config/datasets';
import { useLayout } from '../context/LayoutContext';

const ICONS: Record<string, typeof Sprout> = {
  exploitations: Sprout,
  cooperatives: Handshake,
  zaap: MapPinned,
  marches: Store,
  pepinieres: TreePine,
  accessibilite: Navigation,
  agriculture_rurale: Wheat,
};

function navClass(isActive: boolean) {
  return [
    'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-200',
    isActive
      ? 'bg-white/14 font-medium text-white shadow-sm shadow-black/10'
      : 'text-purple-100/90 hover:bg-white/8 hover:text-white',
  ].join(' ');
}

export default function Sidebar() {
  const location = useLocation();
  const { sidebarOpen, isMobile, closeSidebar } = useLayout();
  const [analysesOpen, setAnalysesOpen] = useState(true);
  const [iaOpen, setIaOpen] = useState(true);

  useEffect(() => {
    if (location.pathname.startsWith('/analyses')) setAnalysesOpen(true);
    if (location.pathname.startsWith('/ia')) setIaOpen(true);
  }, [location.pathname]);

  const handleNavClick = () => {
    if (isMobile) closeSidebar();
  };

  return (
    <aside
      className={`fixed left-0 top-0 z-30 flex h-full w-[17.5rem] flex-col border-r border-white/5 bg-gradient-to-b from-[#3b0764] via-[#4c1d95] to-[#2e1065] text-white shadow-xl shadow-purple-950/20 transition-transform duration-300 ease-in-out ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex items-center justify-between px-5 pb-5 pt-6">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-400 to-fuchsia-500 shadow-lg shadow-violet-900/40">
            <Sprout className="h-5 w-5 text-white" strokeWidth={2.25} />
            
          </div>
          <div>
            <p className="text-[15px] font-semibold leading-tight tracking-tight">AgriInsight</p>
            <p className="text-xs font-medium text-violet-300/80">Intelligence agricole · Togo</p>
          </div>
        </div>
        {isMobile && (
          <button
            type="button"
            onClick={closeSidebar}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-violet-200 transition hover:bg-white/10 hover:text-white"
            aria-label="Fermer le menu"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        )}
      </div>

      <nav className="scrollbar-sidebar flex-1 space-y-6 overflow-y-auto px-3 pb-4">
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-violet-300/70">
            Principal
          </p>
          <NavLink to="/" end onClick={handleNavClick} className={({ isActive }) => navClass(isActive)}>
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-violet-300" />
                )}
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                  <LayoutDashboard className="h-4 w-4" strokeWidth={2} />
                </span>
                Vue d&apos;ensemble
              </>
            )}
          </NavLink>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setAnalysesOpen((o) => !o)}
            className="mb-2 flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-violet-300/70 transition hover:text-violet-200"
          >
            <span>Analyses détaillées</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${analysesOpen ? 'rotate-0' : '-rotate-90'}`}
              strokeWidth={2.5}
            />
          </button>
          {analysesOpen && (
            <div className="space-y-0.5">
              {DATASETS.map((d) => {
                const Icon = ICONS[d.id] ?? Sprout;
                return (
                  <NavLink key={d.id} to={d.path} onClick={handleNavClick} className={({ isActive }) => navClass(isActive)}>
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span
                            className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full"
                            style={{ backgroundColor: d.color }}
                          />
                        )}
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-white/10"
                          style={{ backgroundColor: `${d.color}22` }}
                        >
                          <Icon className="h-4 w-4" style={{ color: d.color }} strokeWidth={2} />
                        </span>
                        <span className="truncate">{d.label}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <button
            type="button"
            onClick={() => setIaOpen((o) => !o)}
            className="mb-2 flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-violet-300/70 transition hover:text-violet-200"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3 w-3" strokeWidth={2.5} />
              Intelligence IA
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${iaOpen ? 'rotate-0' : '-rotate-90'}`}
              strokeWidth={2.5}
            />
          </button>
          {iaOpen && (
            <div className="space-y-0.5">
              <NavLink to="/ia" end onClick={handleNavClick} className={({ isActive }) => navClass(isActive)}>
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-violet-300" />
                    )}
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/25 ring-1 ring-violet-400/25">
                      <Brain className="h-4 w-4 text-violet-200" strokeWidth={2} />
                    </span>
                    Aide à la décision
                  </>
                )}
              </NavLink>
            </div>
          )}
        </div>
      </nav>

      <div className="shrink-0 border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-xl bg-white/10 p-3 ring-1 ring-white/10 backdrop-blur-sm">
          <div className="relative shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-300 to-fuchsia-400 text-sm font-bold text-white shadow-md">
              AA
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold leading-tight">Admin</p>
            <p className="truncate text-xs text-violet-300/75">Analyste Agricole</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
