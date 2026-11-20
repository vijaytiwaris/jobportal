// API related constants

// Get API URL from environment variables
// Support both REACT_APP_API_URL and REACT_APP_API_BASE_URL for compatibility
const getApiBaseUrl = (): string => {
  const apiUrl = process.env.REACT_APP_API_URL || process.env.REACT_APP_API_BASE_URL;
  if (apiUrl) {
    // Remove trailing /api if present (we add it in endpoints)
    return apiUrl.replace(/\/api\/?$/, '');
  }
  // In production behind Nginx reverse proxy, use same-origin relative URLs
  if (process.env.NODE_ENV === 'production') {
    return '';
  }
  // Default to localhost:3000 (backend server port) for local development
  return 'http://localhost:3000';
};

export const API_CONFIG = {
  BASE_URL: getApiBaseUrl(),
  TIMEOUT: parseInt(process.env.REACT_APP_API_TIMEOUT || '30000'), // Increased to 30s for slow connections
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
} as const;

// Log API config in development
if (process.env.NODE_ENV === 'development') {
  console.log('API Configuration:', {
    BASE_URL: API_CONFIG.BASE_URL,
    TIMEOUT: API_CONFIG.TIMEOUT,
    REACT_APP_API_URL: process.env.REACT_APP_API_URL,
    REACT_APP_API_BASE_URL: process.env.REACT_APP_API_BASE_URL,
  });
}

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
} as const;

// API Endpoints matching Phase 1 React Integration Guide
export const API_ENDPOINTS = {
  USERS: {
    CREATE_ACCOUNT: '/api/users/create-account',
    LOGIN: '/api/users/login',
    PROFILE: '/api/users/profile',
    UPDATE_PROFILE: '/api/users/profile',
    PROFILE_IMAGE: '/api/users/profile/image',
  },
  AUTH: {
    VERIFY_EMAIL: '/api/auth/verify-email',
    RESEND_VERIFICATION: '/api/auth/resend-verification',
    FORGOT_PASSWORD: '/api/auth/forgot-password',
    RESET_PASSWORD: '/api/auth/reset-password',
    CHANGE_PASSWORD: '/api/auth/change-password',
    REFRESH_TOKEN: '/api/auth/refresh-token',
    LOGOUT: '/api/auth/logout',
    SESSIONS: '/api/auth/sessions',
    REVOKE_SESSION: '/api/auth/sessions', // Use with :sessionId
  },
  ADMIN: {
    USERS: '/api/admin/users',
    USER_BY_ID: '/api/admin/users', // Use with :id
    UPDATE_USER_STATUS: '/api/admin/users', // Use with :id/status
    UPDATE_USER_ROLE: '/api/admin/users', // Use with :id/role
    USER_ACTIVITY: '/api/admin/users', // Use with :id/activity
    DASHBOARD_STATS: '/api/admin/dashboard/stats',
    JOBS_PENDING: '/api/admin/jobs/pending',
    JOBS_COUNTS: '/api/admin/jobs/counts',
    JOBS_APPROVE: '/api/admin/jobs', // Use with :id/approve
    JOBS_REJECT: '/api/admin/jobs', // Use with :id/reject
  },
  SEEKERS: {
    PROFILE: '/api/seekers/profile',
    PROFILE_STRENGTH: '/api/seekers/profile/strength',
    SKILLS: '/api/seekers/skills',
    EDUCATION: '/api/seekers/education',
    EXPERIENCE: '/api/seekers/experience',
    ALERTS: '/api/seekers/alerts',
  },
  PROVIDERS: {
    PROFILE: '/api/providers/profile',
    PROFILE_STRENGTH: '/api/providers/profile/strength',
  },
  COMPANIES: {
    GET_ALL: '/api/companies',
    CREATE: '/api/companies',
    MY_COMPANY: '/api/companies/me',
    UPDATE: '/api/companies', // Use with :id
    BY_SLUG: '/api/companies', // Use with :slug
    PROFILE_STRENGTH: '/api/companies/me/strength',
  },
  JOBS: {
    CREATE: '/api/jobs',
    SEARCH: '/api/jobs/search',
    GET_BY_ID: '/api/jobs', // Use with :id
    GET_BY_COMPANY: '/api/jobs/company', // Use with :companyId
    UPDATE: '/api/jobs', // Use with :id
    DELETE: '/api/jobs', // Use with :id
  },
  APPLICATIONS: {
    CREATE: '/api/applications',
    MY_APPLICATIONS: '/api/applications/me',
    GET_BY_JOB: '/api/applications/job', // Use with :jobId
    UPDATE_STATUS: '/api/applications', // Use with :id/status
  },
  INTERVIEWS: {
    CREATE: '/api/interviews',
    GET_BY_APPLICATION: '/api/interviews/application', // Use with :applicationId
    UPDATE: '/api/interviews', // Use with :id
    DELETE: '/api/interviews', // Use with :id
  },
  HEALTH: {
    CHECK: '/health',
    READY: '/health/ready',
  },
} as const;

export const REQUEST_HEADERS = {
  CONTENT_TYPE: 'Content-Type',
  AUTHORIZATION: 'Authorization',
  ACCEPT: 'Accept',
} as const;

export const CONTENT_TYPES = {
  JSON: 'application/json',
  FORM_DATA: 'multipart/form-data',
  URL_ENCODED: 'application/x-www-form-urlencoded',
} as const;

