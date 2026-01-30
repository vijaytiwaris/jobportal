// Interview routes

import { Router, type IRouter } from 'express';
import { interviewController } from '@/controllers/interviewController';
import { authenticate } from '@/middleware/auth';

const router: IRouter = Router();

// Apply authentication to all interview routes
router.use(authenticate);

// POST /api/interviews - Schedule interview
router.post('/', interviewController.create);

// GET /api/interviews/application/:applicationId - Get interviews for application
router.get('/application/:applicationId', interviewController.getByApplication);

// PUT /api/interviews/:id - Update interview
router.put('/:id', interviewController.update);

// DELETE /api/interviews/:id - Cancel interview
router.delete('/:id', interviewController.cancel);

export default router;


