import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  CheckCircle2,
  Clock3,
  ListTodo,
  RefreshCw,
  Timer,
} from 'lucide-react';
import { ErrorState, LoadingState } from '../components/FeedbackStates';
import { StatCard } from '../components/StatCard';
import { useDashboardStats } from '../hooks/useDashboardStats';

function ProgressBar({ label, count, total, colorClass }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="text-slate-500">
          {count} <span className="text-xs text-slate-400">({pct}%)</span>
        </span>
      </div>
      <div
        className="h-3 w-full overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label}: ${pct}%`}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function ReportsPage() {
  const { stats, loading, error, refreshStats } = useDashboardStats();

  const completionRate =
    stats.totalTasks > 0 ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Reports</h1>
          <p className="mt-1 text-sm text-slate-500">
            Live status and priority analytics computed from MongoDB aggregations.
          </p>
        </div>
        <button
          type="button"
          onClick={refreshStats}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-xs transition hover:border-violet-300 hover:text-violet-700"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Refresh
        </button>
      </div>

      {loading ? (
        <LoadingState label="Generating live reports..." />
      ) : error ? (
        <ErrorState title="Could not load reports" message={error} onRetry={refreshStats} />
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              label="Total Tasks"
              value={stats.totalTasks}
              helper={`${completionRate}% completion rate`}
              icon={ListTodo}
              tone="indigo"
            />
            <StatCard
              label="Pending (To Do)"
              value={stats.pendingTasks}
              helper="Waiting in backlog"
              icon={Clock3}
              tone="slate"
            />
            <StatCard
              label="In Progress"
              value={stats.inProgressTasks}
              helper="Actively underway"
              icon={Timer}
              tone="amber"
            />
            <StatCard
              label="Completed"
              value={stats.completedTasks}
              helper="Resolved & closed"
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatCard
              label="High Priority"
              value={stats.highPriorityTasks}
              helper={`${stats.overdueTasks} currently overdue`}
              icon={AlertOctagon}
              tone="rose"
            />
          </section>

          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="card-surface p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Tasks by Status</h2>
                <Link
                  to="/tasks"
                  className="text-xs font-semibold text-[#6326ec] hover:text-[#4b18bf]"
                >
                  Inspect list
                </Link>
              </div>
              <div className="mt-5 space-y-5">
                <ProgressBar
                  label="To Do"
                  count={stats.pendingTasks}
                  total={stats.totalTasks}
                  colorClass="bg-[#6326ec]"
                />
                <ProgressBar
                  label="In Progress"
                  count={stats.inProgressTasks}
                  total={stats.totalTasks}
                  colorClass="bg-teal-500"
                />
                <ProgressBar
                  label="Completed"
                  count={stats.completedTasks}
                  total={stats.totalTasks}
                  colorClass="bg-emerald-500"
                />
              </div>
            </div>

            <div className="card-surface p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Tasks by Priority</h2>
                <Link
                  to="/tasks?priority=High"
                  className="text-xs font-semibold text-[#6326ec] hover:text-[#4b18bf]"
                >
                  View high priority
                </Link>
              </div>
              <div className="mt-5 space-y-5">
                <ProgressBar
                  label="High"
                  count={stats.byPriority?.High || 0}
                  total={stats.totalTasks}
                  colorClass="bg-[#ff5a5a]"
                />
                <ProgressBar
                  label="Medium"
                  count={stats.byPriority?.Medium || 0}
                  total={stats.totalTasks}
                  colorClass="bg-violet-500"
                />
                <ProgressBar
                  label="Low"
                  count={stats.byPriority?.Low || 0}
                  total={stats.totalTasks}
                  colorClass="bg-sky-500"
                />
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
