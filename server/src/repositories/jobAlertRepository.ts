/**
 * Job Alert Repository - Data Access Layer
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
import { JobAlert, CreateJobAlertData, UpdateJobAlertData } from '@/types/seekers';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { mapRowToJobAlert, mapRowsToJobAlerts, mapCreateJobAlertDataToRow, mapUpdateJobAlertDataToRow, JobAlertRow } from '@/models/JobAlert';

class JobAlertRepository {
  /**
   * Create a new job alert
   */
  async create(data: CreateJobAlertData, seekerProfileId: string): Promise<JobAlert> {
    try {
      const rowData = mapCreateJobAlertDataToRow(data, seekerProfileId);
      
      const result = await query(
        `INSERT INTO seekers.seekers_job_alerts (
          seeker_profile_id, alert_name, keywords, locations, job_types, industries,
          salary_min, salary_max, remote_only, is_active, frequency, email_notifications, sms_notifications
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13
        ) RETURNING *`,
        [
          rowData.seeker_profile_id,
          rowData.alert_name,
          rowData.keywords,
          rowData.locations,
          rowData.job_types,
          rowData.industries,
          rowData.salary_min,
          rowData.salary_max,
          rowData.remote_only,
          rowData.is_active,
          rowData.frequency,
          rowData.email_notifications,
          rowData.sms_notifications,
        ]
      );

      return mapRowToJobAlert(result.rows[0] as JobAlertRow);
    } catch (error: any) {
      logger.error('Job alert create error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create job alert',
      };
    }
  }

  /**
   * Get job alerts by seeker profile ID
   */
  async getBySeekerId(seekerProfileId: string): Promise<JobAlert[]> {
    try {
      const result = await query(
        `SELECT * FROM seekers.seekers_job_alerts 
         WHERE seeker_profile_id = $1 
         ORDER BY created_at DESC`,
        [seekerProfileId]
      );

      return mapRowsToJobAlerts(result.rows as JobAlertRow[]);
    } catch (error: any) {
      logger.error('Job alert get by seeker ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get job alerts',
      };
    }
  }

  /**
   * Get active job alerts (for background processing)
   */
  async getActiveAlerts(): Promise<JobAlert[]> {
    try {
      const result = await query(
        `SELECT * FROM seekers.seekers_job_alerts 
         WHERE is_active = true 
         ORDER BY created_at DESC`,
        []
      );

      return mapRowsToJobAlerts(result.rows as JobAlertRow[]);
    } catch (error: any) {
      logger.error('Job alert get active alerts error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get active job alerts',
      };
    }
  }

  /**
   * Get job alert by ID
   */
  async getById(alertId: string): Promise<JobAlert | null> {
    try {
      const result = await query(
        `SELECT * FROM seekers.seekers_job_alerts WHERE id = $1`,
        [alertId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapRowToJobAlert(result.rows[0] as JobAlertRow);
    } catch (error: any) {
      logger.error('Job alert get by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get job alert',
      };
    }
  }

  /**
   * Update job alert
   */
  async update(alertId: string, data: UpdateJobAlertData): Promise<JobAlert> {
    try {
      const rowData = mapUpdateJobAlertDataToRow(data);
      
      const setClauses: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (rowData.alert_name !== undefined) {
        setClauses.push(`alert_name = $${paramIndex++}`);
        values.push(rowData.alert_name);
      }
      if (rowData.keywords !== undefined) {
        setClauses.push(`keywords = $${paramIndex++}`);
        values.push(rowData.keywords);
      }
      if (rowData.locations !== undefined) {
        setClauses.push(`locations = $${paramIndex++}`);
        values.push(rowData.locations);
      }
      if (rowData.job_types !== undefined) {
        setClauses.push(`job_types = $${paramIndex++}`);
        values.push(rowData.job_types);
      }
      if (rowData.industries !== undefined) {
        setClauses.push(`industries = $${paramIndex++}`);
        values.push(rowData.industries);
      }
      if (rowData.remote_only !== undefined) {
        setClauses.push(`remote_only = $${paramIndex++}`);
        values.push(rowData.remote_only);
      }
      if (rowData.salary_min !== undefined) {
        setClauses.push(`salary_min = $${paramIndex++}`);
        values.push(rowData.salary_min);
      }
      if (rowData.salary_max !== undefined) {
        setClauses.push(`salary_max = $${paramIndex++}`);
        values.push(rowData.salary_max);
      }
      if (rowData.is_active !== undefined) {
        setClauses.push(`is_active = $${paramIndex++}`);
        values.push(rowData.is_active);
      }
      if (rowData.frequency !== undefined) {
        setClauses.push(`frequency = $${paramIndex++}`);
        values.push(rowData.frequency);
      }

      if (setClauses.length === 0) {
        // No fields to update, return existing alert
        const existingAlert = await this.getById(alertId);
        if (!existingAlert) {
          throw {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Job alert not found',
          };
        }
        return existingAlert;
      }

      setClauses.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(alertId);

      const result = await query(
        `UPDATE seekers.seekers_job_alerts 
         SET ${setClauses.join(', ')} 
         WHERE id = $${paramIndex} 
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Job alert not found',
        };
      }

      return mapRowToJobAlert(result.rows[0] as JobAlertRow);
    } catch (error: any) {
      logger.error('Job alert update error:', error);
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
  async delete(alertId: string): Promise<void> {
    try {
      const result = await query(
        `DELETE FROM seekers.seekers_job_alerts WHERE id = $1 RETURNING id`,
        [alertId]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Job alert not found',
        };
      }
    } catch (error: any) {
      logger.error('Job alert delete error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete job alert',
      };
    }
  }

  /**
   * Update last sent timestamp
   */
  async updateLastSent(alertId: string): Promise<void> {
    try {
      await query(
        `UPDATE seekers.seekers_job_alerts 
         SET last_sent_at = CURRENT_TIMESTAMP,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [alertId]
      );
    } catch (error: any) {
      logger.error('Job alert update last sent error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update job alert last sent',
      };
    }
  }
}

export const jobAlertRepository = new JobAlertRepository();

