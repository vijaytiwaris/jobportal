// Admin Service - Frontend API calls for admin operations

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { ApiResponse } from '@/types/api';
import { Job } from '@/types/providers';

interface AdminJobFilters {
  page?: number;
  limit?: number;
  search?: string;
  adminStatus?: 'pending' | 'approved' | 'rejected';
  jobStatus?: string;
  companyId?: string;
  industry?: string;
}

interface PendingJobsResponse {
  jobs: Job[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

class AdminService {
  /**
   * Get pending jobs for moderation
   * GET /api/admin/jobs/pending
   */
  async getPendingJobs(filters?: AdminJobFilters): Promise<ApiResponse<PendingJobsResponse>> {
    const params = new URLSearchParams();
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.search) params.append('search', filters.search);
    if (filters?.adminStatus) params.append('adminStatus', filters.adminStatus);
    if (filters?.jobStatus) params.append('jobStatus', filters.jobStatus);
    if (filters?.companyId) params.append('companyId', filters.companyId);
    if (filters?.industry) params.append('industry', filters.industry);

    const queryString = params.toString();
    const url = queryString 
      ? `${API_ENDPOINTS.ADMIN.JOBS_PENDING}?${queryString}`
      : API_ENDPOINTS.ADMIN.JOBS_PENDING;

    return apiService.get(url);
  }

  /**
   * Approve a job
   * PUT /api/admin/jobs/:id/approve
   */
  async approveJob(jobId: string): Promise<ApiResponse<Job>> {
    return apiService.put(`${API_ENDPOINTS.ADMIN.JOBS_APPROVE}/${jobId}/approve`, {});
  }

  /**
   * Reject a job
   * PUT /api/admin/jobs/:id/reject
   */
  async rejectJob(jobId: string, reason: string): Promise<ApiResponse<Job>> {
    return apiService.put(`${API_ENDPOINTS.ADMIN.JOBS_REJECT}/${jobId}/reject`, { reason });
  }

  /**
   * Get job counts by admin status
   * GET /api/admin/jobs/counts
   */
  async getJobCounts(): Promise<ApiResponse<{ all: number; pending: number; approved: number; rejected: number }>> {
    return apiService.get(API_ENDPOINTS.ADMIN.JOBS_COUNTS);
  }

  /**
   * Get dashboard statistics
   * GET /api/admin/dashboard/stats
   */
  async getDashboardStats(): Promise<ApiResponse<{
    users: { total: number; seekers: number; providers: number; admins: number };
    jobs: { total: number; pending: number };
    applications: { total: number };
  }>> {
    return apiService.get(API_ENDPOINTS.ADMIN.DASHBOARD_STATS);
  }
}

export const adminService = new AdminService();
