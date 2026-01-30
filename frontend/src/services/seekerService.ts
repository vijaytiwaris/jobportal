// Seeker Service - API calls for seeker profile and skills

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { ApiResponse } from '@/types/api';
import {
  SeekerProfile,
  CreateSeekerProfileData,
  UpdateSeekerProfileData,
  SeekerSkill,
  CreateSeekerSkillData,
  UpdateSeekerSkillData,
  SeekerEducation,
  CreateSeekerEducationData,
  UpdateSeekerEducationData,
  SeekerExperience,
  CreateSeekerExperienceData,
  UpdateSeekerExperienceData,
} from '@/types/seekers';

class SeekerService {
  /**
   * Get seeker profile
   */
  async getProfile(): Promise<ApiResponse<SeekerProfile>> {
    return apiService.get<SeekerProfile>(API_ENDPOINTS.SEEKERS.PROFILE);
  }

  /**
   * Create seeker profile
   */
  async createProfile(data: CreateSeekerProfileData): Promise<ApiResponse<SeekerProfile>> {
    return apiService.post<SeekerProfile>(API_ENDPOINTS.SEEKERS.PROFILE, data);
  }

  /**
   * Update seeker profile
   */
  async updateProfile(data: UpdateSeekerProfileData): Promise<ApiResponse<SeekerProfile>> {
    return apiService.put<SeekerProfile>(API_ENDPOINTS.SEEKERS.PROFILE, data);
  }

  /**
   * Get all skills for current user
   */
  async getSkills(): Promise<ApiResponse<SeekerSkill[]>> {
    return apiService.get<SeekerSkill[]>(API_ENDPOINTS.SEEKERS.SKILLS);
  }

  /**
   * Add a new skill
   */
  async addSkill(data: CreateSeekerSkillData): Promise<ApiResponse<SeekerSkill>> {
    return apiService.post<SeekerSkill>(API_ENDPOINTS.SEEKERS.SKILLS, data);
  }

  /**
   * Update a skill
   */
  async updateSkill(id: string, data: UpdateSeekerSkillData): Promise<ApiResponse<SeekerSkill>> {
    return apiService.put<SeekerSkill>(`${API_ENDPOINTS.SEEKERS.SKILLS}/${id}`, data);
  }

  /**
   * Delete a skill
   */
  async deleteSkill(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(`${API_ENDPOINTS.SEEKERS.SKILLS}/${id}`);
  }

  /**
   * Get all education entries for current user
   */
  async getEducation(): Promise<ApiResponse<SeekerEducation[]>> {
    return apiService.get<SeekerEducation[]>(API_ENDPOINTS.SEEKERS.EDUCATION);
  }

  /**
   * Add a new education entry
   */
  async addEducation(data: CreateSeekerEducationData): Promise<ApiResponse<SeekerEducation>> {
    return apiService.post<SeekerEducation>(API_ENDPOINTS.SEEKERS.EDUCATION, data);
  }

  /**
   * Update an education entry
   */
  async updateEducation(id: string, data: UpdateSeekerEducationData): Promise<ApiResponse<SeekerEducation>> {
    return apiService.put<SeekerEducation>(`${API_ENDPOINTS.SEEKERS.EDUCATION}/${id}`, data);
  }

  /**
   * Delete an education entry
   */
  async deleteEducation(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(`${API_ENDPOINTS.SEEKERS.EDUCATION}/${id}`);
  }

  /**
   * Get all experience entries for current user
   */
  async getExperience(): Promise<ApiResponse<SeekerExperience[]>> {
    return apiService.get<SeekerExperience[]>(API_ENDPOINTS.SEEKERS.EXPERIENCE);
  }

  /**
   * Add a new experience entry
   */
  async addExperience(data: CreateSeekerExperienceData): Promise<ApiResponse<SeekerExperience>> {
    return apiService.post<SeekerExperience>(API_ENDPOINTS.SEEKERS.EXPERIENCE, data);
  }

  /**
   * Update an experience entry
   */
  async updateExperience(id: string, data: UpdateSeekerExperienceData): Promise<ApiResponse<SeekerExperience>> {
    return apiService.put<SeekerExperience>(`${API_ENDPOINTS.SEEKERS.EXPERIENCE}/${id}`, data);
  }

  /**
   * Delete an experience entry
   */
  async deleteExperience(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(`${API_ENDPOINTS.SEEKERS.EXPERIENCE}/${id}`);
  }
}

export const seekerService = new SeekerService();

