import Task from '../models/Task.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildTaskQuery, buildTaskSort } from '../utils/buildTaskQuery.js';

// GET /api/tasks
export const getTasks = asyncHandler(async (req, res) => {
  const { search, status, priority, overdue, sort } = req.query;
  const filter = buildTaskQuery({ search, status, priority, overdue });
  const sortOrder = buildTaskSort(sort);

  const tasks = await Task.find(filter).sort(sortOrder).lean();

  res.status(200).json({
    success: true,
    count: tasks.length,
    data: tasks,
  });
});

// GET /api/tasks/:id
export const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).lean();

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  res.status(200).json({
    success: true,
    data: task,
  });
});

// POST /api/tasks
export const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create(req.validatedTask);

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: task,
  });
});

// PUT /api/tasks/:id
export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndUpdate(req.params.id, req.validatedTask, {
    new: true,
    runValidators: true,
  }).lean();

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: task,
  });
});

// DELETE /api/tasks/:id
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id).lean();

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
    data: { _id: task._id },
  });
});
