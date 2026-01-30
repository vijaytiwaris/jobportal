// Provider related types

export interface Company {
  id: string;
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
  verifiedAt?: string;
  verifiedBy?: string;
  subscriptionPlan: 'free' | 'premium' | 'enterprise';
  subscriptionExpiresAt?: string;
  totalJobsPosted: number;
  totalApplicationsReceived: number;
  companyStatus: 'active' | 'suspended' | 'deleted';
  createdAt: string;
  updatedAt: string;
}

export interface CreateCompanyData {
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

// Job related types
export type JobStatus = 'draft' | 'active' | 'paused' | 'closed' | 'expired' | 'rejected';
export type AdminStatus = 'pending' | 'approved' | 'rejected';
export type JobType = 'full_time' | 'part_time' | 'internship' | 'freelance' | 'contract';
export type RemoteType = 'fully_remote' | 'hybrid' | 'on_site';
export type SalaryPeriod = 'per_year' | 'per_month' | 'per_hour' | 'per_project';

export interface Job {
  id: string;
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
  applicationDeadline?: string;
  isFeatured: boolean;
  isHighlighted: boolean;
  jobStatus: JobStatus;
  adminStatus: AdminStatus;
  adminReviewedBy?: string;
  adminReviewedAt?: string;
  rejectionReason?: string;
  totalViews: number;
  totalApplications: number;
  totalShortlisted: number;
  postedAt?: string;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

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
}

export interface JobFilters {
  jobStatus?: JobStatus;
  jobType?: JobType;
  adminStatus?: AdminStatus;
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
export interface Interview {
  id: string;
  applicationId: string;
  interviewType: InterviewType;
  interviewRound: number;
  scheduledAt: string | Date;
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
  createdAt: string;
  updatedAt: string;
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

