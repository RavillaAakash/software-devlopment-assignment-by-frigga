import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../services/api';
import { fetchTasks } from '../services/taskService';

export function useTasks({
  search = '',
  status = 'All',
  priority = 'All',
  overdue = false,
  sort = 'newest',
} = {}) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchTasks({ search, status, priority, overdue, sort });
      setTasks(result.data || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load tasks.'));
    } finally {
      setLoading(false);
    }
  }, [search, status, priority, overdue, sort]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  return { tasks, setTasks, loading, error, refreshTasks: loadTasks };
}
