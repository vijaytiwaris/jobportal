/**
 * Seeker Experience Repository - Data Access Layer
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
import { SeekerExperience, CreateSeekerExperienceData, UpdateSeekerExperienceData } from '@/types/seekers';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class SeekerExperienceRepository {
  /**
   * Get experience entries by seeker profile ID
   */
  async getByProfileId(profileId: string): Promise<SeekerExperience[]> {
    try {
      const result = await query(
        `SELECT * FROM seekers.seekers_experience 
         WHERE seeker_profile_id = $1 
         ORDER BY start_date DESC, created_at ASC`,
        [profileId]
      );

      return result.rows.map(this.mapRowToSeekerExperience);
    } catch (error: any) {
      logger.error('Seeker experience get by profile ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get seeker experience',
      };
    }
  }

  /**
   * Get experience entry by ID
   */
  async getById(id: string): Promise<SeekerExperience | null> {
    try {
      const result = await query(
        `SELECT * FROM seekers.seekers_experience WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapRowToSeekerExperience(result.rows[0]);
    } catch (error: any) {
      logger.error('Seeker experience get by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get seeker experience',
      };
    }
  }

  /**
   * Create a new experience entry
   */
  async create(data: CreateSeekerExperienceData): Promise<SeekerExperience> {
    try {
      const result = await query(
        `INSERT INTO seekers.seekers_experience (
          seeker_profile_id, job_title, company_name, company_location, 
          employment_type, start_date, end_date, is_current, description, 
          achievements, skills_used
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *`,
        [
          data.seekerProfileId,
          data.jobTitle,
          data.companyName,
          data.companyLocation || null,
          data.employmentType || 'full_time',
          data.startDate,
          data.isCurrent ? null : (data.endDate || null),
          data.isCurrent || false,
          data.description || null,
          data.achievements || null,
          data.skillsUsed || null,
        ]
      );

      return this.mapRowToSeekerExperience(result.rows[0]);
    } catch (error: any) {
      logger.error('Seeker experience creation error:', error);
      if (error.code === '23503') {
        // Foreign key violation
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Invalid seeker profile ID',
        };
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create seeker experience',
      };
    }
  }

  /**
   * Update experience entry by ID
   */
  async update(id: string, data: UpdateSeekerExperienceData): Promise<SeekerExperience> {
    try {
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      // Build dynamic update query
      if (data.jobTitle !== undefined) {
        updates.push(`job_title = $${paramIndex++}`);
        values.push(data.jobTitle);
      }
      if (data.companyName !== undefined) {
        updates.push(`company_name = $${paramIndex++}`);
        values.push(data.companyName);
      }
      if (data.companyLocation !== undefined) {
        updates.push(`company_location = $${paramIndex++}`);
        values.push(data.companyLocation);
      }
      if (data.employmentType !== undefined) {
        updates.push(`employment_type = $${paramIndex++}`);
        values.push(data.employmentType);
      }
      if (data.startDate !== undefined) {
        updates.push(`start_date = $${paramIndex++}`);
        values.push(data.startDate);
      }
      if (data.endDate !== undefined || data.isCurrent !== undefined) {
        if (data.isCurrent) {
          updates.push(`end_date = $${paramIndex++}`);
          values.push(null);
          updates.push(`is_current = $${paramIndex++}`);
          values.push(true);
        } else {
          if (data.endDate !== undefined) {
            updates.push(`end_date = $${paramIndex++}`);
            values.push(data.endDate);
          }
          if (data.isCurrent !== undefined) {
            updates.push(`is_current = $${paramIndex++}`);
            values.push(false);
          }
        }
      }
      if (data.description !== undefined) {
        updates.push(`description = $${paramIndex++}`);
        values.push(data.description);
      }
      if (data.achievements !== undefined) {
        updates.push(`achievements = $${paramIndex++}`);
        values.push(data.achievements);
      }
      if (data.skillsUsed !== undefined) {
        updates.push(`skills_used = $${paramIndex++}`);
        values.push(data.skillsUsed);
      }

      if (updates.length === 0) {
        // No updates, return existing experience
        const existing = await this.getById(id);
        if (!existing) {
          throw {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Seeker experience not found',
          };
        }
        return existing;
      }

      // Add updated_at
      updates.push(`updated_at = CURRENT_TIMESTAMP`);

      // Add id for WHERE clause
      values.push(id);

      const result = await query(
        `UPDATE seekers.seekers_experience 
         SET ${updates.join(', ')} 
         WHERE id = $${paramIndex} 
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker experience not found',
        };
      }

      return this.mapRowToSeekerExperience(result.rows[0]);
    } catch (error: any) {
      logger.error('Seeker experience update error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update seeker experience',
      };
    }
  }

  /**
   * Delete experience entry by ID
   */
  async delete(id: string): Promise<void> {
    try {
      const result = await query(
        `DELETE FROM seekers.seekers_experience WHERE id = $1`,
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker experience not found',
        };
      }
    } catch (error: any) {
      logger.error('Seeker experience delete error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete seeker experience',
      };
    }
  }

  /**
   * Map database row to SeekerExperience object
   */
  private mapRowToSeekerExperience(row: any): SeekerExperience {
    return {
      id: row.id,
      seekerProfileId: row.seeker_profile_id,
      jobTitle: row.job_title,
      companyName: row.company_name,
      companyLocation: row.company_location || undefined,
      employmentType: row.employment_type || 'full_time',
      startDate: row.start_date ? row.start_date.toISOString().split('T')[0] : '',
      endDate: row.end_date ? row.end_date.toISOString().split('T')[0] : undefined,
      isCurrent: row.is_current || false,
      description: row.description || undefined,
      achievements: row.achievements || undefined,
      skillsUsed: row.skills_used || undefined,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at || row.created_at),
    };
  }
}

export const seekerExperienceRepository = new SeekerExperienceRepository();






