// Job routes

import { Router, type IRouter } from 'express';
import { jobController } from '@/controllers/jobController';
import { authenticate } from '@/middleware/auth';

const router: IRouter = Router();

// Protected routes - require authentication
router.use(authenticate);

// POST /api/jobs - Create job
router.post('/', jobController.create);

// GET /api/jobs/company/:companyId - Get company jobs (must be before /:id)
router.get('/company/:companyId', jobController.getByCompanyId);

// PUT /api/jobs/:id - Update job
router.put('/:id', jobController.update);

// DELETE /api/jobs/:id - Delete job
router.delete('/:id', jobController.delete);

export default router;

