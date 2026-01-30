// Seeker related types

import { BaseEntity } from './common';

/**
 * Seeker Profile - Extended profile for job seekers
 */
export interface SeekerProfile extends BaseEntity {
  userId: string;
  resumeUrl?: string;
  resumeText?: string;
  expectedSalaryMin?: number;
  expectedSalaryMax?: number;
  currency: string;
  currentLocation?: string;
  preferredLocations: string[];
  willingToRelocate: boolean;
  remotePreference: 'no' | 'yes' | 'hybrid';
  noticePeriodDays: number;
  profileStrength: number; // 0-100
  linkedinUrl?: string;
  portfolioUrl?: string;
  githubUrl?: string;
  availabilityStatus: 'available' | 'not_available' | 'actively_looking' | 'open_to_opportunities';
}

/**
 * Create Seeker Profile Data
 */
export interface CreateSeekerProfileData {
  userId: string;
  resumeUrl?: string;
  resumeText?: string;
  expectedSalaryMin?: number;
  expectedSalaryMax?: number;
  currency?: string;
  currentLocation?: string;
  preferredLocations?: string[];
  willingToRelocate?: boolean;
  remotePreference?: 'no' | 'yes' | 'hybrid';
  noticePeriodDays?: number;
  linkedinUrl?: string;
  portfolioUrl?: string;
  githubUrl?: string;
  availabilityStatus?: 'available' | 'not_available' | 'actively_looking' | 'open_to_opportunities';
}

/**
 * Update Seeker Profile Data
 */
export interface UpdateSeekerProfileData {
  resumeUrl?: string;
  resumeText?: string;
  expectedSalaryMin?: number;
  expectedSalaryMax?: number;
  currency?: string;
  currentLocation?: string;
  preferredLocations?: string[];
  willingToRelocate?: boolean;
  remotePreference?: 'no' | 'yes' | 'hybrid';
  noticePeriodDays?: number;
  profileStrength?: number;
  linkedinUrl?: string;
  portfolioUrl?: string;
  githubUrl?: string;
  availabilityStatus?: 'available' | 'not_available' | 'actively_looking' | 'open_to_opportunities';
}

/**
 * Seeker Skill - Skills of job seekers
 */
export interface SeekerSkill extends BaseEntity {
  id: string;
  seekerProfileId: string;
  skillName: string;
  skillLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  yearsOfExperience: number;
  isPrimary: boolean;
}

/**
 * Create Seeker Skill Data
 */
export interface CreateSeekerSkillData {
  seekerProfileId?: string; // Optional - will be set from userId in service
  skillName: string;
  skillLevel?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  yearsOfExperience?: number;
  isPrimary?: boolean;
}

/**
 * Update Seeker Skill Data
 */
export interface UpdateSeekerSkillData {
  skillName?: string;
  skillLevel?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  yearsOfExperience?: number;
  isPrimary?: boolean;
}

/**
 * Seeker Education - Education details of job seekers
 */
export interface SeekerEducation extends BaseEntity {
  id: string;
  seekerProfileId: string;
  degree: string;
  fieldOfStudy?: string;
  institutionName: string;
  institutionLocation?: string;
  startDate?: string;
  endDate?: string;
  isCurrent: boolean;
  gradeCgpa?: string;
  description?: string;
}

/**
 * Create Seeker Education Data
 */
export interface CreateSeekerEducationData {
  seekerProfileId?: string; // Optional - will be set from userId in service
  degree: string;
  fieldOfStudy?: string;
  institutionName: string;
  institutionLocation?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  gradeCgpa?: string;
  description?: string;
}

/**
 * Update Seeker Education Data
 */
export interface UpdateSeekerEducationData {
  degree?: string;
  fieldOfStudy?: string;
  institutionName?: string;
  institutionLocation?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  gradeCgpa?: string;
  description?: string;
}

/**
 * Seeker Experience - Work experience of job seekers
 */
export interface SeekerExperience extends BaseEntity {
  id: string;
  seekerProfileId: string;
  jobTitle: string;
  companyName: string;
  companyLocation?: string;
  employmentType: 'full_time' | 'part_time' | 'contract' | 'internship' | 'freelance';
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  description?: string;
  achievements?: string[];
  skillsUsed?: string[];
}

/**
 * Create Seeker Experience Data
 */
export interface CreateSeekerExperienceData {
  seekerProfileId?: string; // Optional - will be set from userId in service
  jobTitle: string;
  companyName: string;
  companyLocation?: string;
  employmentType?: 'full_time' | 'part_time' | 'contract' | 'internship' | 'freelance';
  startDate: string;
  endDate?: string;
  isCurrent?: boolean;
  description?: string;
  achievements?: string[];
  skillsUsed?: string[];
}

/**
 * Update Seeker Experience Data
 */
export interface UpdateSeekerExperienceData {
  jobTitle?: string;
  companyName?: string;
  companyLocation?: string;
  employmentType?: 'full_time' | 'part_time' | 'contract' | 'internship' | 'freelance';
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  description?: string;
  achievements?: string[];
  skillsUsed?: string[];
}

/**
 * Application Status Types
 */
export type ApplicationStatus = 
  | 'applied' 
  | 'viewed' 
  | 'shortlisted' 
  | 'rejected' 
  | 'accepted' 
  | 'interview_scheduled'
  | 'offer_sent'
  | 'offer_accepted'
  | 'offer_declined'
  | 'withdrawn';

/**
 * Seeker Job Application - Job application by seeker
 */
export interface SeekerJobApplication extends BaseEntity {
  id: string;
  jobId: string;
  seekerProfileId: string;
  applicationStatus: ApplicationStatus;
  screeningAnswers?: Record<string, any>;
  resumeUrl?: string;
  coverLetter?: string;
  internalRating?: number;
  internalNotes?: string;
  reviewedBy?: string;
  reviewedAt?: Date;
  appliedAt: Date;
  viewedAt?: Date;
  shortlistedAt?: Date;
  rejectedAt?: Date;
  rejectionReason?: string;
  // Additional fields from job and seeker for convenience
  jobTitle?: string;
  companyName?: string;
  seekerName?: string;
  seekerEmail?: string;
}

/**
 * Create Application Data
 */
export interface CreateApplicationData {
  jobId: string;
  seekerProfileId?: string; // Optional - will be set from userId in service
  coverLetter?: string;
  resumeUrl?: string;
  screeningAnswers?: Record<string, any>;
  appliedVia?: 'direct' | 'linkedin' | 'referral' | 'email';
  referralCode?: string;
}

/**
 * Job Alert - Saved search criteria for job seekers
 */
export interface JobAlert extends BaseEntity {
  id: string;
  seekerProfileId: string;
  alertName: string;
  keywords?: string;
  location?: string;
  jobType?: 'full_time' | 'part_time' | 'internship' | 'freelance' | 'contract';
  isRemote?: boolean;
  remoteType?: 'fully_remote' | 'hybrid' | 'on_site';
  industry?: string;
  experienceMinYears?: number;
  experienceMaxYears?: number;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  requiredSkills?: string[];
  isActive: boolean;
  frequency: 'daily' | 'weekly' | 'instant';
  lastSentAt?: Date;
  totalMatches: number;
}

/**
 * Create Job Alert Data
 */
export interface CreateJobAlertData {
  seekerProfileId?: string; // Optional - will be set from userId in service
  alertName: string;
  keywords?: string;
  location?: string;
  jobType?: 'full_time' | 'part_time' | 'internship' | 'freelance' | 'contract';
  isRemote?: boolean;
  remoteType?: 'fully_remote' | 'hybrid' | 'on_site';
  industry?: string;
  experienceMinYears?: number;
  experienceMaxYears?: number;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  requiredSkills?: string[];
  frequency?: 'daily' | 'weekly' | 'instant';
}

/**
 * Update Job Alert Data
 */
export interface UpdateJobAlertData {
  alertName?: string;
  keywords?: string;
  location?: string;
  jobType?: 'full_time' | 'part_time' | 'internship' | 'freelance' | 'contract';
  isRemote?: boolean;
  remoteType?: 'fully_remote' | 'hybrid' | 'on_site';
  industry?: string;
  experienceMinYears?: number;
  experienceMaxYears?: number;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  requiredSkills?: string[];
  isActive?: boolean;
  frequency?: 'daily' | 'weekly' | 'instant';
}
