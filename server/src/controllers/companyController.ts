/**
 * Company Controller
 * 
 * API endpoints:
 * - POST /api/companies - Create company
 * - GET /api/companies/me - Get current user's company
 * - PUT /api/companies/:id - Update company
 * - GET /api/companies/:slug - Get company by slug (public)
 */

import { Request, Response } from 'express';
import { companyService } from '@/services/companyService';
import { sendSuccess, sendError, sendNotFound } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class CompanyController {
  /**
   * Create company
   * POST /api/companies
   */
  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const company = await companyService.createCompany(userId, req.body);

      sendSuccess(res, company, 'Company created successfully', HttpStatus.CREATED);
    } catch (error: any) {
      logger.error('Create company controller error:', error);
      if (error.statusCode === HttpStatus.CONFLICT) {
        sendError(res, error.message || 'Company already exists', HttpStatus.CONFLICT);
      } else {
        sendError(res, error.message || 'Failed to create company', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Get current user's company
   * GET /api/companies/me
   */
  getMyCompany = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        logger.error('Get company: No userId found in request', { user: (req as any).user });
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      logger.info(`Get company: Fetching company for userId: ${userId}`);
      const company = await companyService.getCompany(userId);

      if (!company) {
        logger.warn(`Get company: Company not found for userId: ${userId}`);
        sendNotFound(res, 'Company profile not found for this user');
        return;
      }

      logger.info(`Get company: Successfully retrieved company ${company.id} for userId: ${userId}`);
      sendSuccess(res, company, 'Company profile retrieved successfully');
    } catch (error: any) {
      logger.error('Get company controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Company profile not found');
      } else {
        sendError(res, error.message || 'Failed to get company', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Update company
   * PUT /api/companies/:id
   */
  update = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const companyId = req.params.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const company = await companyService.updateCompany(userId, companyId, req.body);

      sendSuccess(res, company, 'Company updated successfully');
    } catch (error: any) {
      logger.error('Update company controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Company not found');
      } else if (error.statusCode === HttpStatus.FORBIDDEN) {
        sendError(res, error.message || 'Permission denied', HttpStatus.FORBIDDEN);
      } else {
        sendError(res, error.message || 'Failed to update company', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Get company by slug (public endpoint)
   * GET /api/companies/:slug
   */
  getBySlug = async (req: Request, res: Response): Promise<void> => {
    try {
      const slug = req.params.slug;

      const company = await companyService.getCompanyBySlug(slug);

      sendSuccess(res, company, 'Company retrieved successfully');
    } catch (error: any) {
      logger.error('Get company by slug controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Company not found');
      } else {
        sendError(res, error.message || 'Failed to get company', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Get all companies (public)
   * GET /api/companies
   */
  getAll = async (req: Request, res: Response): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 12;
      const search = req.query.search as string;
      const industry = req.query.industry as string;
      const companySize = req.query.companySize as string;

      const result = await companyService.getAllCompanies({
        page,
        limit,
        search,
        industry,
        companySize,
      });

      sendSuccess(res, result, 'Companies retrieved successfully');
    } catch (error: any) {
      logger.error('Get all companies controller error:', error);
      sendError(res, error.message || 'Failed to get companies', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Get profile strength (completion percentage)
   * GET /api/companies/me/strength
   */
  getProfileStrength = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const strength = await companyService.calculateProfileStrength(userId);

      sendSuccess(res, { strength, percentage: strength }, 'Profile strength calculated successfully');
    } catch (error: any) {
      logger.error('Get company profile strength controller error:', error);
      sendError(res, error.message || 'Failed to calculate profile strength', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Upload cover image
   * PUT /api/companies/:id/cover-image
   */
  uploadCoverImage = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const companyId = req.params.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      // Check if file was uploaded
      const file = (req as any).file;
      if (!file) {
        sendError(res, 'Cover image file is required. Use multipart/form-data with field name "coverImage".', HttpStatus.BAD_REQUEST);
        return;
      }

      // Generate URL path: /images/profile/filename
      const coverImageUrl = `/images/profile/${file.filename}`;

      logger.info('Cover image uploaded:', {
        companyId,
        originalName: file.originalname,
        filename: file.filename,
        path: coverImageUrl,
      });

      // Update company with cover image URL
      const company = await companyService.updateCompany(userId, companyId, { coverImageUrl });

      sendSuccess(res, company, 'Cover image updated successfully');
    } catch (error: any) {
      logger.error('Upload cover image controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'Company not found');
      } else if (error.statusCode === HttpStatus.FORBIDDEN) {
        sendError(res, error.message || 'Permission denied', HttpStatus.FORBIDDEN);
      } else {
        sendError(res, error.message || 'Failed to upload cover image', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };
}

export const companyController = new CompanyController();

