/**
 * Admin Routes
 * 
 * User Management:
 * GET    /api/admin/users - List all users (with pagination)
 * GET    /api/admin/users/:id - Get user by ID
 * PUT    /api/admin/users/:id/status - Update user status
 * PUT    /api/admin/users/:id/role - Update user role
 * GET    /api/admin/users/:id/activity - Get user activity logs
 * 
 * Job Moderation:
 * GET    /api/admin/jobs/pending - Get pending jobs
 * PUT    /api/admin/jobs/:id/approve - Approve job
 * PUT    /api/admin/jobs/:id/reject - Reject job
 */

import { Router } from 'express';
import { adminController } from '@/controllers/adminController';
import { jobController } from '@/controllers/jobController';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/requireAdmin';
import { validateBody } from '@/middleware/validation';
import { updateStatusSchema, updateRoleSchema } from '@/validators/adminValidators';
import type { IRouter } from 'express';

const router: IRouter = Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(requireAdmin);

// User management routes
router.get('/users', adminController.listUsers);
router.get('/users/:id', adminController.getUserById);
router.put('/users/:id/status', validateBody(updateStatusSchema), adminController.updateUserStatus);
router.put('/users/:id/role', validateBody(updateRoleSchema), adminController.updateUserRole);
router.get('/users/:id/activity', adminController.getUserActivity);

// Dashboard statistics
router.get('/dashboard/stats', adminController.getDashboardStats);

// Job moderation routes
router.get('/jobs/pending', jobController.getPendingJobs);
router.get('/jobs/counts', jobController.getJobCounts);
router.put('/jobs/:id/approve', jobController.approveJob);
router.put('/jobs/:id/reject', jobController.rejectJob);

export default router;

