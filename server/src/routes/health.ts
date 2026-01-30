// Health check routes

import { Router, type IRouter } from 'express';
import { healthController } from '@/controllers/healthController';

const router: IRouter = Router();

// GET /health
router.get('/', healthController.health);

// GET /health/ready
router.get('/ready', healthController.ready);

// GET /health/live
router.get('/live', healthController.live);

export { router as healthRoutes };

