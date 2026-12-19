import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import { CalendarWidget } from '../components/CalendarWidget';
import { EmptyState, ErrorState, LoadingState } from '../components/FeedbackStates';
import { TaskFormModal } from '../components/TaskFormModal';
import { useToast } from '../context/ToastContext';
import { useTasks } from '../hooks/useTasks';
import { createTask } from '../services/taskService';
import { formatDate, isOverdue } from '../utils/formatDate';

export function CalendarPage() {
  const { tasks, loading, error, refreshTasks } = useTasks({ sort: 'dueDateAsc' });
  const { showToast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleCreateTask = async (payload) => {
    setSubmitting(true);
    try {
      await createTask(payload);
      setCreateOpen(false);
      showToast('Task created successfully', 'success');
      await refreshTasks();
    } finally {
      setSubmitting(false);
    }
  };

  const scheduledTasks = tasks.filter((t) => Boolean(t.dueDate));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Calendar</h1>
          <p className="mt-1 text-sm text-slate-500">
            Browse tasks by due date across months. Click any date dot to jump straight to a task.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6326ec] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(99,38,236,0.24)] transition hover:bg-[#5218d6]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add new task
        </button>
      </div>

      {loading ? (
        <LoadingState label="Loading calendar schedule..." />
      ) : error ? (
        <ErrorState title="Could not load calendar" message={error} onRetry={refreshTasks} />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <CalendarWidget tasks={tasks} compact={false} />
          </div>

          <section className="card-surface p-6 lg:col-span-7">
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              Upcoming Deadlines
            </h2>
            <p className="text-xs text-slate-500">
              {scheduledTasks.length} scheduled {scheduledTasks.length === 1 ? 'task' : 'tasks'} with due dates
            </p>

            {scheduledTasks.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="No due dates scheduled"
                  description="Add due dates to your tasks to track them on the calendar."
                />
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {scheduledTasks.map((task) => {
                  const overdue = isOverdue(task.dueDate, task.status);
                  return (
                    <li
                      key={task._id}
                      className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/tasks/${task._id}`}
                          className="block truncate text-sm font-semibold text-slate-900 hover:text-[#6326ec]"
                        >
                          {task.title}
                        </Link>
                        <p
                          className={`mt-0.5 text-xs ${
                            overdue ? 'font-semibold text-rose-600' : 'text-slate-500'
                          }`}
                        >
                          Due {formatDate(task.dueDate)}
                          {overdue ? ' • Overdue' : ''}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <PriorityBadge priority={task.priority} />
                        <StatusBadge status={task.status} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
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
