// Job Alert Service

import { jobAlertRepository } from '@/repositories/jobAlertRepository';
import { seekerProfileRepository } from '@/repositories/seekerProfileRepository';
import { jobRepository } from '@/repositories/jobRepository';
import { emailService } from '@/services/emailService';
import { query } from '@/config/database';
import { 
  JobAlert, 
  CreateJobAlertData, 
  UpdateJobAlertData 
} from '@/types/seekers';
import { Job } from '@/types/providers';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class JobAlertService {
  /**
   * Create a new job alert
   */
  async createAlert(userId: string, data: CreateJobAlertData): Promise<JobAlert> {
    try {
      // Get seeker profile
      const profile = await seekerProfileRepository.getByUserId(userId);
      if (!profile) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker profile not found',
        };
      }

      return await jobAlertRepository.create(data, profile.id);
    } catch (error: any) {
      logger.error('Create job alert error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create job alert',
      };
    }
  }

  /**
   * Get all alerts for a user
   */
  async getAlerts(userId: string): Promise<JobAlert[]> {
    try {
      // Get seeker profile
      const profile = await seekerProfileRepository.getByUserId(userId);
      if (!profile) {
        logger.warn(`Seeker profile not found for userId: ${userId}`);
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker profile not found',
        };
      }

      const alerts = await jobAlertRepository.getBySeekerId(profile.id);
      logger.info(`Found ${alerts.length} job alerts for userId: ${userId}`);
      
      // Calculate totalMatches for each alert
      const alertsWithMatches = await Promise.all(
        alerts.map(async (alert) => {
          try {
            const matchingJobs = await this.findMatchingJobs(alert);
            return {
              ...alert,
              totalMatches: matchingJobs.length,
            };
          } catch (error: any) {
            logger.error(`Error calculating matches for alert ${alert.id}:`, error);
            return {
              ...alert,
              totalMatches: 0,
            };
          }
        })
      );

      return alertsWithMatches;
    } catch (error: any) {
      logger.error('Get job alerts error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get job alerts',
      };
    }
  }

  /**
   * Update job alert
   */
  async updateAlert(userId: string, alertId: string, data: UpdateJobAlertData): Promise<JobAlert> {
    try {
      // Verify alert belongs to user
      const alert = await jobAlertRepository.getById(alertId);
      if (!alert) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Job alert not found',
        };
      }

      // Get seeker profile
      const profile = await seekerProfileRepository.getByUserId(userId);
      if (!profile || alert.seekerProfileId !== profile.id) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'You do not have permission to update this alert',
        };
      }

      return await jobAlertRepository.update(alertId, data);
    } catch (error: any) {
      logger.error('Update job alert error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update job alert',
      };
    }
  }

  /**
   * Delete job alert
   */
  async deleteAlert(userId: string, alertId: string): Promise<void> {
    try {
      // Verify alert belongs to user
      const alert = await jobAlertRepository.getById(alertId);
      if (!alert) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Job alert not found',
        };
      }

      // Get seeker profile
      const profile = await seekerProfileRepository.getByUserId(userId);
      if (!profile || alert.seekerProfileId !== profile.id) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'You do not have permission to delete this alert',
        };
      }

      await jobAlertRepository.delete(alertId);
    } catch (error: any) {
      logger.error('Delete job alert error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete job alert',
      };
    }
  }

  /**
   * Process alerts - Match jobs to alerts and send notifications
   * This is called by background job
   */
  async processAlerts(): Promise<void> {
    try {
      logger.info('Starting job alert processing...');
      
      const activeAlerts = await jobAlertRepository.getActiveAlerts();
      logger.info(`Found ${activeAlerts.length} active job alerts`);

      for (const alert of activeAlerts) {
        try {
          // Check if alert should be processed based on frequency
          const shouldProcess = this.shouldProcessAlert(alert);
          if (!shouldProcess) {
            continue;
          }

          // Find matching jobs
          const matchingJobs = await this.findMatchingJobs(alert);
          
          if (matchingJobs.length > 0) {
            logger.info(`Alert ${alert.id} matched ${matchingJobs.length} jobs`);
            
            // Get seeker profile by ID (alert.seekerProfileId is the profile ID)
            const profileResult = await query(
              `SELECT user_id FROM seekers.seekers_profile WHERE id = $1`,
              [alert.seekerProfileId]
            );
            
            if (profileResult.rows.length === 0) {
              logger.warn(`Seeker profile not found for alert ${alert.id}`);
              continue;
            }

            const userId = profileResult.rows[0].user_id;

            // Get user email
            const userResult = await query(
              `SELECT email FROM users.users_credentials WHERE id = $1`,
              [userId]
            );
            
            if (userResult.rows.length === 0) {
              logger.warn(`User not found for alert ${alert.id}`);
              continue;
            }

            const userEmail = userResult.rows[0].email;

            // Send email notification
            await this.sendJobAlertEmail(userEmail, alert, matchingJobs);

            // Update last sent timestamp
            await jobAlertRepository.updateLastSent(alert.id);
          }
        } catch (error: any) {
          logger.error(`Error processing alert ${alert.id}:`, error);
          // Continue with next alert
        }
      }

      logger.info('Job alert processing completed');
    } catch (error: any) {
      logger.error('Process alerts error:', error);
      throw error;
    }
  }

  /**
   * Check if alert should be processed based on frequency and last sent time
   */
  private shouldProcessAlert(alert: JobAlert): boolean {
    if (!alert.isActive) return false;

    // Instant alerts are processed immediately (handled separately)
    if (alert.frequency === 'instant') {
      return true;
    }

    // Check last sent time
    if (!alert.lastSentAt) {
      return true; // Never sent, process it
    }

    const now = new Date();
    const lastSent = new Date(alert.lastSentAt);
    const hoursSinceLastSent = (now.getTime() - lastSent.getTime()) / (1000 * 60 * 60);

    if (alert.frequency === 'daily') {
      return hoursSinceLastSent >= 24;
    } else if (alert.frequency === 'weekly') {
      return hoursSinceLastSent >= 168; // 7 days
    }

    return false;
  }

  /**
   * Find jobs matching alert criteria
   */
  private async findMatchingJobs(alert: JobAlert): Promise<Job[]> {
    try {
      // Build search filters from alert
      const searchFilters: any = {
        page: 1,
        limit: 50, // Limit to 50 jobs per alert
      };

      if (alert.keywords) {
        searchFilters.search = alert.keywords;
      }
      if (alert.location) {
        searchFilters.location = alert.location;
      }
      if (alert.jobType) {
        searchFilters.jobType = alert.jobType;
      }
      if (alert.isRemote !== undefined) {
        searchFilters.isRemote = alert.isRemote;
      }
      if (alert.remoteType) {
        searchFilters.remoteType = alert.remoteType;
      }
      if (alert.industry) {
        searchFilters.industry = alert.industry;
      }
      if (alert.experienceMinYears !== undefined) {
        searchFilters.experienceMinYears = alert.experienceMinYears;
      }
      if (alert.experienceMaxYears !== undefined) {
        searchFilters.experienceMaxYears = alert.experienceMaxYears;
      }
      if (alert.salaryMin !== undefined) {
        searchFilters.salaryMin = alert.salaryMin;
      }
      if (alert.salaryMax !== undefined) {
        searchFilters.salaryMax = alert.salaryMax;
      }
      if (alert.salaryCurrency) {
        searchFilters.salaryCurrency = alert.salaryCurrency;
      }
      if (alert.requiredSkills && alert.requiredSkills.length > 0) {
        searchFilters.requiredSkills = alert.requiredSkills;
      }

      // Search for jobs
      const result = await jobRepository.searchJobs(searchFilters);
      
      // Filter out jobs that were posted before last sent time (to avoid duplicates)
      if (alert.lastSentAt) {
        const lastSent = new Date(alert.lastSentAt);
        return result.jobs.filter(job => {
          const jobPostedAt = job.postedAt ? new Date(job.postedAt) : job.createdAt ? new Date(job.createdAt) : null;
          if (!jobPostedAt) return true;
          return jobPostedAt > lastSent;
        });
      }

      return result.jobs;
    } catch (error: any) {
      logger.error('Find matching jobs error:', error);
      return [];
    }
  }

  /**
   * Send job alert email notification
   */
  private async sendJobAlertEmail(userEmail: string, alert: JobAlert, jobs: Job[]): Promise<void> {
    try {
      const jobListHtml = jobs.slice(0, 10).map((job, index) => `
        <div style="margin-bottom: 1rem; padding: 1rem; border: 1px solid #e5e7eb; border-radius: 8px;">
          <h3 style="margin: 0 0 0.5rem 0; color: #1f2937;">
            ${index + 1}. ${job.jobTitle}
          </h3>
          <p style="margin: 0.25rem 0; color: #6b7280; font-size: 0.875rem;">
            ${job.location || 'Location not specified'} • ${job.jobType.replace('_', ' ')}
          </p>
          ${job.shortDescription ? `<p style="margin: 0.5rem 0; color: #4b5563;">${job.shortDescription.substring(0, 150)}...</p>` : ''}
        </div>
      `).join('');

      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #1f2937;">New Jobs Matching "${alert.alertName}"</h1>
          <p>We found ${jobs.length} new job${jobs.length !== 1 ? 's' : ''} matching your alert criteria!</p>
          ${jobListHtml}
          ${jobs.length > 10 ? `<p style="margin-top: 1rem; color: #6b7280;">And ${jobs.length - 10} more jobs. <a href="${process.env.FRONTEND_URL || 'http://localhost:3001'}/jobs/search">View all jobs</a></p>` : ''}
          <p style="margin-top: 2rem; color: #6b7280; font-size: 0.875rem;">
            You can manage your job alerts in your dashboard.
          </p>
        </div>
      `;

      await emailService.sendNotificationEmail(
        userEmail,
        `New Jobs Matching "${alert.alertName}"`,
        emailHtml,
        { alertName: alert.alertName, jobCount: jobs.length }
      );

      logger.info(`Job alert email sent to ${userEmail} for alert ${alert.id}`);
    } catch (error: any) {
      logger.error('Send job alert email error:', error);
      throw error;
    }
  }
}

export const jobAlertService = new JobAlertService();

