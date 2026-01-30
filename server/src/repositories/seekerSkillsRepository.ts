/**
 * Seeker Skills Repository - Data Access Layer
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
import { SeekerSkill, CreateSeekerSkillData, UpdateSeekerSkillData } from '@/types/seekers';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class SeekerSkillsRepository {
  /**
   * Get skills by seeker profile ID
   */
  async getByProfileId(profileId: string): Promise<SeekerSkill[]> {
    try {
      const result = await query(
        `SELECT * FROM seekers.seekers_skills 
         WHERE seeker_profile_id = $1 
         ORDER BY is_primary DESC, created_at ASC`,
        [profileId]
      );

      return result.rows.map(this.mapRowToSeekerSkill);
    } catch (error: any) {
      logger.error('Seeker skills get by profile ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get seeker skills',
      };
    }
  }

  /**
   * Get skill by ID
   */
  async getById(id: string): Promise<SeekerSkill | null> {
    try {
      const result = await query(
        `SELECT * FROM seekers.seekers_skills WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapRowToSeekerSkill(result.rows[0]);
    } catch (error: any) {
      logger.error('Seeker skill get by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get seeker skill',
      };
    }
  }

  /**
   * Create a new seeker skill
   */
  async create(data: CreateSeekerSkillData): Promise<SeekerSkill> {
    try {
      const result = await query(
        `INSERT INTO seekers.seekers_skills (
          seeker_profile_id, skill_name, skill_level, years_of_experience, is_primary
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *`,
        [
          data.seekerProfileId,
          data.skillName,
          data.skillLevel || 'intermediate',
          data.yearsOfExperience || 0,
          data.isPrimary || false,
        ]
      );

      return this.mapRowToSeekerSkill(result.rows[0]);
    } catch (error: any) {
      logger.error('Seeker skill creation error:', error);
      if (error.code === '23505') {
        // Unique violation (same skill already exists for this profile)
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'This skill already exists for your profile',
        };
      }
      if (error.code === '23503') {
        // Foreign key violation
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Invalid seeker profile ID',
        };
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create seeker skill',
      };
    }
  }

  /**
   * Update seeker skill by ID
   */
  async update(id: string, data: UpdateSeekerSkillData): Promise<SeekerSkill> {
    try {
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      // Build dynamic update query
      if (data.skillName !== undefined) {
        updates.push(`skill_name = $${paramIndex++}`);
        values.push(data.skillName);
      }
      if (data.skillLevel !== undefined) {
        updates.push(`skill_level = $${paramIndex++}`);
        values.push(data.skillLevel);
      }
      if (data.yearsOfExperience !== undefined) {
        updates.push(`years_of_experience = $${paramIndex++}`);
        values.push(data.yearsOfExperience);
      }
      if (data.isPrimary !== undefined) {
        updates.push(`is_primary = $${paramIndex++}`);
        values.push(data.isPrimary);
      }

      if (updates.length === 0) {
        // No updates, return existing skill
        const existing = await this.getById(id);
        if (!existing) {
          throw {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Seeker skill not found',
          };
        }
        return existing;
      }

      // Add id for WHERE clause
      values.push(id);

      const result = await query(
        `UPDATE seekers.seekers_skills 
         SET ${updates.join(', ')} 
         WHERE id = $${paramIndex} 
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker skill not found',
        };
      }

      return this.mapRowToSeekerSkill(result.rows[0]);
    } catch (error: any) {
      logger.error('Seeker skill update error:', error);
      if (error.statusCode) throw error;
      if (error.code === '23505') {
        // Unique violation
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'This skill already exists for your profile',
        };
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update seeker skill',
      };
    }
  }

  /**
   * Delete seeker skill by ID
   */
  async delete(id: string): Promise<void> {
    try {
      const result = await query(
        `DELETE FROM seekers.seekers_skills WHERE id = $1`,
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker skill not found',
        };
      }
    } catch (error: any) {
      logger.error('Seeker skill delete error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete seeker skill',
      };
    }
  }

  /**
   * Map database row to SeekerSkill object
   */
  private mapRowToSeekerSkill(row: any): SeekerSkill {
    return {
      id: row.id,
      seekerProfileId: row.seeker_profile_id,
      skillName: row.skill_name,
      skillLevel: row.skill_level,
      yearsOfExperience: parseFloat(row.years_of_experience) || 0,
      isPrimary: row.is_primary || false,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.created_at), // Note: table doesn't have updated_at, using created_at
    };
  }
}

export const seekerSkillsRepository = new SeekerSkillsRepository();






