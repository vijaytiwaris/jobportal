/**
 * Interview Controller
 * 
 * API endpoints for interview management:
 * - POST   /api/interviews - Schedule interview
 * - GET    /api/interviews/application/:applicationId - Get interviews for application
 * - PUT    /api/interviews/:id - Update interview
 * - DELETE /api/interviews/:id - Cancel interview
 */

import { Request, Response } from 'express';
import { interviewService } from '@/services/interviewService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class InterviewController {
  /**
   * Schedule interview
   * POST /api/interviews
   */
  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { applicationId, ...interviewData } = req.body;

      if (!applicationId) {
        sendError(res, 'Application ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const interview = await interviewService.scheduleInterview(applicationId, {
        applicationId,
        ...interviewData,
      }, userId);

      sendSuccess(res, interview, 'Interview scheduled successfully');
    } catch (error: any) {
      logger.error('Create interview controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendError(res, error.message || 'Application not found', HttpStatus.NOT_FOUND);
      } else if (error.statusCode === HttpStatus.FORBIDDEN) {
        sendError(res, error.message || 'Permission denied', HttpStatus.FORBIDDEN);
      } else {
        sendError(res, error.message || 'Failed to schedule interview', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Get interviews for an application
   * GET /api/interviews/application/:applicationId
   */
  getByApplication = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const applicationId = req.params.applicationId;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const interviews = await interviewService.getInterviews(applicationId, userId);

      sendSuccess(res, interviews, 'Interviews retrieved successfully');
    } catch (error: any) {
      logger.error('Get interviews controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendError(res, error.message || 'Application not found', HttpStatus.NOT_FOUND);
      } else if (error.statusCode === HttpStatus.FORBIDDEN) {
        sendError(res, error.message || 'Permission denied', HttpStatus.FORBIDDEN);
      } else {
        sendError(res, error.message || 'Failed to get interviews', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Update interview
   * PUT /api/interviews/:id
   */
  update = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const interviewId = req.params.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const interview = await interviewService.updateInterview(interviewId, req.body, userId);

      sendSuccess(res, interview, 'Interview updated successfully');
    } catch (error: any) {
      logger.error('Update interview controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendError(res, error.message || 'Interview not found', HttpStatus.NOT_FOUND);
      } else if (error.statusCode === HttpStatus.FORBIDDEN) {
        sendError(res, error.message || 'Permission denied', HttpStatus.FORBIDDEN);
      } else {
        sendError(res, error.message || 'Failed to update interview', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Cancel interview
   * DELETE /api/interviews/:id
   */
  cancel = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const interviewId = req.params.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      await interviewService.cancelInterview(interviewId, userId);

      sendSuccess(res, null, 'Interview cancelled successfully');
    } catch (error: any) {
      logger.error('Cancel interview controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendError(res, error.message || 'Interview not found', HttpStatus.NOT_FOUND);
      } else if (error.statusCode === HttpStatus.FORBIDDEN) {
        sendError(res, error.message || 'Permission denied', HttpStatus.FORBIDDEN);
      } else {
        sendError(res, error.message || 'Failed to cancel interview', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };
}

export const interviewController = new InterviewController();


