import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../services/api';
import { fetchDashboardStats } from '../services/taskService';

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

export function useDashboardStats() {
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchDashboardStats();
      setStats({ ...EMPTY_STATS, ...(result.data || {}) });
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return { stats, loading, error, refreshStats: loadStats };
}
