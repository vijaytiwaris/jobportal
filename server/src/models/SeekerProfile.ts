/**
 * Seeker Profile Model Layer
 * 
 * This module provides transformation functions between:
 * - Database Row Format (snake_case) ← Raw PostgreSQL results
 * - Application Type Format (camelCase) ← TypeScript interfaces
 * 
 * Architecture: Repository (Raw SQL) → Model (Transform) → Service/Business Logic
 */

import { SeekerProfile as ISeekerProfile } from '@/types/seekers';

/**
 * Database Row Type - matches PostgreSQL table structure (snake_case)
 */
export interface SeekerProfileRow {
  id: string;
  user_id: string;
  resume_url: string | null;
  resume_text: string | null;
  expected_salary_min: number | null;
  expected_salary_max: number | null;
  currency: string;
  current_location: string | null;
  preferred_locations: string[] | null;
  willing_to_relocate: boolean;
  remote_preference: string;
  notice_period_days: number;
  profile_strength: number;
  linkedin_url: string | null;
  portfolio_url: string | null;
  github_url: string | null;
  availability_status: string;
  created_at: Date;
  updated_at: Date;
}

/**
 * Map database row (snake_case) to SeekerProfile type (camelCase)
 * Handles type conversion and data normalization
 * 
 * @param row - Raw database row from PostgreSQL
 * @returns Transformed SeekerProfile object with camelCase properties
 */
export const mapRowToSeekerProfile = (row: SeekerProfileRow): ISeekerProfile => {
  // Transform snake_case to camelCase
  return {
    id: row.id,
    userId: row.user_id,
    resumeUrl: row.resume_url || undefined,
    resumeText: row.resume_text || undefined,
    expectedSalaryMin: row.expected_salary_min ? Number(row.expected_salary_min) : undefined,
    expectedSalaryMax: row.expected_salary_max ? Number(row.expected_salary_max) : undefined,
    currency: row.currency || 'INR',
    currentLocation: row.current_location || undefined,
    preferredLocations: row.preferred_locations || [],
    willingToRelocate: row.willing_to_relocate,
    remotePreference: (row.remote_preference as 'no' | 'yes' | 'hybrid') || 'no',
    noticePeriodDays: row.notice_period_days,
    profileStrength: row.profile_strength,
    linkedinUrl: row.linkedin_url || undefined,
    portfolioUrl: row.portfolio_url || undefined,
    githubUrl: row.github_url || undefined,
    availabilityStatus: (row.availability_status as ISeekerProfile['availabilityStatus']) || 'available',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

/**
 * Map multiple database rows to SeekerProfile types
 * 
 * @param rows - Array of raw database rows
 * @returns Array of transformed SeekerProfile objects
 */
export const mapRowsToSeekerProfiles = (rows: SeekerProfileRow[]): ISeekerProfile[] => {
  return rows.map(mapRowToSeekerProfile);
};

/**
 * Map SeekerProfile data (camelCase) to database row format (snake_case)
 * Used when inserting or updating data
 * 
 * @param profile - SeekerProfile data
 * @returns Object with snake_case keys ready for SQL query
 */
export const mapSeekerProfileToRow = (profile: Partial<ISeekerProfile>): Partial<SeekerProfileRow> => {
  const row: Partial<SeekerProfileRow> = {};

  if (profile.userId !== undefined) row.user_id = profile.userId;
  if (profile.resumeUrl !== undefined) row.resume_url = profile.resumeUrl || null;
  if (profile.resumeText !== undefined) row.resume_text = profile.resumeText || null;
  if (profile.expectedSalaryMin !== undefined) row.expected_salary_min = profile.expectedSalaryMin || null;
  if (profile.expectedSalaryMax !== undefined) row.expected_salary_max = profile.expectedSalaryMax || null;
  if (profile.currency !== undefined) row.currency = profile.currency;
  if (profile.currentLocation !== undefined) row.current_location = profile.currentLocation || null;
  if (profile.preferredLocations !== undefined) row.preferred_locations = profile.preferredLocations || null;
  if (profile.willingToRelocate !== undefined) row.willing_to_relocate = profile.willingToRelocate;
  if (profile.remotePreference !== undefined) row.remote_preference = profile.remotePreference;
  if (profile.noticePeriodDays !== undefined) row.notice_period_days = profile.noticePeriodDays;
  if (profile.profileStrength !== undefined) row.profile_strength = profile.profileStrength;
  if (profile.linkedinUrl !== undefined) row.linkedin_url = profile.linkedinUrl || null;
  if (profile.portfolioUrl !== undefined) row.portfolio_url = profile.portfolioUrl || null;
  if (profile.githubUrl !== undefined) row.github_url = profile.githubUrl || null;
  if (profile.availabilityStatus !== undefined) row.availability_status = profile.availabilityStatus;

  return row;
};




