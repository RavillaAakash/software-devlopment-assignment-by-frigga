import api from './api';

export const fetchTasks = async ({ search, status, priority, overdue, sort } = {}) => {
  const params = {};
  if (search?.trim()) params.search = search.trim();
  if (status && status !== 'All') params.status = status;
  if (priority && priority !== 'All') params.priority = priority;
  if (overdue === true || overdue === 'true') params.overdue = 'true';
  if (sort) params.sort = sort;

  const { data } = await api.get('/tasks', { params });
  return data;
};

export const fetchTaskById = async (id) => {
  const { data } = await api.get(`/tasks/${id}`);
  return data;
};

export const createTask = async (payload) => {
  const { data } = await api.post('/tasks', payload);
  return data;
};

export const updateTask = async (id, payload) => {
  const { data } = await api.put(`/tasks/${id}`, payload);
  return data;
};

export const deleteTask = async (id) => {
  const { data } = await api.delete(`/tasks/${id}`);
  return data;
};

export const fetchDashboardStats = async () => {
  const { data } = await api.get('/dashboard/stats');
  return data;
};

export const fetchHealthStatus = async () => {
  const { data } = await api.get('/health');
  return data;
};
