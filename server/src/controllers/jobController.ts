/**
 * Job Controller
 * 
 * API endpoints:
 * - POST /api/jobs - Create job (requires company)
 * - GET /api/jobs/search - Search jobs (public)
 * - GET /api/jobs/:id - Get job details (public)
 * - GET /api/jobs/company/:companyId - Get company jobs
 * - PUT /api/jobs/:id - Update job
 * - DELETE /api/jobs/:id - Delete job
 */

import { Request, Response } from 'express';
import { jobService } from '@/services/jobService';
import { sendSuccess, sendError, sendNotFound } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class JobController {
  /**
   * Create job
   * POST /api/jobs
   */
  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { companyId, ...jobData } = req.body;

      if (!companyId) {
        sendError(res, 'Company ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const job = await jobService.createJob(userId, companyId, jobData);

      sendSuccess(res, job, 'Job created successfully', HttpStatus.CREATED);
    } catch (error: any) {
      logger.error('Create job controller error:', error);
      if (error.statusCode === HttpStatus.FORBIDDEN || error.statusCode === HttpStatus.NOT_FOUND) {
        sendError(res, error.message, error.statusCode);
      } else {
        sendError(res, error.message || 'Failed to create job', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Search jobs (public)
   * GET /api/jobs/search
   */
  search = async (req: Request, res: Response): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const search = req.query.search as string;
      const jobType = req.query.jobType as string;
      const location = req.query.location as string;
      const isRemote = req.query.isRemote === 'true' ? true : req.query.isRemote === 'false' ? false : undefined;
      const remoteType = req.query.remoteType as string;
      const industry = req.query.industry as string;
      const experienceMinYears = req.query.experienceMinYears ? parseInt(req.query.experienceMinYears as string) : undefined;
      const experienceMaxYears = req.query.experienceMaxYears ? parseInt(req.query.experienceMaxYears as string) : undefined;
      const salaryMin = req.query.salaryMin ? parseFloat(req.query.salaryMin as string) : undefined;
      const salaryMax = req.query.salaryMax ? parseFloat(req.query.salaryMax as string) : undefined;
      const salaryCurrency = req.query.salaryCurrency as string;
      const requiredSkills = req.query.requiredSkills 
        ? (Array.isArray(req.query.requiredSkills) 
            ? req.query.requiredSkills as string[] 
            : [req.query.requiredSkills as string])
        : undefined;

      const result = await jobService.searchJobs({
        page,
        limit,
        search,
        jobType: jobType as any,
        location,
        isRemote,
        remoteType: remoteType as any,
        industry,
        experienceMinYears,
        experienceMaxYears,
        salaryMin,
        salaryMax,
        salaryCurrency,
        requiredSkills,
      });

      sendSuccess(res, result, 'Jobs retrieved successfully');
    } catch (error: any) {
      logger.error('Search jobs controller error:', error);
      sendError(res, error.message || 'Failed to search jobs', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Get job by ID (public)
   * GET /api/jobs/:id
   */
  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const jobId = req.params.id;
      // Increment views for public job viewing (this is a public route)
      const job = await jobService.getJob(jobId, true);

      sendSuccess(res, job, 'Job retrieved successfully');
    } catch (error: any) {
      logger.error('Get job by ID controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Job not found');
      } else {
        sendError(res, error.message || 'Failed to get job', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Get company jobs
   * GET /api/jobs/company/:companyId
   */
  getByCompanyId = async (req: Request, res: Response): Promise<void> => {
    try {
      const companyId = req.params.companyId;
      const jobStatus = req.query.jobStatus as string;
      const jobType = req.query.jobType as string;
      const adminStatus = req.query.adminStatus as string;

      const jobs = await jobService.getCompanyJobs(companyId, {
        jobStatus: jobStatus as any,
        jobType: jobType as any,
        adminStatus: adminStatus as any,
      });

      sendSuccess(res, { jobs }, 'Company jobs retrieved successfully');
    } catch (error: any) {
      logger.error('Get company jobs controller error:', error);
      sendError(res, error.message || 'Failed to get company jobs', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Update job
   * PUT /api/jobs/:id
   */
  update = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const jobId = req.params.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const job = await jobService.updateJob(userId, jobId, req.body);

      sendSuccess(res, job, 'Job updated successfully');
    } catch (error: any) {
      logger.error('Update job controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Job not found');
      } else if (error.statusCode === HttpStatus.FORBIDDEN) {
        sendError(res, error.message || 'Permission denied', HttpStatus.FORBIDDEN);
      } else {
        sendError(res, error.message || 'Failed to update job', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Delete job
   * DELETE /api/jobs/:id
   */
  delete = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const jobId = req.params.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      await jobService.deleteJob(userId, jobId);

      sendSuccess(res, null, 'Job deleted successfully');
    } catch (error: any) {
      logger.error('Delete job controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Job not found');
      } else if (error.statusCode === HttpStatus.FORBIDDEN) {
        sendError(res, error.message || 'Permission denied', HttpStatus.FORBIDDEN);
      } else {
        sendError(res, error.message || 'Failed to delete job', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Admin: Get pending jobs
   * GET /api/admin/jobs/pending
   */
  getPendingJobs = async (req: Request, res: Response): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const search = req.query.search as string;
      const adminStatus = req.query.adminStatus as string;
      const jobStatus = req.query.jobStatus as string;
      const companyId = req.query.companyId as string;
      const industry = req.query.industry as string;

      const result = await jobService.getPendingJobs({
        page,
        limit,
        search,
        adminStatus: adminStatus as any,
        jobStatus: jobStatus as any,
        companyId,
        industry,
      });

      sendSuccess(res, result, 'Pending jobs retrieved successfully');
    } catch (error: any) {
      logger.error('Get pending jobs controller error:', error);
      sendError(res, error.message || 'Failed to get pending jobs', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Admin: Approve job
   * PUT /api/admin/jobs/:id/approve
   */
  approveJob = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const jobId = req.params.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const job = await jobService.approveJob(jobId, userId);

      sendSuccess(res, job, 'Job approved successfully');
    } catch (error: any) {
      logger.error('Approve job controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Job not found');
      } else {
        sendError(res, error.message || 'Failed to approve job', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Admin: Reject job
   * PUT /api/admin/jobs/:id/reject
   */
  rejectJob = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const jobId = req.params.id;
      const { reason } = req.body;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      if (!reason || reason.trim().length === 0) {
        sendError(res, 'Rejection reason is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const job = await jobService.rejectJob(jobId, userId, reason);

      sendSuccess(res, job, 'Job rejected successfully');
    } catch (error: any) {
      logger.error('Reject job controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Job not found');
      } else if (error.statusCode === HttpStatus.BAD_REQUEST) {
        sendError(res, error.message || 'Invalid request', HttpStatus.BAD_REQUEST);
      } else {
        sendError(res, error.message || 'Failed to reject job', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Admin: Get job counts by admin status
   * GET /api/admin/jobs/counts
   */
  getJobCounts = async (req: Request, res: Response): Promise<void> => {
    try {
      const counts = await jobService.getJobCountsByAdminStatus();
      sendSuccess(res, counts, 'Job counts retrieved successfully');
    } catch (error: any) {
      logger.error('Get job counts controller error:', error);
      sendError(res, error.message || 'Failed to get job counts', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const jobController = new JobController();

