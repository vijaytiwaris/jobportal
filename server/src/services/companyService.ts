/**
 * Company Service - Business Logic Layer
 * 
 * Architecture: Service → Repository → Database
 * 
 * This layer:
 * - Contains business logic
 * - Validates data
 * - Orchestrates repository calls
 * - Handles errors and logging
 */

import { companyRepository } from '@/repositories/companyRepository';
import { Company, CreateCompanyData, UpdateCompanyData } from '@/types/providers';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class CompanyService {
  /**
   * Create company profile
   */
  async createCompany(userId: string, data: CreateCompanyData): Promise<Company> {
    try {
      // Check if company already exists for this user
      const existing = await companyRepository.getByUserId(userId);
      if (existing) {
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'Company profile already exists for this user',
        };
      }

      // Validate company name
      if (!data.companyName || data.companyName.trim().length === 0) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Company name is required',
        };
      }

      // Generate slug if not provided
      const companySlug = data.companySlug || this.generateSlug(data.companyName);

      return await companyRepository.create({
        ...data,
        userId,
        companySlug,
      });
    } catch (error: any) {
      logger.error('Create company error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create company profile',
      };
    }
  }

  /**
   * Update company profile
   */
  async updateCompany(userId: string, companyId: string, data: UpdateCompanyData): Promise<Company> {
    try {
      // Verify company belongs to user
      const company = await companyRepository.getByUserId(userId);
      if (!company) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Company profile not found',
        };
      }

      if (company.id !== companyId) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'You do not have permission to update this company',
        };
      }

      // Validate team size constraint: team_size_max >= team_size_min
      if (data.teamSizeMin !== undefined && data.teamSizeMax !== undefined) {
        if (data.teamSizeMax < data.teamSizeMin) {
          throw {
            statusCode: HttpStatus.BAD_REQUEST,
            message: 'Maximum team size must be greater than or equal to minimum team size',
          };
        }
      }
      // If only one is provided, validate against existing company data
      if (data.teamSizeMin !== undefined || data.teamSizeMax !== undefined) {
        const existingCompany = await companyRepository.getById(companyId);
        if (existingCompany) {
          const minSize = data.teamSizeMin !== undefined ? data.teamSizeMin : existingCompany.teamSizeMin;
          const maxSize = data.teamSizeMax !== undefined ? data.teamSizeMax : existingCompany.teamSizeMax;
          if (minSize !== undefined && maxSize !== undefined && maxSize < minSize) {
            throw {
              statusCode: HttpStatus.BAD_REQUEST,
              message: 'Maximum team size must be greater than or equal to minimum team size',
            };
          }
        }
      }

      // Generate slug if company name is being updated
      let updateData = { ...data };
      if (data.companyName && !data.companySlug) {
        updateData.companySlug = this.generateSlug(data.companyName);
      }

      return await companyRepository.update(companyId, updateData);
    } catch (error: any) {
      logger.error('Update company error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update company profile',
      };
    }
  }

  /**
   * Get company profile by user ID
   */
  async getCompany(userId: string): Promise<Company> {
    try {
      const company = await companyRepository.getByUserId(userId);
      if (!company) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Company profile not found',
        };
      }
      return company;
    } catch (error: any) {
      logger.error('Get company error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get company profile',
      };
    }
  }

  /**
   * Get company by ID
   */
  async getCompanyById(companyId: string): Promise<Company> {
    try {
      const company = await companyRepository.getById(companyId);
      if (!company) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Company not found',
        };
      }
      return company;
    } catch (error: any) {
      logger.error('Get company by ID error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get company',
      };
    }
  }

  /**
   * Get company by slug (public endpoint)
   */
  async getCompanyBySlug(slug: string): Promise<Company> {
    try {
      const company = await companyRepository.getBySlug(slug);
      if (!company) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Company not found',
        };
      }
      return company;
    } catch (error: any) {
      logger.error('Get company by slug error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get company',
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

  /**
   * Get all companies (public)
   */
  async getAllCompanies(options: {
    page?: number;
    limit?: number;
    search?: string;
    industry?: string;
    companySize?: string;
  }): Promise<{ companies: Company[]; total: number; page: number; limit: number; totalPages: number }> {
    try {
      return await companyRepository.getAll(options);
    } catch (error: any) {
      logger.error('Get all companies error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get companies',
      };
    }
  }

  /**
   * Calculate profile strength (0-100) for providers
   */
  async calculateProfileStrength(userId: string): Promise<number> {
    try {
      let strength = 0;

      const company = await companyRepository.getByUserId(userId);
      if (!company) {
        return 0;
      }

      // Company name: +10 (always present, required)
      if (company.companyName) {
        strength += 10;
      }

      // Company description: +15
      if (company.description) {
        strength += 15;
      }

      // Industry: +10
      if (company.industry) {
        strength += 10;
      }

      // Company size: +10
      if (company.companySize) {
        strength += 10;
      }

      // Website URL: +10
      if (company.websiteUrl) {
        strength += 10;
      }

      // Logo: +15
      if (company.logoUrl) {
        strength += 15;
      }

      // Headquarters location: +10
      if (company.headquartersLocation) {
        strength += 10;
      }

      // Office locations: +10
      if (company.officeLocations && company.officeLocations.length > 0) {
        strength += 10;
      }

      // Jobs posted: +10 (at least 1 job)
      if (company.totalJobsPosted > 0) {
        strength += 10;
      }

      // Ensure strength is between 0 and 100
      return Math.min(Math.max(strength, 0), 100);
    } catch (error: any) {
      logger.error('Calculate company profile strength error:', error);
      return 0;
    }
  }
}

export const companyService = new CompanyService();

