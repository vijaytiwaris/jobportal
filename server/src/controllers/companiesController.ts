/**
 * Companies Controller
 * 
 * API endpoints:
 * - GET /api/providers/profile - Get current user's company profile
 * - GET /api/providers/profile/strength - Get profile strength (completion percentage)
 */

import { Request, Response } from 'express';
import { companyService } from '@/services/companyService';
import { sendSuccess, sendError, sendNotFound } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class CompaniesController {
  /**
   * Get current user's company profile
   * GET /api/providers/profile
   */
  getProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const company = await companyService.getCompany(userId);

      sendSuccess(res, company, 'Company profile retrieved successfully');
    } catch (error: any) {
      logger.error('Get company profile controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Company profile not found');
      } else {
        sendError(res, error.message || 'Failed to get profile', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Get profile strength (completion percentage)
   * GET /api/providers/profile/strength
   */
  getProfileStrength = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const strength = await companyService.calculateProfileStrength(userId);

      sendSuccess(res, { strength, percentage: strength }, 'Profile strength calculated successfully');
    } catch (error: any) {
      logger.error('Get company profile strength controller error:', error);
      sendError(res, error.message || 'Failed to calculate profile strength', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const companiesController = new CompaniesController();





