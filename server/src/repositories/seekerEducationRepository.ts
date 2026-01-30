/**
 * Seeker Education Repository - Data Access Layer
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
import { SeekerEducation, CreateSeekerEducationData, UpdateSeekerEducationData } from '@/types/seekers';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class SeekerEducationRepository {
  /**
   * Get education entries by seeker profile ID
   */
  async getByProfileId(profileId: string): Promise<SeekerEducation[]> {
    try {
      const result = await query(
        `SELECT * FROM seekers.seekers_education 
         WHERE seeker_profile_id = $1 
         ORDER BY start_date DESC NULLS LAST, created_at ASC`,
        [profileId]
      );

      return result.rows.map(this.mapRowToSeekerEducation);
    } catch (error: any) {
      logger.error('Seeker education get by profile ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get seeker education',
      };
    }
  }

  /**
   * Get education entry by ID
   */
  async getById(id: string): Promise<SeekerEducation | null> {
    try {
      const result = await query(
        `SELECT * FROM seekers.seekers_education WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapRowToSeekerEducation(result.rows[0]);
    } catch (error: any) {
      logger.error('Seeker education get by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get seeker education',
      };
    }
  }

  /**
   * Create a new education entry
   */
  async create(data: CreateSeekerEducationData): Promise<SeekerEducation> {
    try {
      const result = await query(
        `INSERT INTO seekers.seekers_education (
          seeker_profile_id, degree, field_of_study, institution_name, 
          institution_location, start_date, end_date, is_current, grade_cgpa, description
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *`,
        [
          data.seekerProfileId,
          data.degree,
          data.fieldOfStudy || null,
          data.institutionName,
          data.institutionLocation || null,
          data.startDate || null,
          data.isCurrent ? null : (data.endDate || null),
          data.isCurrent || false,
          data.gradeCgpa || null,
          data.description || null,
        ]
      );

      return this.mapRowToSeekerEducation(result.rows[0]);
    } catch (error: any) {
      logger.error('Seeker education creation error:', error);
      if (error.code === '23503') {
        // Foreign key violation
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Invalid seeker profile ID',
        };
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create seeker education',
      };
    }
  }

  /**
   * Update education entry by ID
   */
  async update(id: string, data: UpdateSeekerEducationData): Promise<SeekerEducation> {
    try {
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      // Build dynamic update query
      if (data.degree !== undefined) {
        updates.push(`degree = $${paramIndex++}`);
        values.push(data.degree);
      }
      if (data.fieldOfStudy !== undefined) {
        updates.push(`field_of_study = $${paramIndex++}`);
        values.push(data.fieldOfStudy);
      }
      if (data.institutionName !== undefined) {
        updates.push(`institution_name = $${paramIndex++}`);
        values.push(data.institutionName);
      }
      if (data.institutionLocation !== undefined) {
        updates.push(`institution_location = $${paramIndex++}`);
        values.push(data.institutionLocation);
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
      if (data.gradeCgpa !== undefined) {
        updates.push(`grade_cgpa = $${paramIndex++}`);
        values.push(data.gradeCgpa);
      }
      if (data.description !== undefined) {
        updates.push(`description = $${paramIndex++}`);
        values.push(data.description);
      }

      if (updates.length === 0) {
        // No updates, return existing education
        const existing = await this.getById(id);
        if (!existing) {
          throw {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Seeker education not found',
          };
        }
        return existing;
      }

      // Add updated_at
      updates.push(`updated_at = CURRENT_TIMESTAMP`);

      // Add id for WHERE clause
      values.push(id);

      const result = await query(
        `UPDATE seekers.seekers_education 
         SET ${updates.join(', ')} 
         WHERE id = $${paramIndex} 
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker education not found',
        };
      }

      return this.mapRowToSeekerEducation(result.rows[0]);
    } catch (error: any) {
      logger.error('Seeker education update error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update seeker education',
      };
    }
  }

  /**
   * Delete education entry by ID
   */
  async delete(id: string): Promise<void> {
    try {
      const result = await query(
        `DELETE FROM seekers.seekers_education WHERE id = $1`,
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker education not found',
        };
      }
    } catch (error: any) {
      logger.error('Seeker education delete error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete seeker education',
      };
    }
  }

  /**
   * Map database row to SeekerEducation object
   */
  private mapRowToSeekerEducation(row: any): SeekerEducation {
    return {
      id: row.id,
      seekerProfileId: row.seeker_profile_id,
      degree: row.degree,
      fieldOfStudy: row.field_of_study || undefined,
      institutionName: row.institution_name,
      institutionLocation: row.institution_location || undefined,
      startDate: row.start_date ? row.start_date.toISOString().split('T')[0] : undefined,
      endDate: row.end_date ? row.end_date.toISOString().split('T')[0] : undefined,
      isCurrent: row.is_current || false,
      gradeCgpa: row.grade_cgpa || undefined,
      description: row.description || undefined,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at || row.created_at),
    };
  }
}

export const seekerEducationRepository = new SeekerEducationRepository();






