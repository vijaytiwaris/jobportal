/**
 * Company Model Layer
 * 
 * This module provides transformation functions between:
 * - Database Row Format (snake_case) ← Raw PostgreSQL results
 * - Application Type Format (camelCase) ← TypeScript interfaces
 * 
 * Architecture: Repository (Raw SQL) → Model (Transform) → Service/Business Logic
 */

import { Company, CreateCompanyData, UpdateCompanyData } from '@/types/providers';

/**
 * Database Row Type - matches PostgreSQL table structure (snake_case)
 */
export interface CompanyRow {
  id: string;
  user_id: string;
  company_name: string;
  company_slug: string | null;
  logo_url: string | null;
  cover_image_url: string | null;
  description: string | null;
  short_description: string | null;
  industry: string | null;
  company_size: string | null;
  team_size_min: number | null;
  team_size_max: number | null;
  website_url: string | null;
  founded_year: number | null;
  headquarters_location: string | null;
  office_locations: string[] | null;
  is_verified: boolean;
  verified_at: Date | null;
  verified_by: string | null;
  subscription_plan: string;
  subscription_expires_at: Date | null;
  total_jobs_posted: number;
  total_applications_received: number;
  company_status: string;
  created_at: Date;
  updated_at: Date;
}

/**
 * Map database row (snake_case) to Company type (camelCase)
 * Handles type conversion and data normalization
 * 
 * @param row - Raw database row from PostgreSQL
 * @returns Transformed Company object with camelCase properties
 */
export const mapRowToCompany = (row: CompanyRow): Company => {
  return {
    id: row.id,
    userId: row.user_id,
    companyName: row.company_name,
    companySlug: row.company_slug || null,
    logoUrl: row.logo_url || undefined,
    coverImageUrl: row.cover_image_url || undefined,
    description: row.description || undefined,
    shortDescription: row.short_description || undefined,
    industry: row.industry || undefined,
    companySize: (row.company_size as Company['companySize']) || undefined,
    teamSizeMin: row.team_size_min ? Number(row.team_size_min) : undefined,
    teamSizeMax: row.team_size_max ? Number(row.team_size_max) : undefined,
    websiteUrl: row.website_url || undefined,
    foundedYear: row.founded_year ? Number(row.founded_year) : undefined,
    headquartersLocation: row.headquarters_location || undefined,
    officeLocations: row.office_locations || [],
    isVerified: row.is_verified || false,
    verifiedAt: row.verified_at ? new Date(row.verified_at) : undefined,
    verifiedBy: row.verified_by || undefined,
    subscriptionPlan: (row.subscription_plan as Company['subscriptionPlan']) || 'free',
    subscriptionExpiresAt: row.subscription_expires_at ? new Date(row.subscription_expires_at) : undefined,
    totalJobsPosted: row.total_jobs_posted || 0,
    totalApplicationsReceived: row.total_applications_received || 0,
    companyStatus: (row.company_status as Company['companyStatus']) || 'active',
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
};

/**
 * Map multiple database rows to Company types
 * 
 * @param rows - Array of raw database rows
 * @returns Array of transformed Company objects
 */
export const mapRowsToCompanies = (rows: CompanyRow[]): Company[] => {
  return rows.map(mapRowToCompany);
};

/**
 * Map CreateCompanyData to database row format (for INSERT)
 * 
 * @param data - CreateCompanyData object
 * @returns Object with snake_case keys for database insertion
 */
export const mapCreateCompanyDataToRow = (data: CreateCompanyData): Partial<CompanyRow> => {
  return {
    user_id: data.userId,
    company_name: data.companyName,
    company_slug: data.companySlug || undefined,
    logo_url: data.logoUrl || undefined,
    cover_image_url: data.coverImageUrl || undefined,
    description: data.description || undefined,
    short_description: data.shortDescription || undefined,
    industry: data.industry || undefined,
    company_size: data.companySize || undefined,
    team_size_min: data.teamSizeMin || undefined,
    team_size_max: data.teamSizeMax || undefined,
    website_url: data.websiteUrl || undefined,
    founded_year: data.foundedYear || undefined,
    headquarters_location: data.headquartersLocation || undefined,
    office_locations: data.officeLocations || undefined,
  };
};

/**
 * Map UpdateCompanyData to database row format (for UPDATE)
 * 
 * @param data - UpdateCompanyData object
 * @returns Object with snake_case keys for database update
 */
export const mapUpdateCompanyDataToRow = (data: UpdateCompanyData): Partial<CompanyRow> => {
  const row: Partial<CompanyRow> = {};
  
  if (data.companyName !== undefined) row.company_name = data.companyName;
  if (data.companySlug !== undefined) row.company_slug = data.companySlug;
  if (data.logoUrl !== undefined) row.logo_url = data.logoUrl;
  if (data.coverImageUrl !== undefined) row.cover_image_url = data.coverImageUrl;
  if (data.description !== undefined) row.description = data.description;
  if (data.shortDescription !== undefined) row.short_description = data.shortDescription;
  if (data.industry !== undefined) row.industry = data.industry;
  if (data.companySize !== undefined) row.company_size = data.companySize;
  if (data.teamSizeMin !== undefined) row.team_size_min = data.teamSizeMin;
  if (data.teamSizeMax !== undefined) row.team_size_max = data.teamSizeMax;
  if (data.websiteUrl !== undefined) row.website_url = data.websiteUrl;
  if (data.foundedYear !== undefined) row.founded_year = data.foundedYear;
  if (data.headquartersLocation !== undefined) row.headquarters_location = data.headquartersLocation;
  if (data.officeLocations !== undefined) row.office_locations = data.officeLocations;
  
  return row;
};


