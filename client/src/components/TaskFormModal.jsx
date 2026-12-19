import { useEffect, useState } from 'react';
import { TASK_PRIORITIES, TASK_STATUSES } from '../utils/taskConstants';
import { toDateInputValue } from '../utils/formatDate';
import { Modal } from './Modal';

const INITIAL_FORM = {
  title: '',
  description: '',
  status: 'To Do',
  priority: 'Medium',
  dueDate: '',
};

const validateForm = (values) => {
  const errors = {};
  const trimmedTitle = values.title.trim();

  if (!trimmedTitle) {
    errors.title = 'Task title is required.';
  } else if (trimmedTitle.length < 3) {
    errors.title = 'Task title must be at least 3 characters.';
  } else if (trimmedTitle.length > 120) {
    errors.title = 'Task title cannot exceed 120 characters.';
  }

  if (values.description.trim().length > 2000) {
    errors.description = 'Description cannot exceed 2000 characters.';
  }

  if (!TASK_STATUSES.includes(values.status)) {
    errors.status = 'Select a valid status.';
  }

  if (!TASK_PRIORITIES.includes(values.priority)) {
    errors.priority = 'Select a valid priority.';
  }

  return errors;
};

export function TaskFormModal({ isOpen, initialTask = null, onClose, onSubmit, submitting = false }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const isEditing = Boolean(initialTask?._id);

  useEffect(() => {
    if (!isOpen) return;
    if (initialTask) {
      setForm({
        title: initialTask.title || '',
        description: initialTask.description || '',
        status: initialTask.status || 'To Do',
        priority: initialTask.priority || 'Medium',
        dueDate: toDateInputValue(initialTask.dueDate),
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setErrors({});
    setSubmitError('');
  }, [isOpen, initialTask]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitError) setSubmitError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      status: form.status,
      priority: form.priority,
      dueDate: form.dueDate ? form.dueDate : null,
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      setSubmitError(err?.response?.data?.message || err?.message || 'Could not save task.');
      if (Array.isArray(err?.response?.data?.errors)) {
        const mapped = {};
        for (const item of err.response.data.errors) {
          if (item.field && item.message) mapped[item.field] = item.message;
        }
        if (Object.keys(mapped).length > 0) setErrors(mapped);
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title={isEditing ? 'Edit Task' : 'Create New Task'}
      subtitle={
        isEditing
          ? 'Update task details, status, priority, or due date.'
          : 'Track a new development task or software bug.'
      }
      onClose={submitting ? () => {} : onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {submitError && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
          >
            {submitError}
          </div>
        )}

        <div>
          <label htmlFor="task-title" className="block text-sm font-medium text-slate-700">
            Title <span className="text-rose-500">*</span>
          </label>
          <input
            id="task-title"
            name="title"
            type="text"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g., Fix login redirect loop on expired token"
            maxLength={120}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'task-title-error' : undefined}
            className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 shadow-xs transition placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none ${
              errors.title ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300 bg-white'
            }`}
          />
          {errors.title && (
            <p id="task-title-error" className="mt-1 text-xs font-medium text-rose-600">
              {errors.title}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="task-description" className="block text-sm font-medium text-slate-700">
            Description
          </label>
          <textarea
            id="task-description"
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            placeholder="Steps to reproduce, acceptance criteria, or technical notes..."
            maxLength={2000}
            aria-invalid={Boolean(errors.description)}
            className={`mt-1.5 w-full resize-y rounded-lg border px-3 py-2 text-sm text-slate-900 shadow-xs transition placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none ${
              errors.description ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300 bg-white'
            }`}
          />
          <div className="mt-1 flex items-center justify-between">
            {errors.description ? (
              <p className="text-xs font-medium text-rose-600">{errors.description}</p>
            ) : (
              <span />
            )}
            <span className="text-xs text-slate-400">{form.description.length}/2000</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="task-status" className="block text-sm font-medium text-slate-700">
              Status
            </label>
            <select
              id="task-status"
              name="status"
              value={form.status}
              onChange={handleChange}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-none"
            >
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="task-priority" className="block text-sm font-medium text-slate-700">
              Priority
            </label>
            <select
              id="task-priority"
              name="priority"
              value={form.priority}
              onChange={handleChange}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-none"
            >
              {TASK_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="task-due-date" className="block text-sm font-medium text-slate-700">
            Due Date
          </label>
          <input
            id="task-due-date"
            name="dueDate"
            type="date"
            value={form.dueDate}
            onChange={handleChange}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-[#6326ec] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#5218d6] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
