/**
 * Seeker Profile Controller
 * 
 * API endpoints:
 * - GET /api/seekers/profile - Get current user's seeker profile
 * - POST /api/seekers/profile - Create seeker profile
 * - PUT /api/seekers/profile - Update seeker profile
 */

import { Request, Response } from 'express';
import { seekerProfileService } from '@/services/seekerProfileService';
import { sendSuccess, sendError, sendCreated, sendNotFound } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class SeekerProfileController {
  /**
   * Get current user's seeker profile
   * GET /api/seekers/profile
   */
  getProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const profile = await seekerProfileService.getProfile(userId);

      sendSuccess(res, profile, 'Profile retrieved successfully');
    } catch (error: any) {
      logger.error('Get seeker profile controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Seeker profile not found');
      } else {
        sendError(res, error.message || 'Failed to get profile', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Create seeker profile
   * POST /api/seekers/profile
   */
  createProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const profile = await seekerProfileService.createProfile(userId, req.body);

      sendCreated(res, profile, 'Seeker profile created successfully');
    } catch (error: any) {
      logger.error('Create seeker profile controller error:', error);
      if (error.statusCode === HttpStatus.CONFLICT) {
        sendError(res, error.message || 'Profile already exists', HttpStatus.CONFLICT);
      } else {
        sendError(res, error.message || 'Failed to create profile', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Update seeker profile
   * PUT /api/seekers/profile
   */
  updateProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const profile = await seekerProfileService.updateProfile(userId, req.body);

      sendSuccess(res, profile, 'Profile updated successfully');
    } catch (error: any) {
      logger.error('Update seeker profile controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Seeker profile not found');
      } else {
        sendError(res, error.message || 'Failed to update profile', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Get profile strength (completion percentage)
   * GET /api/seekers/profile/strength
   */
  getProfileStrength = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const strength = await seekerProfileService.calculateProfileStrength(userId);

      sendSuccess(res, { strength, percentage: strength }, 'Profile strength calculated successfully');
    } catch (error: any) {
      logger.error('Get seeker profile strength controller error:', error);
      sendError(res, error.message || 'Failed to calculate profile strength', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Get all skills for current user
   * GET /api/seekers/skills
   */
  getSkills = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const skills = await seekerProfileService.getSkills(userId);

      sendSuccess(res, skills, 'Skills retrieved successfully');
    } catch (error: any) {
      logger.error('Get seeker skills controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Seeker profile not found');
      } else {
        sendError(res, error.message || 'Failed to get skills', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Add a new skill
   * POST /api/seekers/skills
   */
  addSkill = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const skill = await seekerProfileService.addSkill(userId, req.body);

      sendCreated(res, skill, 'Skill added successfully');
    } catch (error: any) {
      logger.error('Add seeker skill controller error:', error);
      if (error.statusCode === HttpStatus.CONFLICT) {
        sendError(res, error.message || 'Skill already exists', HttpStatus.CONFLICT);
      } else if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Seeker profile not found');
      } else {
        sendError(res, error.message || 'Failed to add skill', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Update a skill
   * PUT /api/seekers/skills/:id
   */
  updateSkill = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const skillId = req.params.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      if (!skillId) {
        sendError(res, 'Skill ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const skill = await seekerProfileService.updateSkill(userId, skillId, req.body);

      sendSuccess(res, skill, 'Skill updated successfully');
    } catch (error: any) {
      logger.error('Update seeker skill controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Seeker skill not found');
      } else if (error.statusCode === HttpStatus.CONFLICT) {
        sendError(res, error.message || 'Skill already exists', HttpStatus.CONFLICT);
      } else {
        sendError(res, error.message || 'Failed to update skill', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Delete a skill
   * DELETE /api/seekers/skills/:id
   */
  deleteSkill = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const skillId = req.params.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      if (!skillId) {
        sendError(res, 'Skill ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      await seekerProfileService.deleteSkill(userId, skillId);

      sendSuccess(res, null, 'Skill deleted successfully');
    } catch (error: any) {
      logger.error('Delete seeker skill controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Seeker skill not found');
      } else {
        sendError(res, error.message || 'Failed to delete skill', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Get all education entries for current user
   * GET /api/seekers/education
   */
  getEducation = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const education = await seekerProfileService.getEducation(userId);

      sendSuccess(res, education, 'Education retrieved successfully');
    } catch (error: any) {
      logger.error('Get seeker education controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Seeker profile not found');
      } else {
        sendError(res, error.message || 'Failed to get education', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Add a new education entry
   * POST /api/seekers/education
   */
  addEducation = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const education = await seekerProfileService.addEducation(userId, req.body);

      sendCreated(res, education, 'Education added successfully');
    } catch (error: any) {
      logger.error('Add seeker education controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Seeker profile not found');
      } else {
        sendError(res, error.message || 'Failed to add education', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Update an education entry
   * PUT /api/seekers/education/:id
   */
  updateEducation = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const educationId = req.params.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      if (!educationId) {
        sendError(res, 'Education ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const education = await seekerProfileService.updateEducation(userId, educationId, req.body);

      sendSuccess(res, education, 'Education updated successfully');
    } catch (error: any) {
      logger.error('Update seeker education controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Seeker education not found');
      } else {
        sendError(res, error.message || 'Failed to update education', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Delete an education entry
   * DELETE /api/seekers/education/:id
   */
  deleteEducation = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const educationId = req.params.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      if (!educationId) {
        sendError(res, 'Education ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      await seekerProfileService.deleteEducation(userId, educationId);

      sendSuccess(res, null, 'Education deleted successfully');
    } catch (error: any) {
      logger.error('Delete seeker education controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Seeker education not found');
      } else {
        sendError(res, error.message || 'Failed to delete education', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Get all experience entries for current user
   * GET /api/seekers/experience
   */
  getExperience = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const experience = await seekerProfileService.getExperience(userId);

      sendSuccess(res, experience, 'Experience retrieved successfully');
    } catch (error: any) {
      logger.error('Get seeker experience controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Seeker profile not found');
      } else {
        sendError(res, error.message || 'Failed to get experience', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Add a new experience entry
   * POST /api/seekers/experience
   */
  addExperience = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const experience = await seekerProfileService.addExperience(userId, req.body);

      sendCreated(res, experience, 'Experience added successfully');
    } catch (error: any) {
      logger.error('Add seeker experience controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Seeker profile not found');
      } else {
        sendError(res, error.message || 'Failed to add experience', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Update an experience entry
   * PUT /api/seekers/experience/:id
   */
  updateExperience = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const experienceId = req.params.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      if (!experienceId) {
        sendError(res, 'Experience ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const experience = await seekerProfileService.updateExperience(userId, experienceId, req.body);

      sendSuccess(res, experience, 'Experience updated successfully');
    } catch (error: any) {
      logger.error('Update seeker experience controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Seeker experience not found');
      } else {
        sendError(res, error.message || 'Failed to update experience', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Delete an experience entry
   * DELETE /api/seekers/experience/:id
   */
  deleteExperience = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const experienceId = req.params.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      if (!experienceId) {
        sendError(res, 'Experience ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      await seekerProfileService.deleteExperience(userId, experienceId);

      sendSuccess(res, null, 'Experience deleted successfully');
    } catch (error: any) {
      logger.error('Delete seeker experience controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Seeker experience not found');
      } else {
        sendError(res, error.message || 'Failed to delete experience', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };
}

export const seekerProfileController = new SeekerProfileController();


