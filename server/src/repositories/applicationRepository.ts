/**
 * Application Repository - Data Access Layer
 * 
 * Architecture: PostgreSQL + Raw Queries + Model Layer
 * 
 * This layer:
 * - Executes raw SQL queries directly (full control, performance)
 * - Uses Model layer for transformations (snake_case ↔ camelCase)
 * - Handles database-specific errors and logging
 * 
 * Flow: Service → Repository (Raw SQL) → Model (Transform) → Service
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { SeekerJobApplication, CreateApplicationData, ApplicationStatus } from '@/types/seekers';

/**
 * Database Row Type - matches PostgreSQL table structure (snake_case)
 */
export interface ApplicationRow {
  id: string;
  job_id: string;
  seeker_profile_id: string;
  application_status: string;
  screening_answers: Record<string, any> | null;
  resume_url: string | null;
  cover_letter: string | null;
  internal_rating: number | null;
  internal_notes: string | null;
  reviewed_by: string | null;
  reviewed_at: Date | null;
  applied_at: Date;
  viewed_at: Date | null;
  shortlisted_at: Date | null;
  rejected_at: Date | null;
  rejection_reason: string | null;
  created_at: Date;
  updated_at: Date;
}

/**
 * Map database row (snake_case) to SeekerJobApplication type (camelCase)
 */
const mapRowToApplication = (row: ApplicationRow): SeekerJobApplication => {
  return {
    id: row.id,
    jobId: row.job_id,
    seekerProfileId: row.seeker_profile_id,
    applicationStatus: row.application_status as ApplicationStatus,
    screeningAnswers: row.screening_answers || undefined,
    resumeUrl: row.resume_url || undefined,
    coverLetter: row.cover_letter || undefined,
    internalRating: row.internal_rating || undefined,
    internalNotes: row.internal_notes || undefined,
    reviewedBy: row.reviewed_by || undefined,
    reviewedAt: row.reviewed_at ? new Date(row.reviewed_at) : undefined,
    appliedAt: new Date(row.applied_at),
    viewedAt: row.viewed_at ? new Date(row.viewed_at) : undefined,
    shortlistedAt: row.shortlisted_at ? new Date(row.shortlisted_at) : undefined,
    rejectedAt: row.rejected_at ? new Date(row.rejected_at) : undefined,
    rejectionReason: row.rejection_reason || undefined,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
};

/**
 * Map multiple database rows to SeekerJobApplication types
 */
const mapRowsToApplications = (rows: ApplicationRow[]): SeekerJobApplication[] => {
  return rows.map(mapRowToApplication);
};

/**
 * Map CreateApplicationData to database row format (for INSERT)
 */
const mapCreateApplicationDataToRow = (data: CreateApplicationData, seekerProfileId: string): Partial<ApplicationRow> => {
  return {
    job_id: data.jobId,
    seeker_profile_id: seekerProfileId,
    cover_letter: data.coverLetter || null,
    resume_url: data.resumeUrl || null,
    screening_answers: data.screeningAnswers || null,
    application_status: 'applied',
  };
};

class ApplicationRepository {
  /**
   * Create a new application
   */
  async create(data: CreateApplicationData, seekerProfileId: string): Promise<SeekerJobApplication> {
    try {
      // Check for duplicate application
      const existing = await this.getBySeekerAndJob(seekerProfileId, data.jobId);
      if (existing) {
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'You have already applied to this job',
        };
      }

      const rowData = mapCreateApplicationDataToRow(data, seekerProfileId);

      const result = await query(
        `INSERT INTO providers.job_applications (
          job_id, seeker_profile_id, application_status, cover_letter, 
          resume_url, screening_answers, applied_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
        RETURNING *`,
        [
          rowData.job_id,
          rowData.seeker_profile_id,
          rowData.application_status,
          rowData.cover_letter,
          rowData.resume_url,
          rowData.screening_answers ? JSON.stringify(rowData.screening_answers) : null,
        ]
      );

      // Update job's total_applications count
      await query(
        `UPDATE providers.jobs 
         SET total_applications = total_applications + 1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [data.jobId]
      );

      return mapRowToApplication(result.rows[0] as ApplicationRow);
    } catch (error: any) {
      logger.error('Application creation error:', error);
      if (error.statusCode) throw error;
      if (error.code === '23505') {
        // Unique violation (duplicate application)
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'You have already applied to this job',
        };
      }
      if (error.code === '23503') {
        // Foreign key violation
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Invalid job ID or seeker profile ID',
        };
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create application',
      };
    }
  }

  /**
   * Get application by ID
   */
  async getById(applicationId: string): Promise<SeekerJobApplication | null> {
    try {
      const result = await query(
        `SELECT * FROM providers.job_applications WHERE id = $1`,
        [applicationId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapRowToApplication(result.rows[0] as ApplicationRow);
    } catch (error: any) {
      logger.error('Get application by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get application',
      };
    }
  }

  /**
   * Get applications by seeker profile ID
   */
  async getBySeekerId(seekerProfileId: string): Promise<SeekerJobApplication[]> {
    try {
      const result = await query(
        `SELECT 
          a.*,
          j.job_title,
          c.company_name
         FROM providers.job_applications a
         INNER JOIN providers.jobs j ON a.job_id = j.id
         INNER JOIN providers.companies c ON j.company_id = c.id
         WHERE a.seeker_profile_id = $1
         ORDER BY a.applied_at DESC`,
        [seekerProfileId]
      );

      const applications = mapRowsToApplications(result.rows as ApplicationRow[]);
      
      // Add job and company info
      return applications.map((app, index) => ({
        ...app,
        jobTitle: (result.rows[index] as any).job_title,
        companyName: (result.rows[index] as any).company_name,
      }));
    } catch (error: any) {
      logger.error('Get applications by seeker error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get applications',
      };
    }
  }

  /**
   * Get applications by job ID
   */
  async getByJobId(jobId: string): Promise<SeekerJobApplication[]> {
    try {
      const result = await query(
        `SELECT 
          a.*,
          sp.user_id as seeker_user_id,
          uc.email as seeker_email,
          ai.first_name || ' ' || ai.last_name as seeker_name
         FROM providers.job_applications a
         INNER JOIN seekers.seekers_profile sp ON a.seeker_profile_id = sp.id
         INNER JOIN users.users_credentials uc ON sp.user_id = uc.id
         INNER JOIN users.users_account_info ai ON uc.id = ai.user_id
         WHERE a.job_id = $1
         ORDER BY a.applied_at DESC`,
        [jobId]
      );

      const applications = mapRowsToApplications(result.rows as ApplicationRow[]);
      
      // Add seeker info
      return applications.map((app, index) => ({
        ...app,
        seekerName: (result.rows[index] as any).seeker_name,
        seekerEmail: (result.rows[index] as any).seeker_email,
      }));
    } catch (error: any) {
      logger.error('Get applications by job error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get applications',
      };
    }
  }

  /**
   * Get application by seeker and job (for duplicate check)
   */
  async getBySeekerAndJob(seekerProfileId: string, jobId: string): Promise<SeekerJobApplication | null> {
    try {
      const result = await query(
        `SELECT * FROM providers.job_applications 
         WHERE seeker_profile_id = $1 AND job_id = $2`,
        [seekerProfileId, jobId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapRowToApplication(result.rows[0] as ApplicationRow);
    } catch (error: any) {
      logger.error('Get application by seeker and job error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to check application',
      };
    }
  }

  /**
   * Update application status
   */
  async updateStatus(
    applicationId: string, 
    status: ApplicationStatus, 
    metadata?: {
      rejectionReason?: string;
      internalNotes?: string;
      internalRating?: number;
      reviewedBy?: string;
    }
  ): Promise<SeekerJobApplication> {
    try {
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      updates.push(`application_status = $${paramIndex++}`);
      values.push(status);

      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      
      // Set status-specific timestamps
      if (status === 'viewed') {
        updates.push(`viewed_at = CURRENT_TIMESTAMP`);
      } else if (status === 'shortlisted') {
        updates.push(`shortlisted_at = CURRENT_TIMESTAMP`);
      } else if (status === 'rejected') {
        updates.push(`rejected_at = CURRENT_TIMESTAMP`);
        if (metadata?.rejectionReason) {
          updates.push(`rejection_reason = $${paramIndex++}`);
          values.push(metadata.rejectionReason);
        }
      }

      // Update internal notes and rating if provided
      if (metadata?.internalNotes !== undefined) {
        updates.push(`internal_notes = $${paramIndex++}`);
        values.push(metadata.internalNotes);
      }

      if (metadata?.internalRating !== undefined) {
        updates.push(`internal_rating = $${paramIndex++}`);
        values.push(metadata.internalRating);
      }

      if (metadata?.reviewedBy) {
        updates.push(`reviewed_by = $${paramIndex++}`);
        values.push(metadata.reviewedBy);
        updates.push(`reviewed_at = CURRENT_TIMESTAMP`);
      }

      values.push(applicationId);

      const result = await query(
        `UPDATE providers.job_applications 
         SET ${updates.join(', ')}
         WHERE id = $${paramIndex}
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Application not found',
        };
      }

      // Update job's total_shortlisted count if shortlisted
      if (status === 'shortlisted') {
        await query(
          `UPDATE providers.jobs 
           SET total_shortlisted = total_shortlisted + 1,
               updated_at = CURRENT_TIMESTAMP
           WHERE id = (SELECT job_id FROM providers.job_applications WHERE id = $1)`,
          [applicationId]
        );
      }

      return mapRowToApplication(result.rows[0] as ApplicationRow);
    } catch (error: any) {
      logger.error('Update application status error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update application status',
      };
    }
  }

  /**
   * Get total applications count
   */
  async getTotalApplicationsCount(): Promise<number> {
    try {
      const result = await query(`SELECT COUNT(*) as count FROM providers.job_applications`);
      return parseInt(result.rows[0].count, 10);
    } catch (error: any) {
      logger.error('Get total applications count error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get applications count',
      };
    }
  }
}

export const applicationRepository = new ApplicationRepository();

