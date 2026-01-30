/**
 * Companies Service - Business Logic Layer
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
import { Company, CreateCompanyData } from '@/types/providers';
import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class CompaniesService {
  /**
   * Get company profile by user ID
   */
  async getProfile(userId: string): Promise<Company> {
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
      logger.error('Get company profile error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get company profile',
      };
    }
  }

  /**
   * Create company profile
   */
  async createProfile(userId: string, data: CreateCompanyData): Promise<Company> {
    try {
      // Check if company already exists
      const existing = await companyRepository.getByUserId(userId);
      if (existing) {
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'Company profile already exists',
        };
      }

      return await companyRepository.create({
        ...data,
        userId,
      });
    } catch (error: any) {
      logger.error('Create company profile error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create company profile',
      };
    }
  }

  /**
   * Calculate profile strength (0-100) for providers
   * Based on:
   * - Company name: +10 (always present, required)
   * - Company description: +15
   * - Industry: +10
   * - Company size: +10
   * - Website URL: +10
   * - Logo: +15
   * - Headquarters location: +10
   * - Office locations: +10
   * - Jobs posted: +10 (at least 1 job)
   */
  async calculateProfileStrength(userId: string): Promise<number> {
    try {
      let strength = 0;

      // Get company profile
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

export const companiesService = new CompaniesService();





