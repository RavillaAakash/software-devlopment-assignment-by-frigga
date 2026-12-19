import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlarmClock,
  ArrowRight,
  ArrowUpDown,
  FileWarning,
  Plus,
  Search,
} from 'lucide-react';
import { PriorityDotLabel, StatusBadge } from '../components/Badges';
import { CalendarWidget } from '../components/CalendarWidget';
import { EmptyState, ErrorState, LoadingState } from '../components/FeedbackStates';
import { TaskFormModal } from '../components/TaskFormModal';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { createTask, fetchDashboardStats, fetchTasks } from '../services/taskService';
import { formatRelativeDueLabel, formatShortMonthDay, isOverdue } from '../utils/formatDate';

const EMPTY_STATS = {
  totalTasks: 0,
  pendingTasks: 0,
  inProgressTasks: 0,
  completedTasks: 0,
  highPriorityTasks: 0,
  overdueTasks: 0,
  dueTodayTasks: 0,
  byStatus: { 'To Do': 0, 'In Progress': 0, Completed: 0 },
  byPriority: { Low: 0, Medium: 0, High: 0 },
  plannedTasks: [],
  recentTasks: [],
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [stats, setStats] = useState(EMPTY_STATS);
  const [allTasks, setAllTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [quickSearch, setQuickSearch] = useState('');
  const [sortField, setSortField] = useState('updatedAt');
  const [sortAsc, setSortAsc] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, tasksRes] = await Promise.all([
        fetchDashboardStats(),
        fetchTasks({ sort: 'newest' }),
      ]);
      setStats({ ...EMPTY_STATS, ...(statsRes.data || {}) });
      setAllTasks(tasksRes.data || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const query = quickSearch.trim();
    if (query) {
      navigate(`/tasks?search=${encodeURIComponent(query)}`);
    } else {
      navigate('/tasks');
    }
  };

  const handleCreateTask = async (payload) => {
    setSubmitting(true);
    try {
      await createTask(payload);
      setCreateOpen(false);
      showToast('Task created successfully', 'success');
      await loadDashboard();
    } finally {
      setSubmitting(false);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const sortedRecentTasks = useMemo(() => {
    const priorityRank = { High: 3, Medium: 2, Low: 1 };
    const statusRank = { 'To Do': 1, 'In Progress': 2, Completed: 3 };
    const list = [...(stats.recentTasks || [])];

    list.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'status') {
        cmp = (statusRank[a.status] || 0) - (statusRank[b.status] || 0);
      } else if (sortField === 'title') {
        cmp = (a.title || '').localeCompare(b.title || '');
      } else if (sortField === 'priority') {
        cmp = (priorityRank[a.priority] || 0) - (priorityRank[b.priority] || 0);
      } else if (sortField === 'dueDate') {
        const da = a.dueDate ? new Date(a.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
        const db = b.dueDate ? new Date(b.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
        cmp = da - db;
      } else {
        cmp = new Date(a.updatedAt || a.createdAt).getTime() - new Date(b.updatedAt || b.createdAt).getTime();
      }
      return sortAsc ? cmp : -cmp;
    });

    return list;
  }, [stats.recentTasks, sortField, sortAsc]);

  const plannedTasks = stats.plannedTasks || [];

  return (
    <div className="space-y-5">
      {loading ? (
        <LoadingState label="Loading your DevTrack dashboard..." />
      ) : error ? (
        <ErrorState
          title="Could not load dashboard"
          message={error}
          onRetry={loadDashboard}
        />
      ) : (
        <>
          {/* Top Main Grid (Matches Reference Layout) */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            {/* Left Primary Panel */}
            <div className="card-surface flex flex-col justify-between p-6 xl:col-span-8">
              {/* Greeting */}
              <div>
                <h1 className="text-2xl font-medium tracking-tight text-slate-900">
                  Hello, <span className="font-bold">Developer</span>
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  {stats.dueTodayTasks > 0 ? (
                    <>
                      You have <strong className="font-semibold text-slate-800">{stats.dueTodayTasks}</strong>{' '}
                      {stats.dueTodayTasks === 1 ? 'task' : 'tasks'} due today •{' '}
                    </>
                  ) : null}
                  <strong className="font-semibold text-slate-800">{stats.pendingTasks}</strong> pending,{' '}
                  <strong className="font-semibold text-slate-800">{stats.inProgressTasks}</strong> in progress, and{' '}
                  <strong className="font-semibold text-slate-800">{stats.completedTasks}</strong> completed ({stats.totalTasks} total).
                </p>

                {/* Two Gradient Hero Cards */}
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Link
                    to="/tasks?overdue=true"
                    className="hero-card-purple group flex items-center justify-between rounded-[22px] p-5 text-white shadow-[0_12px_28px_rgba(99,38,236,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_34px_rgba(99,38,236,0.34)]"
                  >
                    <div className="relative z-10">
                      <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                        <FileWarning className="h-4 w-4 text-white" aria-hidden="true" />
                      </div>
                      <p className="text-lg font-semibold leading-tight">Overdue tasks</p>
                      <p className="mt-1 text-sm text-violet-100">
                        {stats.overdueTasks} {stats.overdueTasks === 1 ? 'task' : 'tasks'}
                      </p>
                    </div>
                    <ArrowRight
                      className="relative z-10 h-5 w-5 text-white/90 transition group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>

                  <Link
                    to="/tasks?priority=High"
                    className="hero-card-coral group flex items-center justify-between rounded-[22px] p-5 text-white shadow-[0_12px_28px_rgba(255,90,90,0.26)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_34px_rgba(255,90,90,0.34)]"
                  >
                    <div className="relative z-10">
                      <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                        <AlarmClock className="h-4 w-4 text-white" aria-hidden="true" />
                      </div>
                      <p className="text-lg font-semibold leading-tight">High priority tasks</p>
                      <p className="mt-1 text-sm text-rose-50">
                        {stats.highPriorityTasks} {stats.highPriorityTasks === 1 ? 'task' : 'tasks'}
                      </p>
                    </div>
                    <ArrowRight
                      className="relative z-10 h-5 w-5 text-white/90 transition group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>

              {/* Planned Tasks Section */}
              <div className="mt-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold tracking-tight text-slate-900">Planned tasks</h2>
                    <p className="text-xs text-slate-500">
                      Open tasks ordered by upcoming due date.
                    </p>
                  </div>
                  <Link
                    to="/tasks"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-violet-300 hover:text-violet-700"
                  >
                    View all
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                {plannedTasks.length === 0 ? (
                  <div className="mt-4">
                    <EmptyState
                      title="No open tasks planned"
                      description="Everything is completed or no tasks have been added yet."
                      action={
                        <button
                          type="button"
                          onClick={() => setCreateOpen(true)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#6326ec] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#5218d6]"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          Add new task
                        </button>
                      }
                    />
                  </div>
                ) : (
                  <ul className="mt-4 divide-y divide-slate-100">
                    {plannedTasks.slice(0, 4).map((task) => {
                      const dueLabel = formatRelativeDueLabel(task.dueDate, task.status);
                      const overdue = isOverdue(task.dueDate, task.status);

                      return (
                        <li
                          key={task._id}
                          className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <StatusBadge status={task.status} />
                            <Link
                              to={`/tasks/${task._id}`}
                              className="truncate text-sm font-medium text-slate-800 hover:text-[#6326ec]"
                            >
                              {task.title}
                            </Link>
                          </div>
                          <div className="flex shrink-0 items-center gap-3 pl-[104px] sm:pl-0">
                            <span
                              className={`inline-flex min-w-[68px] items-center justify-center rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                                overdue
                                  ? 'border-rose-300 bg-rose-50 text-rose-600'
                                  : 'border-slate-400/70 bg-white text-slate-700'
                              }`}
                            >
                              {dueLabel}
                            </span>
                            <Link
                              to={`/tasks/${task._id}`}
                              className="whitespace-nowrap text-xs font-semibold text-[#6326ec] transition hover:text-[#4b18bf]"
                            >
                              Go to task
                            </Link>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            {/* Right Utility + Calendar Column */}
            <div className="flex flex-col gap-4 xl:col-span-4">
              {/* Top Search + Add New Task Button */}
              <div className="flex items-center gap-3">
                <form onSubmit={handleSearchSubmit} className="relative flex-1">
                  <label htmlFor="dashboard-search" className="sr-only">
                    Search tasks
                  </label>
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="dashboard-search"
                    type="search"
                    value={quickSearch}
                    onChange={(e) => setQuickSearch(e.target.value)}
                    placeholder="Search"
                    className="w-full rounded-xl border border-slate-200/80 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-800 shadow-[0_4px_16px_rgba(76,29,149,0.03)] placeholder:text-slate-400 focus:border-[#6326ec] focus:outline-none"
                  />
                </form>
                <button
                  type="button"
                  onClick={() => setCreateOpen(true)}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#6326ec] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(99,38,236,0.28)] transition hover:bg-[#5218d6]"
                >
                  <span>Add new task</span>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Interactive Month Calendar */}
              <CalendarWidget tasks={allTasks} compact />
            </div>
          </div>

          {/* Bottom Full-Width Table Card (Matches "Your projects" Card) */}
          <section className="card-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900">Recent tasks</h2>
                <p className="text-xs text-slate-500">
                  List of tasks that have been most recently updated in your workspace.
                </p>
              </div>
              <Link
                to="/tasks"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-violet-300 hover:text-violet-700"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {sortedRecentTasks.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="No tasks yet"
                  description="Click 'Add new task' above to create your first issue."
                />
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full border-separate border-spacing-y-2 text-left">
                  <thead>
                    <tr className="text-xs font-medium text-slate-500">
                      <th scope="col" className="px-3 pb-1">
                        <button
                          type="button"
                          onClick={() => handleSort('status')}
                          className="inline-flex items-center gap-1 hover:text-slate-800"
                        >
                          Status <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </th>
                      <th scope="col" className="px-3 pb-1">
                        <button
                          type="button"
                          onClick={() => handleSort('title')}
                          className="inline-flex items-center gap-1 hover:text-slate-800"
                        >
                          Task <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </th>
                      <th scope="col" className="px-3 pb-1">
                        <button
                          type="button"
                          onClick={() => handleSort('priority')}
                          className="inline-flex items-center gap-1 hover:text-slate-800"
                        >
                          Priority <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </th>
                      <th scope="col" className="px-3 pb-1">
                        <button
                          type="button"
                          onClick={() => handleSort('dueDate')}
                          className="inline-flex items-center gap-1 hover:text-slate-800"
                        >
                          Due Date <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </th>
                      <th scope="col" className="px-3 pb-1 text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedRecentTasks.map((task) => {
                      const overdue = isOverdue(task.dueDate, task.status);
                      return (
                        <tr
                          key={task._id}
                          className="rounded-xl bg-white transition hover:bg-[#faf8ff]"
                        >
                          <td className="border-y border-l border-slate-100 px-3 py-3 first:rounded-l-xl">
                            <StatusBadge status={task.status} />
                          </td>
                          <td className="max-w-sm border-y border-slate-100 px-3 py-3">
                            <Link
                              to={`/tasks/${task._id}`}
                              className="block truncate text-sm font-medium text-slate-800 hover:text-[#6326ec]"
                            >
                              {task.title}
                            </Link>
                          </td>
                          <td className="whitespace-nowrap border-y border-slate-100 px-3 py-3">
                            <PriorityDotLabel priority={task.priority} />
                          </td>
                          <td className="whitespace-nowrap border-y border-slate-100 px-3 py-3 text-sm">
                            <span className={overdue ? 'font-semibold text-rose-600' : 'text-slate-600'}>
                              {formatShortMonthDay(task.dueDate)}
                            </span>
                          </td>
                          <td className="whitespace-nowrap border-y border-r border-slate-100 px-3 py-3 text-right last:rounded-r-xl">
                            <Link
                              to={`/tasks/${task._id}`}
                              className="text-xs font-semibold text-[#6326ec] transition hover:text-[#4b18bf]"
                            >
                              Go to task
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      <TaskFormModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreateTask}
        submitting={submitting}
      />
    </div>
  );
}
