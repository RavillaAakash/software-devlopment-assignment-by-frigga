import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
} from '../controllers/taskController.js';
import { requireDbConnection } from '../middleware/requireDbConnection.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import {
  validateCreateTask,
  validateTaskQueryParams,
  validateUpdateTask,
} from '../middleware/validateTask.js';

const router = Router();

router.use(requireDbConnection);

router.get('/', validateTaskQueryParams, getTasks);
router.get('/:id', validateObjectId, getTaskById);
router.post('/', validateCreateTask, createTask);
router.put('/:id', validateObjectId, validateUpdateTask, updateTask);
router.delete('/:id', validateObjectId, deleteTask);

export default router;
