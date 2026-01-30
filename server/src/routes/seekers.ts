// Seeker routes

import { Router, type IRouter } from 'express';
import { seekerProfileController } from '@/controllers/seekerProfileController';
import { jobAlertController } from '@/controllers/jobAlertController';
import { authenticate } from '@/middleware/auth';

const router: IRouter = Router();

// Apply authentication to all seeker routes
router.use(authenticate);

// GET /api/seekers/profile - Get current user's seeker profile
router.get('/profile', seekerProfileController.getProfile);

// POST /api/seekers/profile - Create seeker profile
router.post('/profile', seekerProfileController.createProfile);

// PUT /api/seekers/profile - Update seeker profile
router.put('/profile', seekerProfileController.updateProfile);

// GET /api/seekers/profile/strength - Get profile strength (completion percentage)
router.get('/profile/strength', seekerProfileController.getProfileStrength);

// Skills management routes
// GET /api/seekers/skills - Get all skills for current user
router.get('/skills', seekerProfileController.getSkills);

// POST /api/seekers/skills - Add a new skill
router.post('/skills', seekerProfileController.addSkill);

// PUT /api/seekers/skills/:id - Update a skill
router.put('/skills/:id', seekerProfileController.updateSkill);

// DELETE /api/seekers/skills/:id - Delete a skill
router.delete('/skills/:id', seekerProfileController.deleteSkill);

// Education management routes
// GET /api/seekers/education - Get all education entries for current user
router.get('/education', seekerProfileController.getEducation);

// POST /api/seekers/education - Add a new education entry
router.post('/education', seekerProfileController.addEducation);

// PUT /api/seekers/education/:id - Update an education entry
router.put('/education/:id', seekerProfileController.updateEducation);

// DELETE /api/seekers/education/:id - Delete an education entry
router.delete('/education/:id', seekerProfileController.deleteEducation);

// Experience management routes
// GET /api/seekers/experience - Get all experience entries for current user
router.get('/experience', seekerProfileController.getExperience);

// POST /api/seekers/experience - Add a new experience entry
router.post('/experience', seekerProfileController.addExperience);

// PUT /api/seekers/experience/:id - Update an experience entry
router.put('/experience/:id', seekerProfileController.updateExperience);

// DELETE /api/seekers/experience/:id - Delete an experience entry
router.delete('/experience/:id', seekerProfileController.deleteExperience);

// Job Alert management routes
// POST /api/seekers/alerts - Create job alert
router.post('/alerts', jobAlertController.create);

// GET /api/seekers/alerts - Get all job alerts for current user
router.get('/alerts', jobAlertController.getAlerts);

// PUT /api/seekers/alerts/:id - Update job alert
router.put('/alerts/:id', jobAlertController.update);

// DELETE /api/seekers/alerts/:id - Delete job alert
router.delete('/alerts/:id', jobAlertController.delete);

export default router;


