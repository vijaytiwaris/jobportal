// Seeker Profile Service

import { seekerProfileRepository } from '@/repositories/seekerProfileRepository';
import { seekerSkillsRepository } from '@/repositories/seekerSkillsRepository';
import { seekerEducationRepository } from '@/repositories/seekerEducationRepository';
import { seekerExperienceRepository } from '@/repositories/seekerExperienceRepository';
import { query } from '@/config/database';
import { 
  CreateSeekerProfileData, 
  UpdateSeekerProfileData, 
  SeekerProfile,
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
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class SeekerProfileService {
  /**
   * Get seeker profile by user ID
   */
  async getProfile(userId: string): Promise<SeekerProfile> {
    try {
      const profile = await seekerProfileRepository.getByUserId(userId);
      
      if (!profile) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker profile not found',
        };
      }

      return profile;
    } catch (error: any) {
      logger.error('Get seeker profile error:', error);
      throw error;
    }
  }

  /**
   * Create seeker profile
   */
  async createProfile(userId: string, data: CreateSeekerProfileData): Promise<SeekerProfile> {
    try {
      // Check if profile already exists
      const existing = await seekerProfileRepository.getByUserId(userId);
      if (existing) {
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'Seeker profile already exists',
        };
      }

      // Create profile with user ID
      const profileData: CreateSeekerProfileData = {
        ...data,
        userId,
      };

      const profile = await seekerProfileRepository.create(profileData);

      // Calculate and update profile strength
      const profileStrength = await this.calculateProfileStrength(userId);
      await seekerProfileRepository.update(userId, { profileStrength });

      return await this.getProfile(userId);
    } catch (error: any) {
      logger.error('Create seeker profile error:', error);
      throw error;
    }
  }

  /**
   * Update seeker profile
   */
  async updateProfile(userId: string, data: UpdateSeekerProfileData): Promise<SeekerProfile> {
    try {
      // Check if profile exists
      const existing = await seekerProfileRepository.getByUserId(userId);
      if (!existing) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker profile not found. Please create profile first.',
        };
      }

      // Update profile
      const updatedProfile = await seekerProfileRepository.update(userId, data);

      // Recalculate profile strength if relevant fields were updated
      if (
        data.resumeUrl !== undefined ||
        data.linkedinUrl !== undefined ||
        data.portfolioUrl !== undefined ||
        data.githubUrl !== undefined ||
        data.currentLocation !== undefined ||
        data.expectedSalaryMin !== undefined ||
        data.expectedSalaryMax !== undefined
      ) {
        const profileStrength = await this.calculateProfileStrength(userId);
        return await seekerProfileRepository.update(userId, { profileStrength });
      }

      return updatedProfile;
    } catch (error: any) {
      logger.error('Update seeker profile error:', error);
      throw error;
    }
  }

  /**
   * Calculate profile strength (0-100)
   * Based on:
   * - Resume uploaded: +20
   * - Skills added: +15 (max 3 skills)
   * - Education added: +15 (at least 1)
   * - Experience added: +20 (at least 1)
   * - Expected salary set: +10
   * - Location set: +10
   * - LinkedIn/Portfolio/Github: +10 (any one)
   */
  async calculateProfileStrength(userId: string): Promise<number> {
    try {
      let strength = 0;

      // Get profile
      const profile = await seekerProfileRepository.getByUserId(userId);
      if (!profile) {
        return 0;
      }

      // Resume uploaded: +20
      if (profile.resumeUrl) {
        strength += 20;
      }

      // Skills added: +15 (max 3 skills)
      const skillsResult = await query(
        `SELECT COUNT(*) as count FROM seekers.seekers_skills 
         WHERE seeker_profile_id = (SELECT id FROM seekers.seekers_profile WHERE user_id = $1)`,
        [userId]
      );
      const skillsCount = parseInt(skillsResult.rows[0]?.count || '0', 10);
      if (skillsCount > 0) {
        strength += Math.min(skillsCount, 3) * 5; // 5 points per skill, max 15
      }

      // Education added: +15 (at least 1)
      const educationResult = await query(
        `SELECT COUNT(*) as count FROM seekers.seekers_education 
         WHERE seeker_profile_id = (SELECT id FROM seekers.seekers_profile WHERE user_id = $1)`,
        [userId]
      );
      const educationCount = parseInt(educationResult.rows[0]?.count || '0', 10);
      if (educationCount > 0) {
        strength += 15;
      }

      // Experience added: +20 (at least 1)
      const experienceResult = await query(
        `SELECT COUNT(*) as count FROM seekers.seekers_experience 
         WHERE seeker_profile_id = (SELECT id FROM seekers.seekers_profile WHERE user_id = $1)`,
        [userId]
      );
      const experienceCount = parseInt(experienceResult.rows[0]?.count || '0', 10);
      if (experienceCount > 0) {
        strength += 20;
      }

      // Expected salary set: +10
      if (profile.expectedSalaryMin || profile.expectedSalaryMax) {
        strength += 10;
      }

      // Location set: +10
      if (profile.currentLocation) {
        strength += 10;
      }

      // LinkedIn/Portfolio/Github: +10 (any one)
      if (profile.linkedinUrl || profile.portfolioUrl || profile.githubUrl) {
        strength += 10;
      }

      // Ensure strength is between 0 and 100
      return Math.min(Math.max(strength, 0), 100);
    } catch (error: any) {
      logger.error('Calculate profile strength error:', error);
      return 0;
    }
  }

  /**
   * Get skills for a user
   */
  async getSkills(userId: string): Promise<SeekerSkill[]> {
    try {
      // First get the profile to get profile ID
      const profile = await seekerProfileRepository.getByUserId(userId);
      if (!profile) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker profile not found',
        };
      }

      // Get profile ID from the profile (we need to query to get the actual ID)
      const profileResult = await query(
        `SELECT id FROM seekers.seekers_profile WHERE user_id = $1`,
        [userId]
      );

      if (profileResult.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker profile not found',
        };
      }

      const profileId = profileResult.rows[0].id;
      return await seekerSkillsRepository.getByProfileId(profileId);
    } catch (error: any) {
      logger.error('Get seeker skills error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get seeker skills',
      };
    }
  }

  /**
   * Add a skill for a user
   */
  async addSkill(userId: string, skillData: CreateSeekerSkillData): Promise<SeekerSkill> {
    try {
      // Get profile ID from user ID
      const profileResult = await query(
        `SELECT id FROM seekers.seekers_profile WHERE user_id = $1`,
        [userId]
      );

      if (profileResult.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker profile not found',
        };
      }

      const profileId = profileResult.rows[0].id;

      // Create skill
      const skill = await seekerSkillsRepository.create({
        ...skillData,
        seekerProfileId: profileId,
      });

      // Update profile strength
      const profileStrength = await this.calculateProfileStrength(userId);
      await seekerProfileRepository.update(userId, { profileStrength });

      return skill;
    } catch (error: any) {
      logger.error('Add seeker skill error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to add seeker skill',
      };
    }
  }

  /**
   * Update a skill for a user
   */
  async updateSkill(userId: string, skillId: string, data: UpdateSeekerSkillData): Promise<SeekerSkill> {
    try {
      // Verify the skill belongs to the user
      const profileResult = await query(
        `SELECT id FROM seekers.seekers_profile WHERE user_id = $1`,
        [userId]
      );

      if (profileResult.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker profile not found',
        };
      }

      const profileId = profileResult.rows[0].id;

      // Verify skill belongs to this profile
      const skill = await seekerSkillsRepository.getById(skillId);
      if (!skill || skill.seekerProfileId !== profileId) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker skill not found',
        };
      }

      // Update skill
      const updatedSkill = await seekerSkillsRepository.update(skillId, data);

      // Update profile strength
      const profileStrength = await this.calculateProfileStrength(userId);
      await seekerProfileRepository.update(userId, { profileStrength });

      return updatedSkill;
    } catch (error: any) {
      logger.error('Update seeker skill error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update seeker skill',
      };
    }
  }

  /**
   * Delete a skill for a user
   */
  async deleteSkill(userId: string, skillId: string): Promise<void> {
    try {
      // Verify the skill belongs to the user
      const profileResult = await query(
        `SELECT id FROM seekers.seekers_profile WHERE user_id = $1`,
        [userId]
      );

      if (profileResult.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker profile not found',
        };
      }

      const profileId = profileResult.rows[0].id;

      // Verify skill belongs to this profile
      const skill = await seekerSkillsRepository.getById(skillId);
      if (!skill || skill.seekerProfileId !== profileId) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker skill not found',
        };
      }

      // Delete skill
      await seekerSkillsRepository.delete(skillId);

      // Update profile strength
      const profileStrength = await this.calculateProfileStrength(userId);
      await seekerProfileRepository.update(userId, { profileStrength });
    } catch (error: any) {
      logger.error('Delete seeker skill error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete seeker skill',
      };
    }
  }

  /**
   * Get education entries for a user
   */
  async getEducation(userId: string): Promise<SeekerEducation[]> {
    try {
      // Get profile ID from user ID
      const profileResult = await query(
        `SELECT id FROM seekers.seekers_profile WHERE user_id = $1`,
        [userId]
      );

      if (profileResult.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker profile not found',
        };
      }

      const profileId = profileResult.rows[0].id;
      return await seekerEducationRepository.getByProfileId(profileId);
    } catch (error: any) {
      logger.error('Get seeker education error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get seeker education',
      };
    }
  }

  /**
   * Add an education entry for a user
   */
  async addEducation(userId: string, educationData: CreateSeekerEducationData): Promise<SeekerEducation> {
    try {
      // Get profile ID from user ID
      const profileResult = await query(
        `SELECT id FROM seekers.seekers_profile WHERE user_id = $1`,
        [userId]
      );

      if (profileResult.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker profile not found',
        };
      }

      const profileId = profileResult.rows[0].id;

      // Create education entry
      const education = await seekerEducationRepository.create({
        ...educationData,
        seekerProfileId: profileId,
      });

      // Update profile strength
      const profileStrength = await this.calculateProfileStrength(userId);
      await seekerProfileRepository.update(userId, { profileStrength });

      return education;
    } catch (error: any) {
      logger.error('Add seeker education error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to add seeker education',
      };
    }
  }

  /**
   * Update an education entry for a user
   */
  async updateEducation(userId: string, educationId: string, data: UpdateSeekerEducationData): Promise<SeekerEducation> {
    try {
      // Verify the education belongs to the user
      const profileResult = await query(
        `SELECT id FROM seekers.seekers_profile WHERE user_id = $1`,
        [userId]
      );

      if (profileResult.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker profile not found',
        };
      }

      const profileId = profileResult.rows[0].id;

      // Verify education belongs to this profile
      const education = await seekerEducationRepository.getById(educationId);
      if (!education || education.seekerProfileId !== profileId) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker education not found',
        };
      }

      // Update education
      const updatedEducation = await seekerEducationRepository.update(educationId, data);

      // Update profile strength
      const profileStrength = await this.calculateProfileStrength(userId);
      await seekerProfileRepository.update(userId, { profileStrength });

      return updatedEducation;
    } catch (error: any) {
      logger.error('Update seeker education error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update seeker education',
      };
    }
  }

  /**
   * Delete an education entry for a user
   */
  async deleteEducation(userId: string, educationId: string): Promise<void> {
    try {
      // Verify the education belongs to the user
      const profileResult = await query(
        `SELECT id FROM seekers.seekers_profile WHERE user_id = $1`,
        [userId]
      );

      if (profileResult.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker profile not found',
        };
      }

      const profileId = profileResult.rows[0].id;

      // Verify education belongs to this profile
      const education = await seekerEducationRepository.getById(educationId);
      if (!education || education.seekerProfileId !== profileId) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker education not found',
        };
      }

      // Delete education
      await seekerEducationRepository.delete(educationId);

      // Update profile strength
      const profileStrength = await this.calculateProfileStrength(userId);
      await seekerProfileRepository.update(userId, { profileStrength });
    } catch (error: any) {
      logger.error('Delete seeker education error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete seeker education',
      };
    }
  }

  /**
   * Get experience entries for a user
   */
  async getExperience(userId: string): Promise<SeekerExperience[]> {
    try {
      // Get profile ID from user ID
      const profileResult = await query(
        `SELECT id FROM seekers.seekers_profile WHERE user_id = $1`,
        [userId]
      );

      if (profileResult.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker profile not found',
        };
      }

      const profileId = profileResult.rows[0].id;
      return await seekerExperienceRepository.getByProfileId(profileId);
    } catch (error: any) {
      logger.error('Get seeker experience error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get seeker experience',
      };
    }
  }

  /**
   * Add an experience entry for a user
   */
  async addExperience(userId: string, experienceData: CreateSeekerExperienceData): Promise<SeekerExperience> {
    try {
      // Get profile ID from user ID
      const profileResult = await query(
        `SELECT id FROM seekers.seekers_profile WHERE user_id = $1`,
        [userId]
      );

      if (profileResult.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker profile not found',
        };
      }

      const profileId = profileResult.rows[0].id;

      // Create experience entry
      const experience = await seekerExperienceRepository.create({
        ...experienceData,
        seekerProfileId: profileId,
      });

      // Update profile strength
      const profileStrength = await this.calculateProfileStrength(userId);
      await seekerProfileRepository.update(userId, { profileStrength });

      return experience;
    } catch (error: any) {
      logger.error('Add seeker experience error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to add seeker experience',
      };
    }
  }

  /**
   * Update an experience entry for a user
   */
  async updateExperience(userId: string, experienceId: string, data: UpdateSeekerExperienceData): Promise<SeekerExperience> {
    try {
      // Verify the experience belongs to the user
      const profileResult = await query(
        `SELECT id FROM seekers.seekers_profile WHERE user_id = $1`,
        [userId]
      );

      if (profileResult.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker profile not found',
        };
      }

      const profileId = profileResult.rows[0].id;

      // Verify experience belongs to this profile
      const experience = await seekerExperienceRepository.getById(experienceId);
      if (!experience || experience.seekerProfileId !== profileId) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker experience not found',
        };
      }

      // Update experience
      const updatedExperience = await seekerExperienceRepository.update(experienceId, data);

      // Update profile strength
      const profileStrength = await this.calculateProfileStrength(userId);
      await seekerProfileRepository.update(userId, { profileStrength });

      return updatedExperience;
    } catch (error: any) {
      logger.error('Update seeker experience error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update seeker experience',
      };
    }
  }

  /**
   * Delete an experience entry for a user
   */
  async deleteExperience(userId: string, experienceId: string): Promise<void> {
    try {
      // Verify the experience belongs to the user
      const profileResult = await query(
        `SELECT id FROM seekers.seekers_profile WHERE user_id = $1`,
        [userId]
      );

      if (profileResult.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker profile not found',
        };
      }

      const profileId = profileResult.rows[0].id;

      // Verify experience belongs to this profile
      const experience = await seekerExperienceRepository.getById(experienceId);
      if (!experience || experience.seekerProfileId !== profileId) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Seeker experience not found',
        };
      }

      // Delete experience
      await seekerExperienceRepository.delete(experienceId);

      // Update profile strength
      const profileStrength = await this.calculateProfileStrength(userId);
      await seekerProfileRepository.update(userId, { profileStrength });
    } catch (error: any) {
      logger.error('Delete seeker experience error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete seeker experience',
      };
    }
  }
}

export const seekerProfileService = new SeekerProfileService();


