/**
 * Job Model Layer
 * 
 * This module provides transformation functions between:
 * - Database Row Format (snake_case) ← Raw PostgreSQL results
 * - Application Type Format (camelCase) ← TypeScript interfaces
 * 
 * Architecture: Repository (Raw SQL) → Model (Transform) → Service/Business Logic
 */

import { Job, CreateJobData, UpdateJobData, JobType, JobStatus, AdminStatus, RemoteType, SalaryPeriod } from '@/types/providers';

/**
 * Database Row Type - matches PostgreSQL table structure (snake_case)
 */
export interface JobRow {
  id: string;
  company_id: string;
  posted_by: string;
  job_title: string;
  job_slug: string | null;
  job_description: string;
  short_description: string | null;
  job_type: string;
  location: string | null;
  is_remote: boolean;
  remote_type: string | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  salary_period: string | null;
  salary_disclosed: boolean;
  required_skills: string[] | null;
  preferred_skills: string[] | null;
  experience_min_years: number;
  experience_max_years: number | null;
  education_required: string | null;
  industry: string | null;
  department: string | null;
  number_of_openings: number;
  application_deadline: Date | null;
  is_featured: boolean;
  is_highlighted: boolean;
  job_status: string;
  admin_status: string;
  admin_reviewed_by: string | null;
  admin_reviewed_at: Date | null;
  rejection_reason: string | null;
  total_views: number;
  total_applications: number;
  total_shortlisted: number;
  posted_at: Date | null;
  expires_at: Date | null;
  created_at: Date;
  updated_at: Date;
  company_name?: string; // From JOIN with companies table
}

/**
 * Map database row (snake_case) to Job type (camelCase)
 */
export const mapRowToJob = (row: JobRow): Job => {
  return {
    id: row.id,
    companyId: row.company_id,
    postedBy: row.posted_by,
    jobTitle: row.job_title,
    jobSlug: row.job_slug || null,
    jobDescription: row.job_description,
    shortDescription: row.short_description || undefined,
    jobType: row.job_type as JobType,
    location: row.location || undefined,
    isRemote: row.is_remote || false,
    remoteType: (row.remote_type as RemoteType) || undefined,
    salaryMin: row.salary_min ? Number(row.salary_min) : undefined,
    salaryMax: row.salary_max ? Number(row.salary_max) : undefined,
    salaryCurrency: row.salary_currency || 'INR',
    salaryPeriod: (row.salary_period as SalaryPeriod) || undefined,
    salaryDisclosed: row.salary_disclosed !== undefined ? row.salary_disclosed : true,
    requiredSkills: row.required_skills || [],
    preferredSkills: row.preferred_skills || [],
    experienceMinYears: row.experience_min_years || 0,
    experienceMaxYears: row.experience_max_years ? Number(row.experience_max_years) : undefined,
    educationRequired: row.education_required || undefined,
    industry: row.industry || undefined,
    department: row.department || undefined,
    numberOfOpenings: row.number_of_openings || 1,
    applicationDeadline: row.application_deadline ? new Date(row.application_deadline) : undefined,
    isFeatured: row.is_featured || false,
    isHighlighted: row.is_highlighted || false,
    jobStatus: (row.job_status as JobStatus) || 'draft',
    adminStatus: (row.admin_status as AdminStatus) || 'pending',
    adminReviewedBy: row.admin_reviewed_by || undefined,
    adminReviewedAt: row.admin_reviewed_at ? new Date(row.admin_reviewed_at) : undefined,
    rejectionReason: row.rejection_reason || undefined,
    totalViews: row.total_views || 0,
    totalApplications: row.total_applications || 0,
    totalShortlisted: row.total_shortlisted || 0,
    postedAt: row.posted_at ? new Date(row.posted_at) : undefined,
    expiresAt: row.expires_at ? new Date(row.expires_at) : undefined,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
};

/**
 * Map multiple database rows to Job types
 */
export const mapRowsToJobs = (rows: JobRow[]): Job[] => {
  return rows.map(mapRowToJob);
};

/**
 * Map CreateJobData to database row format (for INSERT)
 */
export const mapCreateJobDataToRow = (data: CreateJobData, postedBy: string): Partial<JobRow> => {
  return {
    company_id: data.companyId,
    posted_by: postedBy,
    job_title: data.jobTitle,
    job_slug: data.jobSlug || undefined,
    job_description: data.jobDescription,
    short_description: data.shortDescription || undefined,
    job_type: data.jobType,
    location: data.location || undefined,
    is_remote: data.isRemote !== undefined ? data.isRemote : false,
    remote_type: data.remoteType || undefined,
    salary_min: data.salaryMin || undefined,
    salary_max: data.salaryMax || undefined,
    salary_currency: data.salaryCurrency || 'INR',
    salary_period: data.salaryPeriod || undefined,
    salary_disclosed: data.salaryDisclosed !== undefined ? data.salaryDisclosed : true,
    required_skills: data.requiredSkills || undefined,
    preferred_skills: data.preferredSkills || undefined,
    experience_min_years: data.experienceMinYears || 0,
    experience_max_years: data.experienceMaxYears || undefined,
    education_required: data.educationRequired || undefined,
    industry: data.industry || undefined,
    department: data.department || undefined,
    number_of_openings: data.numberOfOpenings || 1,
    application_deadline: data.applicationDeadline ? new Date(data.applicationDeadline) : undefined,
    is_featured: data.isFeatured || false,
    is_highlighted: data.isHighlighted || false,
    job_status: data.jobStatus || 'draft',
    admin_status: 'pending', // Always set to pending for new jobs
  };
};

/**
 * Map UpdateJobData to database row format (for UPDATE)
 */
export const mapUpdateJobDataToRow = (data: UpdateJobData): Partial<JobRow> => {
  const row: Partial<JobRow> = {};
  
  if (data.jobTitle !== undefined) row.job_title = data.jobTitle;
  if (data.jobSlug !== undefined) row.job_slug = data.jobSlug;
  if (data.jobDescription !== undefined) row.job_description = data.jobDescription;
  if (data.shortDescription !== undefined) row.short_description = data.shortDescription;
  if (data.jobType !== undefined) row.job_type = data.jobType;
  if (data.location !== undefined) row.location = data.location;
  if (data.isRemote !== undefined) row.is_remote = data.isRemote;
  if (data.remoteType !== undefined) row.remote_type = data.remoteType;
  if (data.salaryMin !== undefined) row.salary_min = data.salaryMin;
  if (data.salaryMax !== undefined) row.salary_max = data.salaryMax;
  if (data.salaryCurrency !== undefined) row.salary_currency = data.salaryCurrency;
  if (data.salaryPeriod !== undefined) row.salary_period = data.salaryPeriod;
  if (data.salaryDisclosed !== undefined) row.salary_disclosed = data.salaryDisclosed;
  if (data.requiredSkills !== undefined) row.required_skills = data.requiredSkills;
  if (data.preferredSkills !== undefined) row.preferred_skills = data.preferredSkills;
  if (data.experienceMinYears !== undefined) row.experience_min_years = data.experienceMinYears;
  if (data.experienceMaxYears !== undefined) row.experience_max_years = data.experienceMaxYears;
  if (data.educationRequired !== undefined) row.education_required = data.educationRequired;
  if (data.industry !== undefined) row.industry = data.industry;
  if (data.department !== undefined) row.department = data.department;
  if (data.numberOfOpenings !== undefined) row.number_of_openings = data.numberOfOpenings;
  if (data.applicationDeadline !== undefined) {
    row.application_deadline = data.applicationDeadline ? new Date(data.applicationDeadline) : null;
  }
  if (data.isFeatured !== undefined) row.is_featured = data.isFeatured;
  if (data.isHighlighted !== undefined) row.is_highlighted = data.isHighlighted;
  if (data.jobStatus !== undefined) row.job_status = data.jobStatus;
  if (data.adminStatus !== undefined) row.admin_status = data.adminStatus;
  if (data.rejectionReason !== undefined) row.rejection_reason = data.rejectionReason || null;
  
  return row;
};

