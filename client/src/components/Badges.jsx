import {
  PRIORITY_BADGE_STYLES,
  PRIORITY_DOT_STYLES,
  STATUS_BADGE_STYLES,
} from '../utils/taskConstants';

export function StatusBadge({ status }) {
  const badgeClass = STATUS_BADGE_STYLES[status] || STATUS_BADGE_STYLES['To Do'];

  return (
    <span
      className={`inline-flex min-w-[92px] items-center justify-center rounded-lg border px-2.5 py-1 text-xs font-semibold ${badgeClass}`}
    >
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const badgeClass = PRIORITY_BADGE_STYLES[priority] || PRIORITY_BADGE_STYLES.Medium;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${badgeClass}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOT_STYLES[priority] || PRIORITY_DOT_STYLES.Medium}`}
        aria-hidden="true"
      />
      {priority}
    </span>
  );
}

export function PriorityDotLabel({ priority }) {
  const dotClass = PRIORITY_DOT_STYLES[priority] || PRIORITY_DOT_STYLES.Medium;
  return (
    <span className="inline-flex items-center gap-2 text-sm text-slate-600">
      <span className={`h-2 w-2 rounded-full ${dotClass}`} aria-hidden="true" />
      {priority} Priority
    </span>
  );
}
