/**
 * Job Service - Business Logic Layer
 * 
 * Architecture: Service → Repository → Database
 * 
 * This layer:
 * - Contains business logic
 * - Validates data
 * - Orchestrates repository calls
 * - Handles errors and logging
 */

import { jobRepository } from '@/repositories/jobRepository';
import { companyRepository } from '@/repositories/companyRepository';
import { Job, CreateJobData, UpdateJobData, JobFilters, JobSearchFilters, AdminJobFilters } from '@/types/providers';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class JobService {
  /**
   * Create job
   */
  async createJob(userId: string, companyId: string, data: CreateJobData): Promise<Job> {
    try {
      // Verify user owns the company
      const company = await companyRepository.getByUserId(userId);
      if (!company) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Company profile not found',
        };
      }

      if (company.id !== companyId) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'You do not have permission to post jobs for this company',
        };
      }

      // Validate required fields
      if (!data.jobTitle || data.jobTitle.trim().length === 0) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Job title is required',
        };
      }

      if (!data.jobDescription || data.jobDescription.trim().length === 0) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Job description is required',
        };
      }

      if (!data.jobType) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Job type is required',
        };
      }

      // Generate slug if not provided
      const jobSlug = data.jobSlug || this.generateSlug(data.jobTitle);

      // Set admin_status to pending for new jobs
      const jobData: CreateJobData = {
        ...data,
        companyId,
        jobSlug,
        jobStatus: data.jobStatus || 'draft',
      };

      const job = await jobRepository.create(jobData, userId);

      // Update company's total_jobs_posted count
      await this.updateCompanyJobCount(companyId);

      return job;
    } catch (error: any) {
      logger.error('Create job error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create job',
      };
    }
  }

  /**
   * Update job
   */
  async updateJob(userId: string, jobId: string, data: UpdateJobData): Promise<Job> {
    try {
      // Get job and verify ownership
      const job = await jobRepository.getById(jobId);
      if (!job) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Job not found',
        };
      }

      // Verify user owns the company
      const company = await companyRepository.getByUserId(userId);
      if (!company || company.id !== job.companyId) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'You do not have permission to update this job',
        };
      }

      // Generate slug if job title is being updated
      let updateData = { ...data };
      if (data.jobTitle && !data.jobSlug) {
        updateData.jobSlug = this.generateSlug(data.jobTitle);
      }

      return await jobRepository.update(jobId, updateData);
    } catch (error: any) {
      logger.error('Update job error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update job',
      };
    }
  }

  /**
   * Get job by ID
   */
  async getJob(jobId: string, incrementViews: boolean = false): Promise<Job> {
    try {
      const job = await jobRepository.getById(jobId);
      if (!job) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Job not found',
        };
      }
      
      // Increment views if requested (for public job viewing)
      if (incrementViews) {
        await jobRepository.incrementViews(jobId);
        // Update the job object with incremented view count
        job.totalViews = (job.totalViews || 0) + 1;
      }
      
      return job;
    } catch (error: any) {
      logger.error('Get job error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get job',
      };
    }
  }

  /**
   * Get company jobs
   */
  async getCompanyJobs(companyId: string, filters?: JobFilters): Promise<Job[]> {
    try {
      return await jobRepository.getByCompanyId(companyId, filters);
    } catch (error: any) {
      logger.error('Get company jobs error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get company jobs',
      };
    }
  }

  /**
   * Search jobs (public)
   */
  async searchJobs(filters: JobSearchFilters): Promise<{ jobs: Job[]; total: number; page: number; limit: number; totalPages: number }> {
    try {
      return await jobRepository.searchJobs(filters);
    } catch (error: any) {
      logger.error('Search jobs error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to search jobs',
      };
    }
  }

  /**
   * Delete job
   */
  async deleteJob(userId: string, jobId: string): Promise<void> {
    try {
      // Get job and verify ownership
      const job = await jobRepository.getById(jobId);
      if (!job) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Job not found',
        };
      }

      // Verify user owns the company
      const company = await companyRepository.getByUserId(userId);
      if (!company || company.id !== job.companyId) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'You do not have permission to delete this job',
        };
      }

      await jobRepository.delete(jobId);

      // Update company's total_jobs_posted count
      await this.updateCompanyJobCount(job.companyId);
    } catch (error: any) {
      logger.error('Delete job error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete job',
      };
    }
  }

  /**
   * Generate URL-friendly slug from job title
   */
  private generateSlug(jobTitle: string): string {
    return jobTitle
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
      .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
      .substring(0, 300); // Limit length
  }

  /**
   * Update company's total_jobs_posted count
   */
  private async updateCompanyJobCount(companyId: string): Promise<void> {
    try {
      const { query } = await import('@/config/database');
      const result = await query(
        `SELECT COUNT(*) as count FROM providers.jobs WHERE company_id = $1`,
        [companyId]
      );
      const count = parseInt(result.rows[0].count, 10);

      await query(
        `UPDATE providers.companies SET total_jobs_posted = $1 WHERE id = $2`,
        [count, companyId]
      );
    } catch (error: any) {
      logger.error('Update company job count error:', error);
      // Don't throw - this is a background update
    }
  }

  /**
   * Admin: Get pending jobs
   */
  async getPendingJobs(filters?: AdminJobFilters): Promise<{ jobs: Job[]; total: number; page: number; limit: number; totalPages: number }> {
    try {
      return await jobRepository.getJobsForAdmin({
        page: filters?.page || 1,
        limit: filters?.limit || 20,
        search: filters?.search,
        adminStatus: filters?.adminStatus || 'pending',
        jobStatus: filters?.jobStatus,
        companyId: filters?.companyId,
        industry: filters?.industry,
      });
    } catch (error: any) {
      logger.error('Get pending jobs error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get pending jobs',
      };
    }
  }

  /**
   * Admin: Approve job
   */
  async approveJob(jobId: string, adminId: string): Promise<Job> {
    try {
      const job = await jobRepository.getById(jobId);
      if (!job) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Job not found',
        };
      }

      const updatedJob = await jobRepository.update(jobId, {
        adminStatus: 'approved',
      });

      logger.info(`Job ${jobId} approved by admin ${adminId}`);
      return updatedJob;
    } catch (error: any) {
      logger.error('Approve job error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to approve job',
      };
    }
  }

  /**
   * Admin: Reject job
   */
  async rejectJob(jobId: string, adminId: string, reason: string): Promise<Job> {
    try {
      const job = await jobRepository.getById(jobId);
      if (!job) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Job not found',
        };
      }

      if (!reason || reason.trim().length === 0) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Rejection reason is required',
        };
      }

      const updatedJob = await jobRepository.update(jobId, {
        adminStatus: 'rejected',
        rejectionReason: reason,
      });

      logger.info(`Job ${jobId} rejected by admin ${adminId}. Reason: ${reason}`);
      return updatedJob;
    } catch (error: any) {
      logger.error('Reject job error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to reject job',
      };
    }
  }

  /**
   * Admin: Get job counts by admin status
   */
  async getJobCountsByAdminStatus(): Promise<{ all: number; pending: number; approved: number; rejected: number }> {
    try {
      return await jobRepository.getJobCountsByAdminStatus();
    } catch (error: any) {
      logger.error('Get job counts by admin status error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get job counts',
      };
    }
  }
}

export const jobService = new JobService();

