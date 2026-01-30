/**
 * Company Repository - Data Access Layer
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
import { Company, CreateCompanyData, UpdateCompanyData } from '@/types/providers';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { mapRowToCompany, mapRowsToCompanies, mapCreateCompanyDataToRow, mapUpdateCompanyDataToRow } from '@/models/Company';

class CompanyRepository {
  /**
   * Get company by user ID
   */
  async getByUserId(userId: string): Promise<Company | null> {
    try {
      logger.info(`CompanyRepository.getByUserId: Querying for userId: ${userId}`);
      const result = await query(
        `SELECT * FROM providers.companies WHERE user_id = $1`,
        [userId]
      );

      logger.info(`CompanyRepository.getByUserId: Found ${result.rows.length} company(ies) for userId: ${userId}`);

      if (result.rows.length === 0) {
        return null;
      }

      const company = mapRowToCompany(result.rows[0]);
      logger.info(`CompanyRepository.getByUserId: Successfully mapped company ${company.id} for userId: ${userId}`);
      return company;
    } catch (error: any) {
      logger.error('Company get by user ID error:', error);
      logger.error('Error details:', { userId, errorMessage: error.message, errorCode: error.code });
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get company',
      };
    }
  }

  /**
   * Get company by ID
   */
  async getById(companyId: string): Promise<Company | null> {
    try {
      const result = await query(
        `SELECT * FROM providers.companies WHERE id = $1`,
        [companyId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapRowToCompany(result.rows[0]);
    } catch (error: any) {
      logger.error('Company get by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get company',
      };
    }
  }

  /**
   * Get company by slug
   */
  async getBySlug(slug: string): Promise<Company | null> {
    try {
      const result = await query(
        `SELECT * FROM providers.companies WHERE company_slug = $1`,
        [slug]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapRowToCompany(result.rows[0]);
    } catch (error: any) {
      logger.error('Company get by slug error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get company',
      };
    }
  }

  /**
   * Create a new company
   */
  async create(data: CreateCompanyData): Promise<Company> {
    try {
      // Generate slug from company name if not provided
      const companySlug = data.companySlug || this.generateSlug(data.companyName);

      const rowData = mapCreateCompanyDataToRow({
        ...data,
        companySlug,
      });

      const result = await query(
        `INSERT INTO providers.companies (
          user_id, company_name, company_slug, logo_url, cover_image_url,
          description, short_description, industry, company_size,
          team_size_min, team_size_max, website_url, founded_year,
          headquarters_location, office_locations
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
        RETURNING *`,
        [
          rowData.user_id,
          rowData.company_name,
          rowData.company_slug,
          rowData.logo_url || null,
          rowData.cover_image_url || null,
          rowData.description || null,
          rowData.short_description || null,
          rowData.industry || null,
          rowData.company_size || null,
          rowData.team_size_min || null,
          rowData.team_size_max || null,
          rowData.website_url || null,
          rowData.founded_year || null,
          rowData.headquarters_location || null,
          rowData.office_locations || null,
        ]
      );

      return mapRowToCompany(result.rows[0]);
    } catch (error: any) {
      logger.error('Company creation error:', error);
      if (error.code === '23505') {
        // Unique violation (company_slug already exists)
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'Company with this name already exists',
        };
      }
      if (error.code === '23503') {
        // Foreign key violation
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Invalid user ID',
        };
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create company',
      };
    }
  }

  /**
   * Update company
   */
  async update(companyId: string, data: UpdateCompanyData): Promise<Company> {
    try {
      const rowData = mapUpdateCompanyDataToRow(data);
      
      // Build dynamic UPDATE query
      const setClauses: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (rowData.company_name !== undefined) {
        setClauses.push(`company_name = $${paramIndex++}`);
        values.push(rowData.company_name);
      }
      if (rowData.company_slug !== undefined) {
        setClauses.push(`company_slug = $${paramIndex++}`);
        values.push(rowData.company_slug);
      }
      if (rowData.logo_url !== undefined) {
        setClauses.push(`logo_url = $${paramIndex++}`);
        values.push(rowData.logo_url);
      }
      if (rowData.cover_image_url !== undefined) {
        setClauses.push(`cover_image_url = $${paramIndex++}`);
        values.push(rowData.cover_image_url);
      }
      if (rowData.description !== undefined) {
        setClauses.push(`description = $${paramIndex++}`);
        values.push(rowData.description);
      }
      if (rowData.short_description !== undefined) {
        setClauses.push(`short_description = $${paramIndex++}`);
        values.push(rowData.short_description);
      }
      if (rowData.industry !== undefined) {
        setClauses.push(`industry = $${paramIndex++}`);
        values.push(rowData.industry);
      }
      if (rowData.company_size !== undefined) {
        setClauses.push(`company_size = $${paramIndex++}`);
        values.push(rowData.company_size);
      }
      if (rowData.team_size_min !== undefined) {
        setClauses.push(`team_size_min = $${paramIndex++}`);
        values.push(rowData.team_size_min);
      }
      if (rowData.team_size_max !== undefined) {
        setClauses.push(`team_size_max = $${paramIndex++}`);
        values.push(rowData.team_size_max);
      }
      if (rowData.website_url !== undefined) {
        setClauses.push(`website_url = $${paramIndex++}`);
        values.push(rowData.website_url);
      }
      if (rowData.founded_year !== undefined) {
        setClauses.push(`founded_year = $${paramIndex++}`);
        values.push(rowData.founded_year);
      }
      if (rowData.headquarters_location !== undefined) {
        setClauses.push(`headquarters_location = $${paramIndex++}`);
        values.push(rowData.headquarters_location);
      }
      if (rowData.office_locations !== undefined) {
        setClauses.push(`office_locations = $${paramIndex++}`);
        values.push(rowData.office_locations);
      }

      if (setClauses.length === 0) {
        // No fields to update, return existing company
        const existingCompany = await this.getById(companyId);
        if (!existingCompany) {
          throw {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Company not found',
          };
        }
        return existingCompany;
      }

      // Add updated_at timestamp
      setClauses.push(`updated_at = CURRENT_TIMESTAMP`);
      
      // Add company ID as last parameter
      values.push(companyId);

      const result = await query(
        `UPDATE providers.companies 
         SET ${setClauses.join(', ')}
         WHERE id = $${paramIndex}
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Company not found',
        };
      }

      return mapRowToCompany(result.rows[0]);
    } catch (error: any) {
      logger.error('Company update error:', error);
      if (error.statusCode) throw error;
      if (error.code === '23505') {
        // Unique violation
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'Company slug already exists',
        };
      }
      if (error.code === '23514') {
        // Check constraint violation
        if (error.constraint === 'chk_team_size') {
          throw {
            statusCode: HttpStatus.BAD_REQUEST,
            message: 'Maximum team size must be greater than or equal to minimum team size',
          };
        }
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: error.message || 'Data validation failed',
        };
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update company',
      };
    }
  }

  /**
   * Get all companies with pagination and filters
   */
  async getAll(options: {
    page?: number;
    limit?: number;
    search?: string;
    industry?: string;
    companySize?: string;
  }): Promise<{ companies: Company[]; total: number; page: number; limit: number; totalPages: number }> {
    try {
      const {
        page = 1,
        limit = 12,
        search,
        industry,
        companySize,
      } = options;

      const offset = (page - 1) * limit;
      const conditions: string[] = ['company_status = $1'];
      const values: any[] = ['active'];
      let paramIndex = 2;

      // Add search filter
      if (search) {
        conditions.push(`(company_name ILIKE $${paramIndex} OR description ILIKE $${paramIndex} OR industry ILIKE $${paramIndex})`);
        values.push(`%${search}%`);
        paramIndex++;
      }

      // Add industry filter
      if (industry) {
        conditions.push(`industry = $${paramIndex++}`);
        values.push(industry);
      }

      // Add company size filter
      if (companySize) {
        conditions.push(`company_size = $${paramIndex++}`);
        values.push(companySize);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      // Get total count
      const countResult = await query(
        `SELECT COUNT(*) as total FROM providers.companies ${whereClause}`,
        values
      );
      const total = parseInt(countResult.rows[0].total, 10);

      // Get companies
      values.push(limit, offset);
      const companiesResult = await query(
        `SELECT * FROM providers.companies 
         ${whereClause} 
         ORDER BY created_at DESC 
         LIMIT $${paramIndex++} OFFSET $${paramIndex++}`,
        values
      );

      const companies = mapRowsToCompanies(companiesResult.rows);

      return {
        companies,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error: any) {
      logger.error('Get all companies error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get companies',
      };
    }
  }

  /**
   * Generate URL-friendly slug from company name
   */
  private generateSlug(companyName: string): string {
    return companyName
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
      .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
      .substring(0, 300); // Limit length
  }
}

export const companyRepository = new CompanyRepository();

