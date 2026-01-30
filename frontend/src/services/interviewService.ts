// Interview Service - API calls for interview management

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { ApiResponse } from '@/types/api';
import {
  Interview,
  CreateInterviewData,
  UpdateInterviewData,
} from '@/types/providers';

class InterviewService {
  /**
   * Schedule interview
   * POST /api/interviews
   */
  async scheduleInterview(data: CreateInterviewData): Promise<ApiResponse<Interview>> {
    return apiService.post<Interview>(API_ENDPOINTS.INTERVIEWS.CREATE, data);
  }

  /**
   * Get interviews for an application
   * GET /api/interviews/application/:applicationId
   */
  async getInterviewsByApplication(applicationId: string): Promise<ApiResponse<Interview[]>> {
    return apiService.get<Interview[]>(`${API_ENDPOINTS.INTERVIEWS.GET_BY_APPLICATION}/${applicationId}`);
  }

  /**
   * Update interview
   * PUT /api/interviews/:id
   */
  async updateInterview(interviewId: string, data: UpdateInterviewData): Promise<ApiResponse<Interview>> {
    return apiService.put<Interview>(`${API_ENDPOINTS.INTERVIEWS.UPDATE}/${interviewId}`, data);
  }

  /**
   * Cancel interview
   * DELETE /api/interviews/:id
   */
  async cancelInterview(interviewId: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(`${API_ENDPOINTS.INTERVIEWS.DELETE}/${interviewId}`);
  }
}

export const interviewService = new InterviewService();


