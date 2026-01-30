// Job Alert Service - API calls for job alert management

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { ApiResponse } from '@/types/api';
import {
  JobAlert,
  CreateJobAlertData,
  UpdateJobAlertData,
} from '@/types/seekers';

class JobAlertService {
  /**
   * Create job alert
   * POST /api/seekers/alerts
   */
  async createAlert(data: CreateJobAlertData): Promise<ApiResponse<JobAlert>> {
    return apiService.post<JobAlert>(API_ENDPOINTS.SEEKERS.ALERTS, data);
  }

  /**
   * Get all job alerts for current user
   * GET /api/seekers/alerts
   */
  async getAlerts(): Promise<ApiResponse<JobAlert[]>> {
    return apiService.get<JobAlert[]>(API_ENDPOINTS.SEEKERS.ALERTS);
  }

  /**
   * Update job alert
   * PUT /api/seekers/alerts/:id
   */
  async updateAlert(alertId: string, data: UpdateJobAlertData): Promise<ApiResponse<JobAlert>> {
    return apiService.put<JobAlert>(`${API_ENDPOINTS.SEEKERS.ALERTS}/${alertId}`, data);
  }

  /**
   * Delete job alert
   * DELETE /api/seekers/alerts/:id
   */
  async deleteAlert(alertId: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(`${API_ENDPOINTS.SEEKERS.ALERTS}/${alertId}`);
  }
}

export const jobAlertService = new JobAlertService();


