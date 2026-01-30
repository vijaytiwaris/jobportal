/**
 * Interview Repository - Data Access Layer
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
import { Interview, CreateInterviewData, UpdateInterviewData } from '@/types/providers';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { mapRowToInterview, mapRowsToInterviews, mapCreateInterviewDataToRow, mapUpdateInterviewDataToRow, InterviewRow } from '@/models/Interview';

class InterviewRepository {
  /**
   * Create a new interview
   */
  async create(data: CreateInterviewData): Promise<Interview> {
    try {
      const rowData = mapCreateInterviewDataToRow(data);
      
      const result = await query(
        `INSERT INTO providers.job_interviews (
          application_id, interview_type, interview_round, scheduled_at, duration_minutes,
          meeting_link, meeting_password, location, interviewer_ids, interview_status, notes
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11
        ) RETURNING *`,
        [
          rowData.application_id,
          rowData.interview_type,
          rowData.interview_round,
          rowData.scheduled_at,
          rowData.duration_minutes,
          rowData.meeting_link,
          rowData.meeting_password,
          rowData.location,
          rowData.interviewer_ids,
          rowData.interview_status,
          rowData.notes,
        ]
      );

      return mapRowToInterview(result.rows[0] as InterviewRow);
    } catch (error: any) {
      logger.error('Interview create error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create interview',
      };
    }
  }

  /**
   * Get interviews by application ID
   */
  async getByApplicationId(applicationId: string): Promise<Interview[]> {
    try {
      const result = await query(
        `SELECT * FROM providers.job_interviews 
         WHERE application_id = $1 
         ORDER BY scheduled_at ASC, interview_round ASC`,
        [applicationId]
      );

      return mapRowsToInterviews(result.rows as InterviewRow[]);
    } catch (error: any) {
      logger.error('Interview get by application ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get interviews',
      };
    }
  }

  /**
   * Get interview by ID
   */
  async getById(interviewId: string): Promise<Interview | null> {
    try {
      const result = await query(
        `SELECT * FROM providers.job_interviews WHERE id = $1`,
        [interviewId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapRowToInterview(result.rows[0] as InterviewRow);
    } catch (error: any) {
      logger.error('Interview get by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get interview',
      };
    }
  }

  /**
   * Get interview by ID with application and job details
   */
  async getByIdWithDetails(interviewId: string): Promise<Interview | null> {
    try {
      const result = await query(
        `SELECT 
          i.*,
          j.job_title,
          c.company_name,
          u.email as seeker_email,
          ua.first_name || ' ' || ua.last_name as seeker_name
         FROM providers.job_interviews i
         INNER JOIN providers.job_applications a ON i.application_id = a.id
         INNER JOIN providers.jobs j ON a.job_id = j.id
         INNER JOIN providers.companies c ON j.company_id = c.id
         INNER JOIN seekers.seekers_profile sp ON a.seeker_profile_id = sp.id
         INNER JOIN users.users_credentials u ON sp.user_id = u.id
         INNER JOIN users.users_account_info ua ON u.id = ua.user_id
         WHERE i.id = $1`,
        [interviewId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0] as InterviewRow & {
        job_title: string;
        company_name: string;
        seeker_email: string;
        seeker_name: string;
      };

      const interview = mapRowToInterview(row);
      interview.jobTitle = row.job_title;
      interview.companyName = row.company_name;
      interview.seekerEmail = row.seeker_email;
      interview.seekerName = row.seeker_name;

      return interview;
    } catch (error: any) {
      logger.error('Interview get by ID with details error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get interview',
      };
    }
  }

  /**
   * Update interview
   */
  async update(interviewId: string, data: UpdateInterviewData): Promise<Interview> {
    try {
      const rowData = mapUpdateInterviewDataToRow(data);
      
      const setClauses: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (rowData.interview_type !== undefined) {
        setClauses.push(`interview_type = $${paramIndex++}`);
        values.push(rowData.interview_type);
      }
      if (rowData.interview_round !== undefined) {
        setClauses.push(`interview_round = $${paramIndex++}`);
        values.push(rowData.interview_round);
      }
      if (rowData.scheduled_at !== undefined) {
        setClauses.push(`scheduled_at = $${paramIndex++}`);
        values.push(rowData.scheduled_at);
      }
      if (rowData.duration_minutes !== undefined) {
        setClauses.push(`duration_minutes = $${paramIndex++}`);
        values.push(rowData.duration_minutes);
      }
      if (rowData.meeting_link !== undefined) {
        setClauses.push(`meeting_link = $${paramIndex++}`);
        values.push(rowData.meeting_link);
      }
      if (rowData.meeting_password !== undefined) {
        setClauses.push(`meeting_password = $${paramIndex++}`);
        values.push(rowData.meeting_password);
      }
      if (rowData.location !== undefined) {
        setClauses.push(`location = $${paramIndex++}`);
        values.push(rowData.location);
      }
      if (rowData.interviewer_ids !== undefined) {
        setClauses.push(`interviewer_ids = $${paramIndex++}`);
        values.push(rowData.interviewer_ids);
      }
      if (rowData.interview_status !== undefined) {
        setClauses.push(`interview_status = $${paramIndex++}`);
        values.push(rowData.interview_status);
      }
      if (rowData.feedback !== undefined) {
        setClauses.push(`feedback = $${paramIndex++}`);
        values.push(rowData.feedback);
      }
      if (rowData.rating !== undefined) {
        setClauses.push(`rating = $${paramIndex++}`);
        values.push(rowData.rating);
      }
      if (rowData.notes !== undefined) {
        setClauses.push(`notes = $${paramIndex++}`);
        values.push(rowData.notes);
      }

      if (setClauses.length === 0) {
        // No fields to update, return existing interview
        const existingInterview = await this.getById(interviewId);
        if (!existingInterview) {
          throw {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Interview not found',
          };
        }
        return existingInterview;
      }

      setClauses.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(interviewId);

      const result = await query(
        `UPDATE providers.job_interviews 
         SET ${setClauses.join(', ')} 
         WHERE id = $${paramIndex} 
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Interview not found',
        };
      }

      return mapRowToInterview(result.rows[0] as InterviewRow);
    } catch (error: any) {
      logger.error('Interview update error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update interview',
      };
    }
  }

  /**
   * Cancel interview (set status to cancelled)
   */
  async cancel(interviewId: string): Promise<void> {
    try {
      const result = await query(
        `UPDATE providers.job_interviews 
         SET interview_status = 'cancelled', updated_at = CURRENT_TIMESTAMP
         WHERE id = $1 RETURNING id`,
        [interviewId]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Interview not found',
        };
      }
    } catch (error: any) {
      logger.error('Interview cancel error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to cancel interview',
      };
    }
  }
}

export const interviewRepository = new InterviewRepository();


