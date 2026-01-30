/**
 * Application Controller
 * 
 * API endpoints:
 * - POST /api/applications - Apply to job
 * - GET /api/applications/me - Get my applications
 * - GET /api/applications/job/:jobId - Get job applications (company owner)
 * - PUT /api/applications/:id/status - Update application status
 */

import { Request, Response } from 'express';
import { applicationService } from '@/services/applicationService';
import { sendSuccess, sendError, sendNotFound } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { ApplicationStatus } from '@/types/seekers';

class ApplicationController {
  /**
   * Apply to job
   * POST /api/applications
   */
  apply = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { jobId, ...applicationData } = req.body;

      if (!jobId) {
        sendError(res, 'Job ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const application = await applicationService.applyToJob(userId, jobId, {
        ...applicationData,
        jobId,
      });

      sendSuccess(res, application, 'Application submitted successfully', HttpStatus.CREATED);
    } catch (error: any) {
      logger.error('Apply to job controller error:', error);
      if (error.statusCode === HttpStatus.CONFLICT) {
        sendError(res, error.message || 'Already applied to this job', HttpStatus.CONFLICT);
      } else if (error.statusCode === HttpStatus.NOT_FOUND || error.statusCode === HttpStatus.BAD_REQUEST) {
        sendError(res, error.message, error.statusCode);
      } else {
        sendError(res, error.message || 'Failed to submit application', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Get my applications
   * GET /api/applications/me
   */
  getMyApplications = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const applications = await applicationService.getMyApplications(userId);

      sendSuccess(res, applications, 'Applications retrieved successfully');
    } catch (error: any) {
      logger.error('Get my applications controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Applications not found');
      } else {
        sendError(res, error.message || 'Failed to get applications', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Get job applications (company owner only)
   * GET /api/applications/job/:jobId
   */
  getJobApplications = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const jobId = req.params.jobId;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      if (!jobId) {
        sendError(res, 'Job ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const applications = await applicationService.getJobApplications(jobId, userId);

      sendSuccess(res, applications, 'Job applications retrieved successfully');
    } catch (error: any) {
      logger.error('Get job applications controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Job or applications not found');
      } else if (error.statusCode === HttpStatus.FORBIDDEN) {
        sendError(res, error.message || 'Permission denied', HttpStatus.FORBIDDEN);
      } else {
        sendError(res, error.message || 'Failed to get job applications', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Update application status
   * PUT /api/applications/:id/status
   */
  updateStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const applicationId = req.params.id;
      const { status, rejectionReason, internalNotes, internalRating } = req.body;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      if (!applicationId) {
        sendError(res, 'Application ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      if (!status) {
        sendError(res, 'Status is required', HttpStatus.BAD_REQUEST);
        return;
      }

      // Validate status
      const validStatuses: ApplicationStatus[] = [
        'viewed',
        'shortlisted',
        'rejected',
        'accepted',
        'interview_scheduled',
        'offer_sent',
        'offer_accepted',
        'offer_declined',
      ];

      if (!validStatuses.includes(status)) {
        sendError(res, `Invalid status. Must be one of: ${validStatuses.join(', ')}`, HttpStatus.BAD_REQUEST);
        return;
      }

      const application = await applicationService.updateApplicationStatus(
        applicationId,
        status,
        userId,
        {
          rejectionReason,
          internalNotes,
          internalRating,
        }
      );

      sendSuccess(res, application, 'Application status updated successfully');
    } catch (error: any) {
      logger.error('Update application status controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Application not found');
      } else if (error.statusCode === HttpStatus.FORBIDDEN) {
        sendError(res, error.message || 'Permission denied', HttpStatus.FORBIDDEN);
      } else if (error.statusCode === HttpStatus.BAD_REQUEST) {
        sendError(res, error.message, HttpStatus.BAD_REQUEST);
      } else {
        sendError(res, error.message || 'Failed to update application status', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };
}

export const applicationController = new ApplicationController();


