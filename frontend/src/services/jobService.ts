// Job Service - API calls for job management

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { ApiResponse } from '@/types/api';
import {
  Job,
  CreateJobData,
  UpdateJobData,
  JobFilters,
} from '@/types/providers';

class JobService {
  /**
   * Create job
   * POST /api/jobs
   */
  async createJob(data: CreateJobData): Promise<ApiResponse<Job>> {
    return apiService.post<Job>(API_ENDPOINTS.JOBS.CREATE, data);
  }

  /**
   * Search jobs (public)
   * GET /api/jobs/search
   */
  async searchJobs(params?: {
    page?: number;
    limit?: number;
    search?: string;
    jobType?: string;
    location?: string;
    isRemote?: boolean;
    remoteType?: string;
    industry?: string;
    experienceMinYears?: number;
    experienceMaxYears?: number;
    salaryMin?: number;
    salaryMax?: number;
    salaryCurrency?: string;
    requiredSkills?: string[];
  }): Promise<ApiResponse<{ jobs: Job[]; total: number; page: number; limit: number; totalPages: number }>> {
    // Remove undefined values from params
    const cleanParams: any = {};
    if (params) {
      Object.keys(params).forEach(key => {
        const value = (params as any)[key];
        if (value !== undefined && value !== null && value !== '') {
          cleanParams[key] = value;
        }
      });
    }
    
    console.log('JobService.searchJobs - Calling API with params:', cleanParams);
    return apiService.get<{ jobs: Job[]; total: number; page: number; limit: number; totalPages: number }>(
      API_ENDPOINTS.JOBS.SEARCH,
      cleanParams
    );
  }

  /**
   * Get job by ID (public)
   * GET /api/jobs/:id
   */
  async getJob(jobId: string): Promise<ApiResponse<Job>> {
    return apiService.get<Job>(`${API_ENDPOINTS.JOBS.GET_BY_ID}/${jobId}`);
  }

  /**
   * Get company jobs
   * GET /api/jobs/company/:companyId
   */
  async getCompanyJobs(companyId: string, filters?: JobFilters): Promise<ApiResponse<{ jobs: Job[] }>> {
    const params: any = {};
    if (filters?.jobStatus) params.jobStatus = filters.jobStatus;
    if (filters?.jobType) params.jobType = filters.jobType;
    if (filters?.adminStatus) params.adminStatus = filters.adminStatus;
    
    return apiService.get<{ jobs: Job[] }>(`${API_ENDPOINTS.JOBS.GET_BY_COMPANY}/${companyId}`, params);
  }

  /**
   * Update job
   * PUT /api/jobs/:id
   */
  async updateJob(jobId: string, data: UpdateJobData): Promise<ApiResponse<Job>> {
    return apiService.put<Job>(`${API_ENDPOINTS.JOBS.UPDATE}/${jobId}`, data);
  }

  /**
   * Delete job
   * DELETE /api/jobs/:id
   */
  async deleteJob(jobId: string): Promise<ApiResponse<null>> {
    return apiService.delete<null>(`${API_ENDPOINTS.JOBS.DELETE}/${jobId}`);
  }

  /**
   * Save job (localStorage-based for now)
   * TODO: Implement backend API for saved jobs
   */
  async saveJob(jobId: string): Promise<ApiResponse<void>> {
    try {
      const savedJobs = this.getSavedJobsFromStorage();
      if (!savedJobs.includes(jobId)) {
        savedJobs.push(jobId);
        localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
      }
      return {
        success: true,
        message: 'Job saved successfully',
        data: undefined,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to save job',
        data: undefined,
      };
    }
  }

  /**
   * Remove saved job
   */
  async unsaveJob(jobId: string): Promise<ApiResponse<void>> {
    try {
      const savedJobs = this.getSavedJobsFromStorage();
      const filtered = savedJobs.filter(id => id !== jobId);
      localStorage.setItem('savedJobs', JSON.stringify(filtered));
      return {
        success: true,
        message: 'Job removed from saved',
        data: undefined,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to remove saved job',
        data: undefined,
      };
    }
  }

  /**
   * Get saved jobs
   * TODO: Implement backend API for saved jobs
   */
  async getSavedJobs(): Promise<ApiResponse<Job[]>> {
    try {
      const savedJobIds = this.getSavedJobsFromStorage();
      if (savedJobIds.length === 0) {
        return {
          success: true,
          message: 'No saved jobs',
          data: [],
        };
      }

      // Fetch each job by ID
      const jobPromises = savedJobIds.map(id => this.getJob(id));
      const results = await Promise.all(jobPromises);
      
      const jobs = results
        .filter(result => result.success && result.data)
        .map(result => result.data!);

      return {
        success: true,
        message: 'Saved jobs retrieved successfully',
        data: jobs,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to get saved jobs',
        data: [],
      };
    }
  }

  /**
   * Check if job is saved
   */
  isJobSaved(jobId: string): boolean {
    const savedJobs = this.getSavedJobsFromStorage();
    return savedJobs.includes(jobId);
  }

  /**
   * Get saved job IDs from localStorage
   */
  private getSavedJobsFromStorage(): string[] {
    try {
      const saved = localStorage.getItem('savedJobs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }
}

export const jobService = new JobService();

