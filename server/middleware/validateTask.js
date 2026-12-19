import { ApiError } from '../utils/ApiError.js';
import { TASK_PRIORITIES, TASK_STATUSES } from '../utils/buildTaskQuery.js';

const parseDueDate = (value) => {
  if (value === null || value === '' || value === undefined) {
    return { valid: true, value: null };
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return { valid: false, value: null };
  }
  return { valid: true, value: date };
};

const validateTaskPayload = (body, { isUpdate = false } = {}) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Request body must be a JSON object');
  }

  const errors = [];
  const sanitized = {};

  if (!isUpdate || body.title !== undefined) {
    if (typeof body.title !== 'string' || !body.title.trim()) {
      errors.push({ field: 'title', message: 'Task title is required' });
    } else {
      const trimmed = body.title.trim();
      if (trimmed.length < 3) {
        errors.push({ field: 'title', message: 'Task title must be at least 3 characters' });
      } else if (trimmed.length > 120) {
        errors.push({ field: 'title', message: 'Task title cannot exceed 120 characters' });
      } else {
        sanitized.title = trimmed;
      }
    }
  }

  if (body.description !== undefined) {
    if (body.description === null) {
      sanitized.description = '';
    } else if (typeof body.description !== 'string') {
      errors.push({ field: 'description', message: 'Description must be a string' });
    } else if (body.description.trim().length > 2000) {
      errors.push({ field: 'description', message: 'Description cannot exceed 2000 characters' });
    } else {
      sanitized.description = body.description.trim();
    }
  } else if (!isUpdate) {
    sanitized.description = '';
  }

  if (body.status !== undefined) {
    if (!TASK_STATUSES.includes(body.status)) {
      errors.push({
        field: 'status',
        message: `Status must be one of: ${TASK_STATUSES.join(', ')}`,
      });
    } else {
      sanitized.status = body.status;
    }
  } else if (!isUpdate) {
    sanitized.status = 'To Do';
  }

  if (body.priority !== undefined) {
    if (!TASK_PRIORITIES.includes(body.priority)) {
      errors.push({
        field: 'priority',
        message: `Priority must be one of: ${TASK_PRIORITIES.join(', ')}`,
      });
    } else {
      sanitized.priority = body.priority;
    }
  } else if (!isUpdate) {
    sanitized.priority = 'Medium';
  }

  if (body.dueDate !== undefined) {
    const parsedDate = parseDueDate(body.dueDate);
    if (!parsedDate.valid) {
      errors.push({ field: 'dueDate', message: 'Due date must be a valid date' });
    } else {
      sanitized.dueDate = parsedDate.value;
    }
  } else if (!isUpdate) {
    sanitized.dueDate = null;
  }

  if (isUpdate && Object.keys(sanitized).length === 0 && errors.length === 0) {
    errors.push({ field: 'body', message: 'Provide at least one valid field to update' });
  }

  if (errors.length > 0) {
    throw new ApiError(400, 'Validation failed', errors);
  }

  return sanitized;
};

export const validateCreateTask = (req, res, next) => {
  try {
    req.validatedTask = validateTaskPayload(req.body, { isUpdate: false });
    return next();
  } catch (err) {
    return next(err);
  }
};

export const validateUpdateTask = (req, res, next) => {
  try {
    req.validatedTask = validateTaskPayload(req.body, { isUpdate: true });
    return next();
  } catch (err) {
    return next(err);
  }
};

export const validateTaskQueryParams = (req, res, next) => {
  const { status, priority } = req.query;
  const errors = [];

  if (status && status !== 'All' && !TASK_STATUSES.includes(status)) {
    errors.push({
      field: 'status',
      message: `Status filter must be one of: All, ${TASK_STATUSES.join(', ')}`,
    });
  }

  if (priority && priority !== 'All' && !TASK_PRIORITIES.includes(priority)) {
    errors.push({
      field: 'priority',
      message: `Priority filter must be one of: All, ${TASK_PRIORITIES.join(', ')}`,
    });
  }

  if (errors.length > 0) {
    return next(new ApiError(400, 'Invalid filter parameters', errors));
  }

  return next();
};
