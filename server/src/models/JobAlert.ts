/**
 * Job Alert Model Layer
 * 
 * This module provides transformation functions between:
 * - Database Row Format (snake_case) ← Raw PostgreSQL results
 * - Application Type Format (camelCase) ← TypeScript interfaces
 * 
 * Architecture: Repository (Raw SQL) → Model (Transform) → Service/Business Logic
 */

import { JobAlert, CreateJobAlertData, UpdateJobAlertData } from '@/types/seekers';

/**
 * Database Row Type - matches PostgreSQL table structure (snake_case)
 */
export interface JobAlertRow {
  id: string;
  seeker_profile_id: string;
  alert_name: string;
  keywords: string[] | null; // Array in DB
  locations: string[] | null; // Array in DB
  job_types: string[] | null; // Array in DB
  industries: string[] | null; // Array in DB
  salary_min: number | null;
  salary_max: number | null;
  remote_only: boolean | null;
  is_active: boolean;
  frequency: string;
  email_notifications: boolean;
  sms_notifications: boolean;
  last_sent_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

/**
 * Map database row (snake_case) to JobAlert type (camelCase)
 */
export const mapRowToJobAlert = (row: JobAlertRow): JobAlert => {
  // Convert arrays to single values (take first element or join)
  const keywords = row.keywords && row.keywords.length > 0 ? row.keywords.join(' ') : undefined;
  const location = row.locations && row.locations.length > 0 ? row.locations[0] : undefined;
  const jobType = row.job_types && row.job_types.length > 0 ? (row.job_types[0] as any) : undefined;
  const industry = row.industries && row.industries.length > 0 ? row.industries[0] : undefined;
  
  return {
    id: row.id,
    seekerProfileId: row.seeker_profile_id,
    alertName: row.alert_name,
    keywords,
    location,
    jobType,
    isRemote: row.remote_only ?? undefined,
    remoteType: row.remote_only ? 'fully_remote' : undefined,
    industry,
    experienceMinYears: undefined, // Not in current schema
    experienceMaxYears: undefined, // Not in current schema
    salaryMin: row.salary_min ? parseFloat(row.salary_min.toString()) : undefined,
    salaryMax: row.salary_max ? parseFloat(row.salary_max.toString()) : undefined,
    salaryCurrency: undefined, // Not in current schema
    requiredSkills: undefined, // Not in current schema
    isActive: row.is_active,
    frequency: row.frequency as 'daily' | 'weekly' | 'instant',
    lastSentAt: row.last_sent_at || undefined,
    totalMatches: 0, // Not in current schema, will calculate
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

/**
 * Map multiple database rows to JobAlert array
 */
export const mapRowsToJobAlerts = (rows: JobAlertRow[]): JobAlert[] => {
  return rows.map(mapRowToJobAlert);
};

/**
 * Map CreateJobAlertData to database row format (for INSERT)
 */
export const mapCreateJobAlertDataToRow = (data: CreateJobAlertData, seekerProfileId: string): Partial<JobAlertRow> => {
  // Convert single values to arrays for DB
  const keywords = data.keywords ? [data.keywords] : null;
  const locations = data.location ? [data.location] : null;
  const jobTypes = data.jobType ? [data.jobType] : null;
  const industries = data.industry ? [data.industry] : null;
  
  return {
    seeker_profile_id: seekerProfileId,
    alert_name: data.alertName,
    keywords,
    locations,
    job_types: jobTypes,
    industries,
    salary_min: data.salaryMin ?? null,
    salary_max: data.salaryMax ?? null,
    remote_only: data.isRemote ?? null,
    is_active: true, // Default to active
    frequency: data.frequency || 'daily',
    email_notifications: true,
    sms_notifications: false,
  };
};

/**
 * Map UpdateJobAlertData to database row format (for UPDATE)
 */
export const mapUpdateJobAlertDataToRow = (data: UpdateJobAlertData): Partial<JobAlertRow> => {
  const row: Partial<JobAlertRow> = {};
  
  if (data.alertName !== undefined) row.alert_name = data.alertName;
  if (data.keywords !== undefined) row.keywords = data.keywords ? [data.keywords] : null;
  if (data.location !== undefined) row.locations = data.location ? [data.location] : null;
  if (data.jobType !== undefined) row.job_types = data.jobType ? [data.jobType] : null;
  if (data.isRemote !== undefined) row.remote_only = data.isRemote ?? null;
  if (data.industry !== undefined) row.industries = data.industry ? [data.industry] : null;
  if (data.salaryMin !== undefined) row.salary_min = data.salaryMin ?? null;
  if (data.salaryMax !== undefined) row.salary_max = data.salaryMax ?? null;
  if (data.isActive !== undefined) row.is_active = data.isActive;
  if (data.frequency !== undefined) row.frequency = data.frequency;
  
  return row;
};

