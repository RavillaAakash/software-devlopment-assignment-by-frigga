import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { PriorityBadge } from '../components/Badges';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '../components/FeedbackStates';
import { TaskFormModal } from '../components/TaskFormModal';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { useTasks } from '../hooks/useTasks';
import { getErrorMessage } from '../services/api';
import { createTask, deleteTask, updateTask } from '../services/taskService';
import { formatDate, isOverdue } from '../utils/formatDate';
import { SORT_OPTIONS, TASK_PRIORITIES, TASK_STATUSES } from '../utils/taskConstants';

export function TasksPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'All');
  const [priorityFilter, setPriorityFilter] = useState(searchParams.get('priority') || 'All');
  const [overdueOnly, setOverdueOnly] = useState(searchParams.get('overdue') === 'true');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    setSearchInput(searchParams.get('search') || '');
    setStatusFilter(searchParams.get('status') || 'All');
    setPriorityFilter(searchParams.get('priority') || 'All');
    setOverdueOnly(searchParams.get('overdue') === 'true');
  }, [searchParams]);

  const debouncedSearch = useDebounce(searchInput, 300);
  const { tasks, setTasks, loading, error, refreshTasks } = useTasks({
    search: debouncedSearch,
    status: statusFilter,
    priority: priorityFilter,
    overdue: overdueOnly,
    sort: sortBy,
  });

  const { showToast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All' ||
    overdueOnly ||
    sortBy !== 'newest';

  const handleClearFilters = () => {
    setSearchInput('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setOverdueOnly(false);
    setSortBy('newest');
    setSearchParams({});
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setFormOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setFormOpen(true);
  };

  const handleSaveTask = async (payload) => {
    setSubmitting(true);
    try {
      if (editingTask) {
        await updateTask(editingTask._id, payload);
        showToast('Task updated successfully', 'success');
      } else {
        await createTask(payload);
        showToast('Task created successfully', 'success');
      }
      setFormOpen(false);
      setEditingTask(null);
      await refreshTasks();
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (task, nextStatus) => {
    try {
      const result = await updateTask(task._id, { status: nextStatus });
      const updated = result.data;
      setTasks((prev) => {
        if (statusFilter !== 'All' && updated.status !== statusFilter) {
          return prev.filter((item) => item._id !== task._id);
        }
        return prev.map((item) => (item._id === task._id ? updated : item));
      });
      showToast(`Status changed to "${nextStatus}"`, 'success');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update task status.'), 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      await deleteTask(taskToDelete._id);
      setTasks((prev) => prev.filter((item) => item._id !== taskToDelete._id));
      showToast('Task deleted successfully', 'success');
      setTaskToDelete(null);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete task.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Tasks &amp; Bugs</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, search, filter, prioritize, and update development issues.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6326ec] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(99,38,236,0.24)] transition hover:bg-[#5218d6]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add new task
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <section
        aria-label="Search and filter tasks"
        className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <label htmlFor="search-tasks" className="sr-only">
              Search tasks by title
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="search-tasks"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by task title..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="filter-status" className="sr-only">
              Filter by status
            </label>
            <select
              id="filter-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="filter-priority" className="sr-only">
              Filter by priority
            </label>
            <select
              id="filter-priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Priorities</option>
              {TASK_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex gap-2">
            <label htmlFor="sort-tasks" className="sr-only">
              Sort tasks
            </label>
            <select
              id="sort-tasks"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                title="Clear filters"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span className="hidden xl:inline">Clear</span>
              </button>
            )}
          </div>
        </div>
        {!loading && !error && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-2">
              <span>
                Showing <strong className="font-semibold text-slate-700">{tasks.length}</strong>{' '}
                {tasks.length === 1 ? 'task' : 'tasks'}
              </span>
              {overdueOnly && (
                <span className="inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                  Overdue only
                </span>
              )}
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="font-semibold text-[#6326ec] hover:text-[#4b18bf]"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}
      </section>

      {/* Task List / States */}
      {loading ? (
        <LoadingState label="Loading tasks..." />
      ) : error ? (
        <ErrorState title="Could not load tasks" message={error} onRetry={refreshTasks} />
      ) : tasks.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? 'No matching tasks found' : 'No tasks created yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting your search query or clearing the active filters.'
              : 'Get started by adding your first development task or bug report.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Clear Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create First Task
              </button>
            )
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left">
                <thead className="bg-slate-50">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                      Task
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                      Priority
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                      Due Date
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right text-xs font-semibold tracking-wider text-slate-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {tasks.map((task) => {
                    const overdue = isOverdue(task.dueDate, task.status);
                    return (
                      <tr key={task._id} className="transition hover:bg-slate-50/80">
                        <td className="max-w-md px-5 py-4">
                          <Link
                            to={`/tasks/${task._id}`}
                            className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600"
                          >
                            {task.title}
                          </Link>
                          {task.description && (
                            <p className="mt-0.5 truncate text-xs text-slate-500">
                              {task.description}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <label htmlFor={`status-${task._id}`} className="sr-only">
                            Status for {task.title}
                          </label>
                          <select
                            id={`status-${task._id}`}
                            value={task.status}
                            onChange={(e) => handleQuickStatusChange(task, e.target.value)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                          >
                            {TASK_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-4">
                          <PriorityBadge priority={task.priority} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-sm">
                          <span className={overdue ? 'font-medium text-rose-600' : 'text-slate-600'}>
                            {formatDate(task.dueDate)}
                          </span>
                          {overdue && (
                            <span className="ml-1.5 rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-600 uppercase">
                              Overdue
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Link
                              to={`/tasks/${task._id}`}
                              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                              aria-label={`View details for ${task.title}`}
                              title="View details"
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => openEditModal(task)}
                              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                              aria-label={`Edit ${task.title}`}
                              title="Edit task"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setTaskToDelete(task)}
                              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                              aria-label={`Delete ${task.title}`}
                              title="Delete task"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {tasks.map((task) => {
              const overdue = isOverdue(task.dueDate, task.status);
              return (
                <article
                  key={task._id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/tasks/${task._id}`}
                      className="text-sm font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {task.title}
                    </Link>
                    <PriorityBadge priority={task.priority} />
                  </div>
                  {task.description && (
                    <p className="mt-1.5 line-clamp-2 text-xs text-slate-500">{task.description}</p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <select
                      aria-label={`Status for ${task.title}`}
                      value={task.status}
                      onChange={(e) => handleQuickStatusChange(task, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      {TASK_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                    <span className={`text-xs ${overdue ? 'font-medium text-rose-600' : 'text-slate-500'}`}>
                      {formatDate(task.dueDate)}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-end gap-2">
                    <Link
                      to={`/tasks/${task._id}`}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700"
                    >
                      Details
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEditModal(task)}
                      className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setTaskToDelete(task)}
                      className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      <TaskFormModal
        isOpen={formOpen}
        initialTask={editingTask}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        submitting={submitting}
      />

      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        title="Delete Task"
        message={
          taskToDelete
            ? `Are you sure you want to permanently delete "${taskToDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Task"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />
    </div>
  );
}
