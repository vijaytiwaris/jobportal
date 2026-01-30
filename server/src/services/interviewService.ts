// Interview Service

import { interviewRepository } from '@/repositories/interviewRepository';
import { applicationRepository } from '@/repositories/applicationRepository';
import { companyRepository } from '@/repositories/companyRepository';
import { query } from '@/config/database';
import { 
  Interview, 
  CreateInterviewData, 
  UpdateInterviewData 
} from '@/types/providers';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class InterviewService {
  /**
   * Generate a placeholder meeting link (can be replaced with Google Meet/Zoom API)
   */
  private generateMeetingLink(interviewType: string): string {
    // Placeholder - in production, integrate with Google Meet or Zoom API
    if (interviewType === 'video') {
      return `https://meet.google.com/${this.generateRandomId()}`;
    } else if (interviewType === 'phone') {
      return ''; // No link for phone interviews
    }
    return '';
  }

  /**
   * Generate random ID for meeting link
   */
  private generateRandomId(): string {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  }

  /**
   * Schedule an interview
   */
  async scheduleInterview(applicationId: string, data: CreateInterviewData, userId: string): Promise<Interview> {
    try {
      // Verify application exists and user owns the company
      const application = await applicationRepository.getById(applicationId);
      if (!application) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Application not found',
        };
      }

      // Get job details
      const jobResult = await query(
        `SELECT j.*, c.user_id as company_user_id 
         FROM providers.jobs j
         INNER JOIN providers.companies c ON j.company_id = c.id
         WHERE j.id = $1`,
        [application.jobId]
      );

      if (jobResult.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Job not found',
        };
      }

      const job = jobResult.rows[0];
      
      // Verify user owns the company
      if (job.company_user_id !== userId) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'You do not have permission to schedule interviews for this application',
        };
      }

      // Generate meeting link if not provided and interview type is video
      if (!data.meetingLink && data.interviewType === 'video') {
        data.meetingLink = this.generateMeetingLink(data.interviewType);
      }

      // Create interview
      const interview = await interviewRepository.create({
        ...data,
        applicationId,
      });

      // Update application status to 'interview_scheduled' if not already
      if (application.applicationStatus !== 'interview_scheduled') {
        await applicationRepository.updateStatus(applicationId, 'interview_scheduled', {
          reviewedBy: userId,
        });
      }

      logger.info(`Interview scheduled: ${interview.id} for application ${applicationId}`);

      return interview;
    } catch (error: any) {
      logger.error('Schedule interview error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to schedule interview',
      };
    }
  }

  /**
   * Get interviews for an application
   */
  async getInterviews(applicationId: string, userId: string): Promise<Interview[]> {
    try {
      // Verify application exists and user has access
      const application = await applicationRepository.getById(applicationId);
      if (!application) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Application not found',
        };
      }

      // Get job details to check ownership
      const jobResult = await query(
        `SELECT j.*, c.user_id as company_user_id, sp.user_id as seeker_user_id
         FROM providers.jobs j
         INNER JOIN providers.companies c ON j.company_id = c.id
         INNER JOIN providers.job_applications a ON j.id = a.job_id
         INNER JOIN seekers.seekers_profile sp ON a.seeker_profile_id = sp.id
         WHERE j.id = $1 AND a.id = $2`,
        [application.jobId, applicationId]
      );

      if (jobResult.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Job or application not found',
        };
      }

      const job = jobResult.rows[0];
      
      // Verify user is either company owner or seeker
      if (job.company_user_id !== userId && job.seeker_user_id !== userId) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'You do not have permission to view these interviews',
        };
      }

      return await interviewRepository.getByApplicationId(applicationId);
    } catch (error: any) {
      logger.error('Get interviews error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get interviews',
      };
    }
  }

  /**
   * Update interview
   */
  async updateInterview(interviewId: string, data: UpdateInterviewData, userId: string): Promise<Interview> {
    try {
      // Verify interview exists and user has permission
      const interview = await interviewRepository.getById(interviewId);
      if (!interview) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Interview not found',
        };
      }

      // Get application and verify ownership
      const application = await applicationRepository.getById(interview.applicationId);
      if (!application) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Application not found',
        };
      }

      // Get job details to check ownership
      const jobResult = await query(
        `SELECT j.*, c.user_id as company_user_id 
         FROM providers.jobs j
         INNER JOIN providers.companies c ON j.company_id = c.id
         WHERE j.id = $1`,
        [application.jobId]
      );

      if (jobResult.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Job not found',
        };
      }

      const job = jobResult.rows[0];
      
      // Verify user owns the company
      if (job.company_user_id !== userId) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'You do not have permission to update this interview',
        };
      }

      // Generate meeting link if not provided and interview type is video
      if (!data.meetingLink && data.interviewType === 'video' && !interview.meetingLink) {
        data.meetingLink = this.generateMeetingLink(data.interviewType);
      }

      return await interviewRepository.update(interviewId, data);
    } catch (error: any) {
      logger.error('Update interview error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update interview',
      };
    }
  }

  /**
   * Cancel interview
   */
  async cancelInterview(interviewId: string, userId: string): Promise<void> {
    try {
      // Verify interview exists and user has permission
      const interview = await interviewRepository.getById(interviewId);
      if (!interview) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Interview not found',
        };
      }

      // Get application and verify ownership
      const application = await applicationRepository.getById(interview.applicationId);
      if (!application) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Application not found',
        };
      }

      // Get job details to check ownership
      const jobResult = await query(
        `SELECT j.*, c.user_id as company_user_id 
         FROM providers.jobs j
         INNER JOIN providers.companies c ON j.company_id = c.id
         WHERE j.id = $1`,
        [application.jobId]
      );

      if (jobResult.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Job not found',
        };
      }

      const job = jobResult.rows[0];
      
      // Verify user owns the company
      if (job.company_user_id !== userId) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'You do not have permission to cancel this interview',
        };
      }

      await interviewRepository.cancel(interviewId);
    } catch (error: any) {
      logger.error('Cancel interview error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to cancel interview',
      };
    }
  }
}

export const interviewService = new InterviewService();

