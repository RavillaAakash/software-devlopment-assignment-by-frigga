export const TASK_STATUSES = ['To Do', 'In Progress', 'Completed'];
export const TASK_PRIORITIES = ['Low', 'Medium', 'High'];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'dueDateAsc', label: 'Due Soonest' },
  { value: 'dueDateDesc', label: 'Due Latest' },
  { value: 'titleAsc', label: 'Title (A–Z)' },
];

export const STATUS_BADGE_STYLES = {
  'To Do': 'border-rose-300 bg-rose-50/40 text-rose-600',
  'In Progress': 'border-indigo-400 bg-indigo-50/40 text-indigo-700',
  Completed: 'border-emerald-400 bg-emerald-50/50 text-emerald-700',
};

export const STATUS_DOT_STYLES = {
  'To Do': 'bg-violet-600',
  'In Progress': 'bg-teal-500',
  Completed: 'bg-emerald-500',
};

export const PRIORITY_BADGE_STYLES = {
  Low: 'bg-sky-50 text-sky-700 ring-sky-200',
  Medium: 'bg-violet-50 text-violet-700 ring-violet-200',
  High: 'bg-rose-50 text-rose-600 ring-rose-200',
};

export const PRIORITY_DOT_STYLES = {
  Low: 'bg-sky-500',
  Medium: 'bg-violet-500',
  High: 'bg-rose-500',
};
