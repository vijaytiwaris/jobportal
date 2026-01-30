// Application Service - API calls for job applications

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { ApiResponse } from '@/types/api';
import { SeekerJobApplication, CreateApplicationData, ApplicationStatus } from '@/types/seekers';

class ApplicationService {
  /**
   * Apply to job
   * POST /api/applications
   */
  async applyToJob(jobId: string, data: Omit<CreateApplicationData, 'jobId'>): Promise<ApiResponse<SeekerJobApplication>> {
    return apiService.post<SeekerJobApplication>(API_ENDPOINTS.APPLICATIONS.CREATE, {
      ...data,
      jobId,
    });
  }

  /**
   * Get my applications
   * GET /api/applications/me
   */
  async getMyApplications(): Promise<ApiResponse<SeekerJobApplication[]>> {
    return apiService.get<SeekerJobApplication[]>(API_ENDPOINTS.APPLICATIONS.MY_APPLICATIONS);
  }

  /**
   * Get job applications (for company owner)
   * GET /api/applications/job/:jobId
   */
  async getJobApplications(jobId: string): Promise<ApiResponse<SeekerJobApplication[]>> {
    return apiService.get<SeekerJobApplication[]>(`${API_ENDPOINTS.APPLICATIONS.GET_BY_JOB}/${jobId}`);
  }

  /**
   * Update application status
   * PUT /api/applications/:id/status
   */
  async updateApplicationStatus(
    applicationId: string,
    status: ApplicationStatus,
    metadata?: {
      rejectionReason?: string;
      internalNotes?: string;
      internalRating?: number;
    }
  ): Promise<ApiResponse<SeekerJobApplication>> {
    return apiService.put<SeekerJobApplication>(
      `${API_ENDPOINTS.APPLICATIONS.UPDATE_STATUS}/${applicationId}/status`,
      {
        status,
        ...metadata,
      }
    );
  }
}

export const applicationService = new ApplicationService();

