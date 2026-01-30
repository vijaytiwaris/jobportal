// Company routes

import { Router, type IRouter } from 'express';
import { companyController } from '@/controllers/companyController';
import { authenticate } from '@/middleware/auth';
import { uploadSingleCoverImage } from '@/middleware/upload';

const router: IRouter = Router();

// Public route - Get all companies (must be before protected routes)
router.get('/', companyController.getAll);

// Protected routes - require authentication
router.use(authenticate);

// POST /api/companies - Create company
router.post('/', companyController.create);

// GET /api/companies/me - Get current user's company
router.get('/me', companyController.getMyCompany);

// GET /api/companies/me/strength - Get profile strength
router.get('/me/strength', companyController.getProfileStrength);

// PUT /api/companies/:id/cover-image - Upload cover image
router.put('/:id/cover-image', uploadSingleCoverImage, companyController.uploadCoverImage);

// PUT /api/companies/:id - Update company
router.put('/:id', companyController.update);

export default router;
