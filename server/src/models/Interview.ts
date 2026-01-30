/**
 * Interview Model Layer
 * 
 * This module provides transformation functions between:
 * - Database Row Format (snake_case) ← Raw PostgreSQL results
 * - Application Type Format (camelCase) ← TypeScript interfaces
 * 
 * Architecture: Repository (Raw SQL) → Model (Transform) → Service/Business Logic
 */

import { Interview, CreateInterviewData, UpdateInterviewData } from '@/types/providers';

/**
 * Database Row Type - matches PostgreSQL table structure (snake_case)
 */
export interface InterviewRow {
  id: string;
  application_id: string;
  interview_type: string;
  interview_round: number;
  scheduled_at: Date;
  duration_minutes: number;
  meeting_link: string | null;
  meeting_password: string | null;
  location: string | null;
  interviewer_ids: string[] | null;
  interview_status: string;
  feedback: string | null;
  rating: number | null;
  notes: string | null;
  created_at: Date;
  updated_at: Date;
}

/**
 * Map database row (snake_case) to Interview type (camelCase)
 */
export const mapRowToInterview = (row: InterviewRow): Interview => {
  return {
    id: row.id,
    applicationId: row.application_id,
    interviewType: row.interview_type as any,
    interviewRound: row.interview_round,
    scheduledAt: row.scheduled_at,
    durationMinutes: row.duration_minutes,
    meetingLink: row.meeting_link || undefined,
    meetingPassword: row.meeting_password || undefined,
    location: row.location || undefined,
    interviewerIds: row.interviewer_ids || [],
    interviewStatus: row.interview_status as any,
    feedback: row.feedback || undefined,
    rating: row.rating || undefined,
    notes: row.notes || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

/**
 * Map multiple database rows to Interview array
 */
export const mapRowsToInterviews = (rows: InterviewRow[]): Interview[] => {
  return rows.map(mapRowToInterview);
};

/**
 * Map CreateInterviewData to database row format (for INSERT)
 */
export const mapCreateInterviewDataToRow = (data: CreateInterviewData): Partial<InterviewRow> => {
  return {
    application_id: data.applicationId,
    interview_type: data.interviewType,
    interview_round: data.interviewRound || 1,
    scheduled_at: new Date(data.scheduledAt),
    duration_minutes: data.durationMinutes || 60,
    meeting_link: data.meetingLink || null,
    meeting_password: data.meetingPassword || null,
    location: data.location || null,
    interviewer_ids: data.interviewerIds || null,
    interview_status: 'scheduled',
    notes: data.notes || null,
  };
};

/**
 * Map UpdateInterviewData to database row format (for UPDATE)
 */
export const mapUpdateInterviewDataToRow = (data: UpdateInterviewData): Partial<InterviewRow> => {
  const row: Partial<InterviewRow> = {};
  
  if (data.interviewType !== undefined) row.interview_type = data.interviewType;
  if (data.interviewRound !== undefined) row.interview_round = data.interviewRound;
  if (data.scheduledAt !== undefined) row.scheduled_at = new Date(data.scheduledAt);
  if (data.durationMinutes !== undefined) row.duration_minutes = data.durationMinutes;
  if (data.meetingLink !== undefined) row.meeting_link = data.meetingLink || null;
  if (data.meetingPassword !== undefined) row.meeting_password = data.meetingPassword || null;
  if (data.location !== undefined) row.location = data.location || null;
  if (data.interviewerIds !== undefined) row.interviewer_ids = data.interviewerIds || null;
  if (data.interviewStatus !== undefined) row.interview_status = data.interviewStatus;
  if (data.feedback !== undefined) row.feedback = data.feedback || null;
  if (data.rating !== undefined) row.rating = data.rating || null;
  if (data.notes !== undefined) row.notes = data.notes || null;
  
  return row;
};


