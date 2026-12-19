import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Calendar,
  ChevronsLeft,
  ChevronsRight,
  Command,
  FolderKanban,
  Home,
  X,
} from 'lucide-react';
import { fetchDashboardStats, fetchHealthStatus } from '../services/taskService';

const PRIMARY_NAV = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/tasks', label: 'Tasks', icon: FolderKanban, end: false },
  { to: '/calendar', label: 'Calendar', icon: Calendar, end: false },
  { to: '/reports', label: 'Reports', icon: BarChart3, end: false },
];

const QUICK_WORKSPACES = [
  { label: 'High Priority Bugs', to: '/tasks?priority=High', boxClass: 'border-emerald-300 bg-emerald-50 text-emerald-600' },
  { label: 'In Progress Work', to: '/tasks?status=In%20Progress', boxClass: 'border-pink-300 bg-pink-50 text-pink-600' },
  { label: 'Completed Archive', to: '/tasks?status=Completed', boxClass: 'border-violet-300 bg-violet-50 text-violet-600' },
];

export function Sidebar({ mobileOpen, onCloseMobile, collapsed, onToggleCollapse }) {
  const navigate = useNavigate();
  const [health, setHealth] = useState({ state: 'checking', label: 'Checking API...' });
  const [overdueCount, setOverdueCount] = useState(0);

  useEffect(() => {
    let active = true;

    const loadSidebarStatus = async () => {
      try {
        const res = await fetchHealthStatus();
        if (!active) return;
        const connected = res?.database === 'connected';
        setHealth({
          state: connected ? 'ok' : 'degraded',
          label: connected ? 'API & DB connected' : 'DB disconnected',
        });

        if (connected) {
          const statsRes = await fetchDashboardStats();
          if (active && typeof statsRes?.data?.overdueTasks === 'number') {
            setOverdueCount(statsRes.data.overdueTasks);
          }
        }
      } catch {
        if (!active) return;
        setHealth({ state: 'offline', label: 'API offline' });
      }
    };

    loadSidebarStatus();
    const interval = window.setInterval(loadSidebarStatus, 25000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const statusColor =
    health.state === 'ok'
      ? 'bg-emerald-500'
      : health.state === 'degraded'
        ? 'bg-amber-500'
        : health.state === 'checking'
          ? 'bg-slate-400'
          : 'bg-rose-500';

  const renderContent = (isCollapsed = false) => (
    <div className="relative flex h-full flex-col border-r border-slate-200/80 bg-white text-slate-700">
      {/* Desktop Collapse Toggle */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="hidden lg:flex absolute top-8 -right-3.5 z-10 h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-violet-50 hover:text-violet-700"
      >
        {isCollapsed ? (
          <ChevronsRight className="h-4 w-4" aria-hidden="true" />
        ) : (
          <ChevronsLeft className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      {/* Brand */}
      <div className="flex h-20 items-center justify-between px-5">
        <Link to="/" onClick={onCloseMobile} className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6b21e8] to-[#ec4899] text-white shadow-sm">
            <Command className="h-4 w-4" aria-hidden="true" />
          </div>
          {!isCollapsed && (
            <span className="truncate bg-gradient-to-r from-[#5b1ee6] to-[#d63384] bg-clip-text text-lg font-extrabold tracking-tight text-transparent">
              DevTrack
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Primary Nav */}
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 pb-4">
        <div className="space-y-1">
          {PRIMARY_NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onCloseMobile}
              title={isCollapsed ? label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isCollapsed ? 'justify-center px-2' : ''
                } ${
                  isActive
                    ? 'bg-[#6326ec] text-white shadow-[0_6px_16px_rgba(99,38,236,0.28)]'
                    : 'text-slate-600 hover:bg-violet-50 hover:text-violet-700'
                }`
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              {!isCollapsed && <span>{label}</span>}
            </NavLink>
          ))}

          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              navigate('/tasks?overdue=true');
            }}
            title={isCollapsed ? 'Overdue Alerts' : undefined}
            className={`flex w-full items-center rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-700 ${
              isCollapsed ? 'justify-center px-2' : 'justify-between'
            }`}
          >
            <span className="flex items-center gap-3">
              <Bell className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              {!isCollapsed && <span>Overdue</span>}
            </span>
            {!isCollapsed && (
              <span
                className={`inline-flex min-w-[22px] items-center justify-center rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                  overdueCount > 0
                    ? 'bg-[#ec3b99] text-white'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {overdueCount}
              </span>
            )}
          </button>
        </div>

        {/* Workspaces (real quick filter shortcuts) */}
        {!isCollapsed && (
          <div className="mt-7 border-t border-slate-100 pt-5">
            <div className="mb-3 flex items-center justify-between px-2">
              <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                Quick Views
              </p>
              <Link
                to="/tasks"
                onClick={onCloseMobile}
                className="text-xs font-medium text-slate-400 hover:text-violet-600"
                title="View all tasks"
              >
                All
              </Link>
            </div>
            <div className="space-y-1.5">
              {QUICK_WORKSPACES.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={onCloseMobile}
                  className="flex items-center gap-2.5 rounded-xl px-2 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                >
                  <span
                    className={`h-3.5 w-3.5 shrink-0 rounded-[4px] border ${item.boxClass}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Bottom Profile / Live API Health */}
      <div className="border-t border-slate-100 p-4">
        <div
          className={`flex items-center gap-3 rounded-2xl bg-[#f7f5fc] p-2.5 ${
            isCollapsed ? 'justify-center' : ''
          }`}
          title={health.label}
        >
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#6326ec] to-[#ec4899] text-xs font-bold text-white">
            DT
            <span
              className={`absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full ring-2 ring-white ${statusColor}`}
              aria-hidden="true"
            />
          </div>
          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-slate-900">DevTrack Workspace</p>
              <p className="truncate text-[11px] font-medium text-slate-500">{health.label}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block transition-all duration-200 ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        }`}
      >
        {renderContent(collapsed)}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-64 shadow-2xl">{renderContent(false)}</aside>
        </div>
      )}
    </>
  );
}
