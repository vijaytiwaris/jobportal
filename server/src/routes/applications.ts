// Application routes

import { Router, type IRouter } from 'express';
import { applicationController } from '@/controllers/applicationController';
import { authenticate } from '@/middleware/auth';

const router: IRouter = Router();

// All routes require authentication
router.use(authenticate);

// POST /api/applications - Apply to job
router.post('/', applicationController.apply);

// GET /api/applications/me - Get my applications
router.get('/me', applicationController.getMyApplications);

// GET /api/applications/job/:jobId - Get job applications (company owner)
router.get('/job/:jobId', applicationController.getJobApplications);

// PUT /api/applications/:id/status - Update application status
router.put('/:id/status', applicationController.updateStatus);

export default router;


