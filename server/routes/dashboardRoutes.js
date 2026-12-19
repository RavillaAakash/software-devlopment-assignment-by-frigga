import { Router } from 'express';
import { getDashboardStats } from '../controllers/dashboardController.js';
import { requireDbConnection } from '../middleware/requireDbConnection.js';

const router = Router();

router.use(requireDbConnection);
router.get('/stats', getDashboardStats);

export default router;
