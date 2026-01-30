/**
 * Job Alert Controller
 * 
 * API endpoints for job alert management:
 * - POST   /api/seekers/alerts - Create job alert
 * - GET    /api/seekers/alerts - Get user's job alerts
 * - PUT    /api/seekers/alerts/:id - Update job alert
 * - DELETE /api/seekers/alerts/:id - Delete job alert
 */

import { Request, Response } from 'express';
import { jobAlertService } from '@/services/jobAlertService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class JobAlertController {
  /**
   * Create job alert
   * POST /api/seekers/alerts
   */
  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const alert = await jobAlertService.createAlert(userId, req.body);

      sendSuccess(res, alert, 'Job alert created successfully');
    } catch (error: any) {
      logger.error('Create job alert controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendError(res, error.message || 'Seeker profile not found', HttpStatus.NOT_FOUND);
      } else {
        sendError(res, error.message || 'Failed to create job alert', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Get user's job alerts
   * GET /api/seekers/alerts
   */
  getAlerts = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        logger.warn('Get job alerts: User not authenticated');
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      logger.info(`Get job alerts: Fetching alerts for userId: ${userId}`);
      const alerts = await jobAlertService.getAlerts(userId);
      logger.info(`Get job alerts: Found ${alerts.length} alerts for userId: ${userId}`);

      sendSuccess(res, alerts, 'Job alerts retrieved successfully');
    } catch (error: any) {
      logger.error('Get job alerts controller error:', error);
      // If seeker profile not found, return empty array instead of error
      if (error.statusCode === HttpStatus.NOT_FOUND && error.message?.includes('Seeker profile not found')) {
        logger.info('Get job alerts: Seeker profile not found, returning empty array');
        sendSuccess(res, [], 'No job alerts found');
        return;
      }
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendError(res, error.message || 'Seeker profile not found', HttpStatus.NOT_FOUND);
      } else {
        sendError(res, error.message || 'Failed to get job alerts', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Update job alert
   * PUT /api/seekers/alerts/:id
   */
  update = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const alertId = req.params.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const alert = await jobAlertService.updateAlert(userId, alertId, req.body);

      sendSuccess(res, alert, 'Job alert updated successfully');
    } catch (error: any) {
      logger.error('Update job alert controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendError(res, error.message || 'Job alert not found', HttpStatus.NOT_FOUND);
      } else if (error.statusCode === HttpStatus.FORBIDDEN) {
        sendError(res, error.message || 'Permission denied', HttpStatus.FORBIDDEN);
      } else {
        sendError(res, error.message || 'Failed to update job alert', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Delete job alert
   * DELETE /api/seekers/alerts/:id
   */
  delete = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const alertId = req.params.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      await jobAlertService.deleteAlert(userId, alertId);

      sendSuccess(res, null, 'Job alert deleted successfully');
    } catch (error: any) {
      logger.error('Delete job alert controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendError(res, error.message || 'Job alert not found', HttpStatus.NOT_FOUND);
      } else if (error.statusCode === HttpStatus.FORBIDDEN) {
        sendError(res, error.message || 'Permission denied', HttpStatus.FORBIDDEN);
      } else {
        sendError(res, error.message || 'Failed to delete job alert', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };
}

export const jobAlertController = new JobAlertController();

