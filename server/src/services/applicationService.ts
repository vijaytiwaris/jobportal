/**
 * Application Service - Business Logic Layer
 * 
 * Architecture: Service → Repository → Database
 * 
 * This layer:
 * - Contains business logic
 * - Validates data
 * - Orchestrates repository calls
 * - Handles errors and logging
 */

import { applicationRepository } from '@/repositories/applicationRepository';
import { seekerProfileRepository } from '@/repositories/seekerProfileRepository';
import { jobRepository } from '@/repositories/jobRepository';
import { companyRepository } from '@/repositories/companyRepository';
import { jobAlertService } from '@/services/jobAlertService';
import { SeekerJobApplication, CreateApplicationData, ApplicationStatus, CreateJobAlertData } from '@/types/seekers';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class ApplicationService {
  /**
   * Apply to job
   */
  async applyToJob(userId: string, jobId: string, data: CreateApplicationData): Promise<SeekerJobApplication> {
    try {
      // Validate seeker profile exists
      const seekerProfile = await seekerProfileRepository.getByUserId(userId);
      if (!seekerProfile) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Seeker profile not found. Please complete your profile first.',
        };
      }

      // Validate job exists and is active
      const job = await jobRepository.getById(jobId);
      if (!job) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Job not found',
        };
      }

      // Check if job is active and approved
      if (job.jobStatus !== 'active') {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'This job is not currently accepting applications',
        };
      }

      if (job.adminStatus !== 'approved') {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'This job is pending approval and not accepting applications yet',
        };
      }

      // Check if application deadline has passed
      if (job.applicationDeadline && new Date(job.applicationDeadline) < new Date()) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Application deadline has passed',
        };
      }

      // Check for duplicate application (prevent duplicate)
      const existing = await applicationRepository.getBySeekerAndJob(seekerProfile.id, jobId);
      if (existing) {
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'You have already applied to this job',
        };
      }

      // Use seeker's resume URL if not provided
      const resumeUrl = data.resumeUrl || seekerProfile.resumeUrl;

      const applicationData: CreateApplicationData = {
        ...data,
        jobId,
        resumeUrl,
      };

      return await applicationRepository.create(applicationData, seekerProfile.id);
    } catch (error: any) {
      logger.error('Apply to job error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to apply to job',
      };
    }
  }

  /**
   * Get my applications (for seeker)
   */
  async getMyApplications(userId: string): Promise<SeekerJobApplication[]> {
    try {
      const seekerProfile = await seekerProfileRepository.getByUserId(userId);
      if (!seekerProfile) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker profile not found',
        };
      }

      return await applicationRepository.getBySeekerId(seekerProfile.id);
    } catch (error: any) {
      logger.error('Get my applications error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get applications',
      };
    }
  }

  /**
   * Get job applications (for company owner)
   */
  async getJobApplications(jobId: string, userId: string): Promise<SeekerJobApplication[]> {
    try {
      // Verify job exists
      const job = await jobRepository.getById(jobId);
      if (!job) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Job not found',
        };
      }

      // Verify user owns the company
      const company = await companyRepository.getByUserId(userId);
      if (!company) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Company profile not found',
        };
      }

      if (company.id !== job.companyId) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'You do not have permission to view applications for this job',
        };
      }

      return await applicationRepository.getByJobId(jobId);
    } catch (error: any) {
      logger.error('Get job applications error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get job applications',
      };
    }
  }

  /**
   * Update application status (for company owner)
   */
  async updateApplicationStatus(
    applicationId: string,
    status: ApplicationStatus,
    userId: string,
    metadata?: {
      rejectionReason?: string;
      internalNotes?: string;
      internalRating?: number;
    }
  ): Promise<SeekerJobApplication> {
    try {
      // Get application
      const application = await applicationRepository.getById(applicationId);
      if (!application) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Application not found',
        };
      }

      // Verify user owns the company that posted the job
      const job = await jobRepository.getById(application.jobId);
      if (!job) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Job not found',
        };
      }

      const company = await companyRepository.getByUserId(userId);
      if (!company) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Company profile not found',
        };
      }

      if (company.id !== job.companyId) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'You do not have permission to update this application',
        };
      }

      // Validate status transition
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
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: `Invalid status transition to ${status}`,
        };
      }

      // Update application status
      const updatedApplication = await applicationRepository.updateStatus(applicationId, status, {
        ...metadata,
        reviewedBy: userId,
      });

      // If status is 'shortlisted', automatically create a job alert for the seeker
      if (status === 'shortlisted') {
        try {
          // Get seeker profile by profile ID to get userId
          const { query } = await import('@/config/database');
          const profileResult = await query(
            `SELECT user_id FROM seekers.seekers_profile WHERE id = $1`,
            [application.seekerProfileId]
          );

          if (profileResult.rows.length > 0) {
            const userId = profileResult.rows[0].user_id;
            
            // Check if alert already exists for this job
            const existingAlerts = await jobAlertService.getAlerts(userId);
            const alertExists = existingAlerts.some(
              alert => alert.keywords?.includes(job.jobTitle) || 
                       alert.alertName?.includes(job.jobTitle)
            );

            if (!alertExists) {
              // Create job alert based on job details
              const alertData: CreateJobAlertData = {
                alertName: `Shortlisted: ${job.jobTitle}`,
                keywords: job.jobTitle,
                location: job.location,
                jobType: job.jobType,
                isRemote: job.isRemote,
                remoteType: job.remoteType,
                industry: job.industry,
                experienceMinYears: job.experienceMinYears,
                experienceMaxYears: job.experienceMaxYears,
                salaryMin: job.salaryMin,
                salaryMax: job.salaryMax,
                salaryCurrency: job.salaryCurrency,
                requiredSkills: job.requiredSkills,
                frequency: 'daily',
              };

              await jobAlertService.createAlert(userId, alertData);
              logger.info(`Auto-created job alert for seeker ${userId} after shortlisting application ${applicationId}`);
            }
          }
        } catch (error: any) {
          // Log error but don't fail the status update
          logger.error(`Failed to create job alert after shortlisting application ${applicationId}:`, error);
        }
      }

      return updatedApplication;
    } catch (error: any) {
      logger.error('Update application status error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update application status',
      };
    }
  }
}

export const applicationService = new ApplicationService();

