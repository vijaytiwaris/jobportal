// Provider routes

import { Router, type IRouter } from 'express';
import { companiesController } from '@/controllers/companiesController';
import { authenticate } from '@/middleware/auth';

const router: IRouter = Router();

// Apply authentication to all provider routes
router.use(authenticate);

// GET /api/providers/profile - Get current user's company profile
router.get('/profile', companiesController.getProfile);

// GET /api/providers/profile/strength - Get profile strength (completion percentage)
router.get('/profile/strength', companiesController.getProfileStrength);

export default router;






