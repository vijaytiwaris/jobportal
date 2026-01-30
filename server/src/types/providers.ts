// Provider related types

import { BaseEntity } from './common';

/**
 * Company - Extended profile for job providers
 */
export interface Company extends BaseEntity {
  userId: string;
  companyName: string;
  companySlug: string | null;
  logoUrl?: string;
  coverImageUrl?: string;
  description?: string;
  shortDescription?: string;
  industry?: string;
  companySize?: 'startup' | 'small' | 'medium' | 'large' | 'enterprise';
  teamSizeMin?: number;
  teamSizeMax?: number;
  websiteUrl?: string;
  foundedYear?: number;
  headquartersLocation?: string;
  officeLocations?: string[];
  isVerified: boolean;
  verifiedAt?: Date;
  verifiedBy?: string;
  subscriptionPlan: 'free' | 'premium' | 'enterprise';
  subscriptionExpiresAt?: Date;
  totalJobsPosted: number;
  totalApplicationsReceived: number;
  companyStatus: 'active' | 'suspended' | 'deleted';
}

/**
 * Create Company Data
 */
export interface CreateCompanyData {
  userId: string;
  companyName: string;
  companySlug?: string;
  logoUrl?: string;
  coverImageUrl?: string;
  description?: string;
  shortDescription?: string;
  industry?: string;
  companySize?: 'startup' | 'small' | 'medium' | 'large' | 'enterprise';
  teamSizeMin?: number;
  teamSizeMax?: number;
  websiteUrl?: string;
  foundedYear?: number;
  headquartersLocation?: string;
  officeLocations?: string[];
}

/**
 * Update Company Data
 */
export interface UpdateCompanyData {
  companyName?: string;
  companySlug?: string;
  logoUrl?: string;
  coverImageUrl?: string;
  description?: string;
  shortDescription?: string;
  industry?: string;
  companySize?: 'startup' | 'small' | 'medium' | 'large' | 'enterprise';
  teamSizeMin?: number;
  teamSizeMax?: number;
  websiteUrl?: string;
  foundedYear?: number;
  headquartersLocation?: string;
  officeLocations?: string[];
}

/**
 * Company Employee - Employees/recruiters associated with company
 */
export interface CompanyEmployee extends BaseEntity {
  companyId: string;
  userId: string;
  role: 'admin' | 'recruiter' | 'viewer';
  department?: string;
  isActive: boolean;
}

/**
 * Job Status Enum
 */
export type JobStatus = 'draft' | 'active' | 'paused' | 'closed' | 'expired' | 'rejected';

/**
 * Admin Status Enum
 */
export type AdminStatus = 'pending' | 'approved' | 'rejected';

/**
 * Job Type Enum
 */
export type JobType = 'full_time' | 'part_time' | 'internship' | 'freelance' | 'contract';

/**
 * Remote Type Enum
 */
export type RemoteType = 'fully_remote' | 'hybrid' | 'on_site';

/**
 * Salary Period Enum
 */
export type SalaryPeriod = 'per_year' | 'per_month' | 'per_hour' | 'per_project';

/**
 * Job - Job posting by companies
 */
export interface Job extends BaseEntity {
  companyId: string;
  companyName?: string; // From JOIN with companies table
  postedBy: string;
  jobTitle: string;
  jobSlug: string | null;
  jobDescription: string;
  shortDescription?: string;
  jobType: JobType;
  location?: string;
  isRemote: boolean;
  remoteType?: RemoteType;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency: string;
  salaryPeriod?: SalaryPeriod;
  salaryDisclosed: boolean;
  requiredSkills?: string[];
  preferredSkills?: string[];
  experienceMinYears: number;
  experienceMaxYears?: number;
  educationRequired?: string;
  industry?: string;
  department?: string;
  numberOfOpenings: number;
  applicationDeadline?: Date;
  isFeatured: boolean;
  isHighlighted: boolean;
  jobStatus: JobStatus;
  adminStatus: AdminStatus;
  adminReviewedBy?: string;
  adminReviewedAt?: Date;
  rejectionReason?: string;
  totalViews: number;
  totalApplications: number;
  totalShortlisted: number;
  postedAt?: Date;
  expiresAt?: Date;
}

/**
 * Create Job Data
 */
export interface CreateJobData {
  companyId: string;
  jobTitle: string;
  jobSlug?: string;
  jobDescription: string;
  shortDescription?: string;
  jobType: JobType;
  location?: string;
  isRemote?: boolean;
  remoteType?: RemoteType;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  salaryPeriod?: SalaryPeriod;
  salaryDisclosed?: boolean;
  requiredSkills?: string[];
  preferredSkills?: string[];
  experienceMinYears?: number;
  experienceMaxYears?: number;
  educationRequired?: string;
  industry?: string;
  department?: string;
  numberOfOpenings?: number;
  applicationDeadline?: string;
  isFeatured?: boolean;
  isHighlighted?: boolean;
  jobStatus?: JobStatus;
}

/**
 * Update Job Data
 */
/**
 * Admin Job Filters
 */
export interface AdminJobFilters {
  page?: number;
  limit?: number;
  search?: string;
  adminStatus?: AdminStatus;
  jobStatus?: JobStatus;
  companyId?: string;
  industry?: string;
}

export interface UpdateJobData {
  jobTitle?: string;
  jobSlug?: string;
  jobDescription?: string;
  shortDescription?: string;
  jobType?: JobType;
  location?: string;
  isRemote?: boolean;
  remoteType?: RemoteType;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  salaryPeriod?: SalaryPeriod;
  salaryDisclosed?: boolean;
  requiredSkills?: string[];
  preferredSkills?: string[];
  experienceMinYears?: number;
  experienceMaxYears?: number;
  educationRequired?: string;
  industry?: string;
  department?: string;
  numberOfOpenings?: number;
  applicationDeadline?: string;
  isFeatured?: boolean;
  isHighlighted?: boolean;
  jobStatus?: JobStatus;
  adminStatus?: AdminStatus;
  rejectionReason?: string;
}

/**
 * Job Filters for company jobs
 */
export interface JobFilters {
  jobStatus?: JobStatus;
  jobType?: JobType;
  adminStatus?: AdminStatus;
}

/**
 * Job Search Filters (public)
 */
export interface JobSearchFilters {
  search?: string;
  jobType?: JobType;
  location?: string;
  isRemote?: boolean;
  remoteType?: RemoteType;
  industry?: string;
  experienceMinYears?: number;
  experienceMaxYears?: number;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  requiredSkills?: string[];
  page?: number;
  limit?: number;
}

/**
 * Interview Type Enum
 */
export type InterviewType = 'video' | 'phone' | 'in_person' | 'online_test' | 'assessment';

/**
 * Interview Status Enum
 */
export type InterviewStatus = 'scheduled' | 'completed' | 'cancelled' | 'rescheduled' | 'no_show';

/**
 * Interview - Interview scheduling for job applications
 */
export interface Interview extends BaseEntity {
  id: string;
  applicationId: string;
  interviewType: InterviewType;
  interviewRound: number;
  scheduledAt: Date;
  durationMinutes: number;
  meetingLink?: string;
  meetingPassword?: string;
  location?: string;
  interviewerIds: string[];
  interviewStatus: InterviewStatus;
  feedback?: string;
  rating?: number;
  notes?: string;
  // Additional fields from joins
  jobTitle?: string;
  companyName?: string;
  seekerName?: string;
  seekerEmail?: string;
}

/**
 * Create Interview Data
 */
export interface CreateInterviewData {
  applicationId: string;
  interviewType: InterviewType;
  interviewRound?: number;
  scheduledAt: string; // ISO date string
  durationMinutes?: number;
  meetingLink?: string;
  meetingPassword?: string;
  location?: string;
  interviewerIds?: string[];
  notes?: string;
}

/**
 * Update Interview Data
 */
export interface UpdateInterviewData {
  interviewType?: InterviewType;
  interviewRound?: number;
  scheduledAt?: string; // ISO date string
  durationMinutes?: number;
  meetingLink?: string;
  meetingPassword?: string;
  location?: string;
  interviewerIds?: string[];
  interviewStatus?: InterviewStatus;
  feedback?: string;
  rating?: number;
  notes?: string;
}

