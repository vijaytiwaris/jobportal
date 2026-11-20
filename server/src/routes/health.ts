// Health check routes

import { Router, type IRouter } from 'express';
import { healthController } from '@/controllers/healthController';

const router: IRouter = Router();

// GET /health or /api/health - Instant 200 check (<1ms) for Docker/Coolify healthchecks
router.get('/', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

// GET /health/ready
router.get('/ready', healthController.ready);

// GET /health/live
router.get('/live', healthController.live);

// GET /health/detailed
router.get('/detailed', healthController.health);

export { router as healthRoutes };

