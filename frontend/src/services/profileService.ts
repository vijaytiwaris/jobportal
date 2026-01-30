// Profile service for fetching profile strength

import { apiRequest } from '@/utils/api';
import { API_ENDPOINTS } from '@/constants/api';
import { ApiResponse } from '@/types/api';

export interface ProfileStrengthResponse {
  strength: number;
  percentage: number;
}

class ProfileService {
  /**
   * Get seeker profile strength (completion percentage)
   * GET /api/seekers/profile/strength
   */
  async getSeekerProfileStrength(): Promise<ApiResponse<ProfileStrengthResponse>> {
    return apiRequest<ProfileStrengthResponse>({
      method: 'GET',
      url: API_ENDPOINTS.SEEKERS.PROFILE_STRENGTH,
    });
  }

  /**
   * Get provider profile strength (completion percentage)
   * GET /api/providers/profile/strength
   */
  async getProviderProfileStrength(): Promise<ApiResponse<ProfileStrengthResponse>> {
    return apiRequest<ProfileStrengthResponse>({
      method: 'GET',
      url: API_ENDPOINTS.PROVIDERS.PROFILE_STRENGTH,
    });
  }
}

export const profileService = new ProfileService();






