import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, Pencil, Trash2 } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ErrorState, LoadingState } from '../components/FeedbackStates';
import { TaskFormModal } from '../components/TaskFormModal';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { deleteTask, fetchTaskById, updateTask } from '../services/taskService';
import { formatDate, formatDateTime, isOverdue } from '../utils/formatDate';

export function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadTask = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchTaskById(id);
      setTask(result.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Task could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  const handleUpdate = async (payload) => {
    setSaving(true);
    try {
      const result = await updateTask(id, payload);
      setTask(result.data);
      setEditOpen(false);
      showToast('Task updated successfully', 'success');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteTask(id);
      showToast('Task deleted successfully', 'success');
      navigate('/tasks', { replace: true });
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete task.'), 'error');
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingState label="Loading task details..." />;
  }

  if (error || !task) {
    return (
      <div className="space-y-4">
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Tasks
        </Link>
        <ErrorState
          title="Task unavailable"
          message={error || 'This task could not be found.'}
          onRetry={loadTask}
        />
      </div>
    );
  }

  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Tasks
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-rose-700"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete
          </button>
        </div>
      </div>

      <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
          {overdue && (
            <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
              Overdue
            </span>
          )}
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {task.title}
        </h1>

        <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
          <div className="flex items-start gap-2.5">
            <Calendar className="mt-0.5 h-4 w-4 text-slate-400" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-slate-500">Due Date</p>
              <p className={`text-sm font-semibold ${overdue ? 'text-rose-600' : 'text-slate-900'}`}>
                {formatDate(task.dueDate)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Clock className="mt-0.5 h-4 w-4 text-slate-400" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-slate-500">Created</p>
              <p className="text-sm font-semibold text-slate-900">{formatDateTime(task.createdAt)}</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Clock className="mt-0.5 h-4 w-4 text-slate-400" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-slate-500">Last Updated</p>
              <p className="text-sm font-semibold text-slate-900">{formatDateTime(task.updatedAt)}</p>
            </div>
          </div>
        </div>

        <section className="mt-6 border-t border-slate-100 pt-6">
          <h2 className="text-sm font-semibold tracking-wider text-slate-500 uppercase">
            Description
          </h2>
          {task.description ? (
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
              {task.description}
            </p>
          ) : (
            <p className="mt-3 text-sm italic text-slate-400">
              No description provided for this task.
            </p>
          )}
        </section>
      </article>

      <TaskFormModal
        isOpen={editOpen}
        initialTask={task}
        onClose={() => setEditOpen(false)}
        onSubmit={handleUpdate}
        submitting={saving}
      />

      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        title="Delete Task"
        message={`Are you sure you want to permanently delete "${task.title}"? This action cannot be undone.`}
        confirmLabel="Delete Task"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
