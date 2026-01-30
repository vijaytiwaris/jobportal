/**
 * Job Repository - Data Access Layer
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
import { Job, CreateJobData, UpdateJobData, JobFilters, JobSearchFilters } from '@/types/providers';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { mapRowToJob, mapRowsToJobs, mapCreateJobDataToRow, mapUpdateJobDataToRow } from '@/models/Job';

class JobRepository {
  /**
   * Create a new job
   */
  async create(data: CreateJobData, postedBy: string): Promise<Job> {
    try {
      // Generate slug from job title if not provided
      const jobSlug = data.jobSlug || this.generateSlug(data.jobTitle);

      const rowData = mapCreateJobDataToRow(data, postedBy);

      const result = await query(
        `INSERT INTO providers.jobs (
          company_id, posted_by, job_title, job_slug, job_description, short_description,
          job_type, location, is_remote, remote_type, salary_min, salary_max, salary_currency,
          salary_period, salary_disclosed, required_skills, preferred_skills,
          experience_min_years, experience_max_years, education_required, industry, department,
          number_of_openings, application_deadline, is_featured, is_highlighted, job_status, admin_status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28)
        RETURNING *`,
        [
          rowData.company_id,
          rowData.posted_by,
          rowData.job_title,
          jobSlug,
          rowData.job_description,
          rowData.short_description || null,
          rowData.job_type,
          rowData.location || null,
          rowData.is_remote !== undefined ? rowData.is_remote : false,
          rowData.remote_type || null,
          rowData.salary_min || null,
          rowData.salary_max || null,
          rowData.salary_currency || 'INR',
          rowData.salary_period || null,
          rowData.salary_disclosed !== undefined ? rowData.salary_disclosed : true,
          rowData.required_skills || null,
          rowData.preferred_skills || null,
          rowData.experience_min_years || 0,
          rowData.experience_max_years || null,
          rowData.education_required || null,
          rowData.industry || null,
          rowData.department || null,
          rowData.number_of_openings || 1,
          rowData.application_deadline || null,
          rowData.is_featured || false,
          rowData.is_highlighted || false,
          rowData.job_status || 'draft',
          'pending', // admin_status always pending for new jobs
        ]
      );

      return mapRowToJob(result.rows[0]);
    } catch (error: any) {
      logger.error('Job creation error:', error);
      if (error.code === '23503') {
        // Foreign key violation
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Invalid company ID or user ID',
        };
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create job',
      };
    }
  }

  /**
   * Get job by ID
   */
  async getById(jobId: string): Promise<Job | null> {
    try {
      const result = await query(
        `SELECT * FROM providers.jobs WHERE id = $1`,
        [jobId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapRowToJob(result.rows[0]);
    } catch (error: any) {
      logger.error('Job get by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get job',
      };
    }
  }

  /**
   * Increment job view count
   */
  async incrementViews(jobId: string): Promise<void> {
    try {
      await query(
        `UPDATE providers.jobs 
         SET total_views = total_views + 1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [jobId]
      );
    } catch (error: any) {
      logger.error('Increment job views error:', error);
      // Don't throw - view counting is not critical
    }
  }

  /**
   * Get jobs by company ID with filters
   */
  async getByCompanyId(companyId: string, filters?: JobFilters): Promise<Job[]> {
    try {
      const conditions: string[] = ['company_id = $1'];
      const values: any[] = [companyId];
      let paramIndex = 2;

      if (filters?.jobStatus) {
        conditions.push(`job_status = $${paramIndex++}`);
        values.push(filters.jobStatus);
      }

      if (filters?.jobType) {
        conditions.push(`job_type = $${paramIndex++}`);
        values.push(filters.jobType);
      }

      if (filters?.adminStatus) {
        conditions.push(`admin_status = $${paramIndex++}`);
        values.push(filters.adminStatus);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      const result = await query(
        `SELECT * FROM providers.jobs 
         ${whereClause} 
         ORDER BY created_at DESC`,
        values
      );

      return mapRowsToJobs(result.rows);
    } catch (error: any) {
      logger.error('Job get by company ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get jobs',
      };
    }
  }

  /**
   * Update job
   */
  async update(jobId: string, data: UpdateJobData): Promise<Job> {
    try {
      const rowData = mapUpdateJobDataToRow(data);
      
      // Build dynamic UPDATE query
      const setClauses: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (rowData.job_title !== undefined) {
        setClauses.push(`job_title = $${paramIndex++}`);
        values.push(rowData.job_title);
      }
      if (rowData.job_slug !== undefined) {
        setClauses.push(`job_slug = $${paramIndex++}`);
        values.push(rowData.job_slug);
      }
      if (rowData.job_description !== undefined) {
        setClauses.push(`job_description = $${paramIndex++}`);
        values.push(rowData.job_description);
      }
      if (rowData.short_description !== undefined) {
        setClauses.push(`short_description = $${paramIndex++}`);
        values.push(rowData.short_description);
      }
      if (rowData.job_type !== undefined) {
        setClauses.push(`job_type = $${paramIndex++}`);
        values.push(rowData.job_type);
      }
      if (rowData.location !== undefined) {
        setClauses.push(`location = $${paramIndex++}`);
        values.push(rowData.location);
      }
      if (rowData.is_remote !== undefined) {
        setClauses.push(`is_remote = $${paramIndex++}`);
        values.push(rowData.is_remote);
      }
      if (rowData.remote_type !== undefined) {
        setClauses.push(`remote_type = $${paramIndex++}`);
        values.push(rowData.remote_type);
      }
      if (rowData.salary_min !== undefined) {
        setClauses.push(`salary_min = $${paramIndex++}`);
        values.push(rowData.salary_min);
      }
      if (rowData.salary_max !== undefined) {
        setClauses.push(`salary_max = $${paramIndex++}`);
        values.push(rowData.salary_max);
      }
      if (rowData.salary_currency !== undefined) {
        setClauses.push(`salary_currency = $${paramIndex++}`);
        values.push(rowData.salary_currency);
      }
      if (rowData.salary_period !== undefined) {
        setClauses.push(`salary_period = $${paramIndex++}`);
        values.push(rowData.salary_period);
      }
      if (rowData.salary_disclosed !== undefined) {
        setClauses.push(`salary_disclosed = $${paramIndex++}`);
        values.push(rowData.salary_disclosed);
      }
      if (rowData.required_skills !== undefined) {
        setClauses.push(`required_skills = $${paramIndex++}`);
        values.push(rowData.required_skills);
      }
      if (rowData.preferred_skills !== undefined) {
        setClauses.push(`preferred_skills = $${paramIndex++}`);
        values.push(rowData.preferred_skills);
      }
      if (rowData.experience_min_years !== undefined) {
        setClauses.push(`experience_min_years = $${paramIndex++}`);
        values.push(rowData.experience_min_years);
      }
      if (rowData.experience_max_years !== undefined) {
        setClauses.push(`experience_max_years = $${paramIndex++}`);
        values.push(rowData.experience_max_years);
      }
      if (rowData.education_required !== undefined) {
        setClauses.push(`education_required = $${paramIndex++}`);
        values.push(rowData.education_required);
      }
      if (rowData.industry !== undefined) {
        setClauses.push(`industry = $${paramIndex++}`);
        values.push(rowData.industry);
      }
      if (rowData.department !== undefined) {
        setClauses.push(`department = $${paramIndex++}`);
        values.push(rowData.department);
      }
      if (rowData.number_of_openings !== undefined) {
        setClauses.push(`number_of_openings = $${paramIndex++}`);
        values.push(rowData.number_of_openings);
      }
      if (rowData.application_deadline !== undefined) {
        setClauses.push(`application_deadline = $${paramIndex++}`);
        values.push(rowData.application_deadline);
      }
      if (rowData.is_featured !== undefined) {
        setClauses.push(`is_featured = $${paramIndex++}`);
        values.push(rowData.is_featured);
      }
      if (rowData.is_highlighted !== undefined) {
        setClauses.push(`is_highlighted = $${paramIndex++}`);
        values.push(rowData.is_highlighted);
      }
      if (rowData.job_status !== undefined) {
        setClauses.push(`job_status = $${paramIndex++}`);
        values.push(rowData.job_status);
      }
      if (rowData.admin_status !== undefined) {
        setClauses.push(`admin_status = $${paramIndex++}`);
        values.push(rowData.admin_status);
        setClauses.push(`admin_reviewed_at = CURRENT_TIMESTAMP`);
      }

      if (setClauses.length === 0) {
        // No fields to update, return existing job
        const existingJob = await this.getById(jobId);
        if (!existingJob) {
          throw {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Job not found',
          };
        }
        return existingJob;
      }

      // Add updated_at timestamp
      setClauses.push(`updated_at = CURRENT_TIMESTAMP`);
      
      // Add job ID as last parameter
      values.push(jobId);

      const result = await query(
        `UPDATE providers.jobs 
         SET ${setClauses.join(', ')}
         WHERE id = $${paramIndex}
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Job not found',
        };
      }

      return mapRowToJob(result.rows[0]);
    } catch (error: any) {
      logger.error('Job update error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update job',
      };
    }
  }

  /**
   * Delete job
   */
  async delete(jobId: string): Promise<void> {
    try {
      const result = await query(
        `DELETE FROM providers.jobs WHERE id = $1 RETURNING id`,
        [jobId]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Job not found',
        };
      }
    } catch (error: any) {
      logger.error('Job delete error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete job',
      };
    }
  }

  /**
   * Search jobs (public) with pagination
   */
  async searchJobs(filters: JobSearchFilters): Promise<{ jobs: Job[]; total: number; page: number; limit: number; totalPages: number }> {
    try {
      const {
        page = 1,
        limit = 20,
        search,
        jobType,
        location,
        isRemote,
        remoteType,
        industry,
        experienceMinYears,
        experienceMaxYears,
        salaryMin,
        salaryMax,
        salaryCurrency,
        requiredSkills,
      } = filters;

      const offset = (page - 1) * limit;
      const conditions: string[] = [
        "job_status = 'active'",
        "admin_status = 'approved'",
      ];
      const values: any[] = [];
      let paramIndex = 1;

      // Add search filter
      if (search) {
        conditions.push(`(job_title ILIKE $${paramIndex} OR job_description ILIKE $${paramIndex} OR short_description ILIKE $${paramIndex})`);
        values.push(`%${search}%`);
        paramIndex++;
      }

      // Add job type filter
      if (jobType) {
        conditions.push(`job_type = $${paramIndex++}`);
        values.push(jobType);
      }

      // Add location filter
      if (location) {
        conditions.push(`location ILIKE $${paramIndex++}`);
        values.push(`%${location}%`);
      }

      // Add remote filter
      if (isRemote !== undefined) {
        conditions.push(`is_remote = $${paramIndex++}`);
        values.push(isRemote);
      }

      // Add remote type filter
      if (remoteType) {
        conditions.push(`remote_type = $${paramIndex++}`);
        values.push(remoteType);
      }

      // Add industry filter
      if (industry) {
        conditions.push(`industry ILIKE $${paramIndex++}`);
        values.push(`%${industry}%`);
      }

      // Add experience filters
      if (experienceMinYears !== undefined) {
        conditions.push(`experience_max_years IS NULL OR experience_max_years >= $${paramIndex++}`);
        values.push(experienceMinYears);
      }
      if (experienceMaxYears !== undefined) {
        conditions.push(`experience_min_years <= $${paramIndex++}`);
        values.push(experienceMaxYears);
      }

      // Add salary filters
      if (salaryMin !== undefined) {
        conditions.push(`(salary_max IS NULL OR salary_max >= $${paramIndex++})`);
        values.push(salaryMin);
      }
      if (salaryMax !== undefined) {
        conditions.push(`(salary_min IS NULL OR salary_min <= $${paramIndex++})`);
        values.push(salaryMax);
      }
      if (salaryCurrency) {
        conditions.push(`salary_currency = $${paramIndex++}`);
        values.push(salaryCurrency);
      }

      // Add required skills filter (if any skill matches)
      if (requiredSkills && requiredSkills.length > 0) {
        conditions.push(`required_skills && $${paramIndex++}::text[]`);
        values.push(requiredSkills);
      }

      // Check application deadline hasn't passed
      conditions.push(`(application_deadline IS NULL OR application_deadline >= CURRENT_DATE)`);

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      // Get total count
      const countResult = await query(
        `SELECT COUNT(*) as total FROM providers.jobs ${whereClause}`,
        values
      );
      const total = parseInt(countResult.rows[0].total, 10);

      // Get jobs (order by featured first, then by most viewed, then by posted_at)
      values.push(limit, offset);
      const jobsResult = await query(
        `SELECT * FROM providers.jobs 
         ${whereClause} 
         ORDER BY is_featured DESC, is_highlighted DESC, total_views DESC, posted_at DESC NULLS LAST, created_at DESC
         LIMIT $${paramIndex++} OFFSET $${paramIndex++}`,
        values
      );

      const jobs = mapRowsToJobs(jobsResult.rows);

      return {
        jobs,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error: any) {
      logger.error('Job search error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to search jobs',
      };
    }
  }

  /**
   * Admin: Get jobs with admin filters (supports any admin_status)
   */
  async getJobsForAdmin(filters?: {
    page?: number;
    limit?: number;
    search?: string;
    adminStatus?: string;
    jobStatus?: string;
    companyId?: string;
    industry?: string;
  }): Promise<{ jobs: Job[]; total: number; page: number; limit: number; totalPages: number }> {
    try {
      const {
        page = 1,
        limit = 20,
        search,
        adminStatus,
        jobStatus,
        companyId,
        industry,
      } = filters || {};

      const offset = (page - 1) * limit;
      const conditions: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      // Add admin status filter (if provided, otherwise get all)
      if (adminStatus) {
        conditions.push(`j.admin_status = $${paramIndex++}`);
        values.push(adminStatus);
      }

      // Add job status filter
      if (jobStatus) {
        conditions.push(`j.job_status = $${paramIndex++}`);
        values.push(jobStatus);
      }

      // Add company filter
      if (companyId) {
        conditions.push(`j.company_id = $${paramIndex++}`);
        values.push(companyId);
      }

      // Add industry filter
      if (industry) {
        conditions.push(`j.industry ILIKE $${paramIndex++}`);
        values.push(`%${industry}%`);
      }

      // Add search filter
      if (search) {
        conditions.push(`(j.job_title ILIKE $${paramIndex} OR j.job_description ILIKE $${paramIndex} OR j.short_description ILIKE $${paramIndex})`);
        values.push(`%${search}%`);
        paramIndex++;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      // Get total count (without JOIN for count query)
      const countConditions = conditions.map(c => c.replace(/^j\./, ''));
      const countWhereClause = countConditions.length > 0 ? `WHERE ${countConditions.join(' AND ')}` : '';
      const countResult = await query(
        `SELECT COUNT(*) as total FROM providers.jobs ${countWhereClause}`,
        values
      );
      const total = parseInt(countResult.rows[0].total, 10);
      const totalPages = Math.ceil(total / limit);

      // Get jobs with pagination, join with companies to get company name
      const result = await query(
        `SELECT 
           j.*,
           c.company_name as company_name
         FROM providers.jobs j
         LEFT JOIN providers.companies c ON j.company_id = c.id
         ${whereClause}
         ORDER BY 
           CASE WHEN j.admin_status = 'pending' THEN 1 ELSE 2 END,
           j.created_at DESC
         LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
        [...values, limit, offset]
      );

      return {
        jobs: mapRowsToJobs(result.rows),
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error: any) {
      logger.error('Admin get jobs error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get jobs for admin',
      };
    }
  }

  /**
   * Admin: Get job counts by admin status
   */
  async getJobCountsByAdminStatus(): Promise<{ all: number; pending: number; approved: number; rejected: number }> {
    try {
      const [allResult, pendingResult, approvedResult, rejectedResult] = await Promise.all([
        query(`SELECT COUNT(*) as count FROM providers.jobs`),
        query(`SELECT COUNT(*) as count FROM providers.jobs WHERE admin_status = 'pending'`),
        query(`SELECT COUNT(*) as count FROM providers.jobs WHERE admin_status = 'approved'`),
        query(`SELECT COUNT(*) as count FROM providers.jobs WHERE admin_status = 'rejected'`),
      ]);

      return {
        all: parseInt(allResult.rows[0].count, 10),
        pending: parseInt(pendingResult.rows[0].count, 10),
        approved: parseInt(approvedResult.rows[0].count, 10),
        rejected: parseInt(rejectedResult.rows[0].count, 10),
      };
    } catch (error: any) {
      logger.error('Get job counts by admin status error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get job counts',
      };
    }
  }

  /**
   * Generate URL-friendly slug from job title
   */
  private generateSlug(jobTitle: string): string {
    return jobTitle
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
      .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
      .substring(0, 300); // Limit length
  }
}

export const jobRepository = new JobRepository();

