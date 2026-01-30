// Company Service - API calls for company profile management

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { ApiResponse } from '@/types/api';
import {
  Company,
  CreateCompanyData,
  UpdateCompanyData,
} from '@/types/providers';

class CompanyService {
  /**
   * Get all companies (public)
   * GET /api/companies
   */
  async getAllCompanies(params?: {
    page?: number;
    limit?: number;
    search?: string;
    industry?: string;
    companySize?: string;
  }): Promise<ApiResponse<{ companies: Company[]; total: number; page: number; limit: number; totalPages: number }>> {
    return apiService.get<{ companies: Company[]; total: number; page: number; limit: number; totalPages: number }>(
      API_ENDPOINTS.COMPANIES.GET_ALL,
      params
    );
  }

  /**
   * Create company profile
   * POST /api/companies
   */
  async createCompany(data: CreateCompanyData): Promise<ApiResponse<Company>> {
    return apiService.post<Company>(API_ENDPOINTS.COMPANIES.CREATE, data);
  }

  /**
   * Get current user's company profile
   * GET /api/companies/me
   */
  async getMyCompany(): Promise<ApiResponse<Company>> {
    return apiService.get<Company>(API_ENDPOINTS.COMPANIES.MY_COMPANY);
  }

  /**
   * Update company profile
   * PUT /api/companies/:id
   */
  async updateCompany(companyId: string, data: UpdateCompanyData): Promise<ApiResponse<Company>> {
    return apiService.put<Company>(`${API_ENDPOINTS.COMPANIES.UPDATE}/${companyId}`, data);
  }

  /**
   * Get company by slug (public)
   * GET /api/companies/:slug
   */
  async getCompanyBySlug(slug: string): Promise<ApiResponse<Company>> {
    return apiService.get<Company>(`${API_ENDPOINTS.COMPANIES.BY_SLUG}/${slug}`);
  }

  /**
   * Get profile strength
   * GET /api/companies/me/strength
   */
  async getProfileStrength(): Promise<ApiResponse<{ strength: number; percentage: number }>> {
    return apiService.get<{ strength: number; percentage: number }>(API_ENDPOINTS.COMPANIES.PROFILE_STRENGTH);
  }
}

export const companyService = new CompanyService();

