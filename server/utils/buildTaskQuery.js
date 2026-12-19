export const TASK_STATUSES = ['To Do', 'In Progress', 'Completed'];
export const TASK_PRIORITIES = ['Low', 'Medium', 'High'];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getUtcTodayStart = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
};

export const buildTaskQuery = ({ search, status, priority, overdue } = {}) => {
  const filter = {};

  if (typeof search === 'string' && search.trim()) {
    filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }

  if (typeof status === 'string' && status.trim() && status !== 'All') {
    filter.status = status.trim();
  }

  if (typeof priority === 'string' && priority.trim() && priority !== 'All') {
    filter.priority = priority.trim();
  }

  if (overdue === 'true' || overdue === true) {
    filter.dueDate = { $ne: null, $lt: getUtcTodayStart() };
    if (!filter.status) {
      filter.status = { $ne: 'Completed' };
    }
  }

  return filter;
};

export const buildTaskSort = (sortParam) => {
  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    dueDateAsc: { dueDate: 1, createdAt: -1 },
    dueDateDesc: { dueDate: -1, createdAt: -1 },
    titleAsc: { title: 1 },
  };
  return sortMap[sortParam] || sortMap.newest;
};
