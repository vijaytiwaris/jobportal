-- ============================================================================
-- PostgreSQL Schema: Job Seekers & Job Providers
-- Description: Complete schema for Naukari job portal
-- Part 1: Job Seekers (Candidates) Schema
-- Part 2: Job Providers (Employers/Recruiters) Schema
-- 
-- Note: Users schema already exists (users.users_credentials, users.users_account_info)
-- This schema extends the existing users schema for job portal features
-- ============================================================================

-- ============================================================================
-- PART 1: JOB SEEKERS (CANDIDATES) SCHEMA
-- ============================================================================

-- Create schema for seekers
CREATE SCHEMA IF NOT EXISTS seekers;

-- Set search path
SET search_path TO seekers, users, public;

-- ============================================================================
-- Table 1: seekers_profile
-- Purpose: Extended profile for job seekers with resume, skills, salary
-- ============================================================================
CREATE TABLE IF NOT EXISTS seekers.seekers_profile (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE, -- References users.users_credentials.id
    resume_url VARCHAR(500), -- PDF/Word resume file path
    resume_text TEXT, -- Extracted text from resume for search
    expected_salary_min DECIMAL(12, 2),
    expected_salary_max DECIMAL(12, 2),
    currency VARCHAR(10) DEFAULT 'INR',
    current_location VARCHAR(100),
    preferred_locations TEXT[], -- Array of preferred locations
    willing_to_relocate BOOLEAN DEFAULT false,
    remote_preference VARCHAR(50) DEFAULT 'no', -- no, yes, hybrid
    notice_period_days INTEGER DEFAULT 0,
    profile_strength INTEGER DEFAULT 0 CHECK (profile_strength >= 0 AND profile_strength <= 100),
    linkedin_url VARCHAR(500),
    portfolio_url VARCHAR(500),
    github_url VARCHAR(500),
    availability_status VARCHAR(50) DEFAULT 'available', -- available, not_available, actively_looking
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key
    CONSTRAINT fk_seeker_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_salary_range CHECK (expected_salary_max >= expected_salary_min OR expected_salary_max IS NULL),
    CONSTRAINT chk_remote_preference CHECK (remote_preference IN ('no', 'yes', 'hybrid')),
    CONSTRAINT chk_availability_status CHECK (availability_status IN ('available', 'not_available', 'actively_looking', 'open_to_opportunities'))
);

-- ============================================================================
-- Table 2: seekers_skills
-- Purpose: Skills of job seekers
-- ============================================================================
CREATE TABLE IF NOT EXISTS seekers.seekers_skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seeker_profile_id UUID NOT NULL, -- References seekers.seekers_profile.id
    skill_name VARCHAR(100) NOT NULL,
    skill_level VARCHAR(50) DEFAULT 'intermediate', -- beginner, intermediate, advanced, expert
    years_of_experience DECIMAL(4, 1) DEFAULT 0,
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key
    CONSTRAINT fk_seeker_skill_profile FOREIGN KEY (seeker_profile_id) 
        REFERENCES seekers.seekers_profile(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_skill_level CHECK (skill_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
    CONSTRAINT chk_years_experience CHECK (years_of_experience >= 0),
    -- Unique constraint: same skill can't be added twice for same profile
    CONSTRAINT uq_seeker_skill UNIQUE (seeker_profile_id, skill_name)
);

-- ============================================================================
-- Table 3: seekers_education
-- Purpose: Education details of job seekers
-- ============================================================================
CREATE TABLE IF NOT EXISTS seekers.seekers_education (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seeker_profile_id UUID NOT NULL, -- References seekers.seekers_profile.id
    degree VARCHAR(200) NOT NULL, -- e.g., "Bachelor of Technology"
    field_of_study VARCHAR(200), -- e.g., "Computer Science"
    institution_name VARCHAR(300) NOT NULL,
    institution_location VARCHAR(200),
    start_date DATE,
    end_date DATE,
    is_current BOOLEAN DEFAULT false,
    grade_cgpa VARCHAR(50), -- e.g., "8.5/10" or "3.5/4.0"
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key
    CONSTRAINT fk_seeker_education_profile FOREIGN KEY (seeker_profile_id) 
        REFERENCES seekers.seekers_profile(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_education_dates CHECK (end_date IS NULL OR end_date >= start_date OR start_date IS NULL)
);

-- ============================================================================
-- Table 4: seekers_experience
-- Purpose: Work experience of job seekers
-- ============================================================================
CREATE TABLE IF NOT EXISTS seekers.seekers_experience (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seeker_profile_id UUID NOT NULL, -- References seekers.seekers_profile.id
    job_title VARCHAR(200) NOT NULL,
    company_name VARCHAR(300) NOT NULL,
    company_location VARCHAR(200),
    employment_type VARCHAR(50) DEFAULT 'full_time', -- full_time, part_time, contract, internship, freelance
    start_date DATE NOT NULL,
    end_date DATE,
    is_current BOOLEAN DEFAULT false,
    description TEXT,
    achievements TEXT[],
    skills_used TEXT[], -- Skills used in this role
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key
    CONSTRAINT fk_seeker_experience_profile FOREIGN KEY (seeker_profile_id) 
        REFERENCES seekers.seekers_profile(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_experience_dates CHECK (end_date IS NULL OR end_date >= start_date),
    CONSTRAINT chk_employment_type CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'internship', 'freelance'))
);

-- ============================================================================
-- Table 5: seekers_job_applications
-- Purpose: Track job applications by seekers
-- ============================================================================
CREATE TABLE IF NOT EXISTS seekers.seekers_job_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seeker_profile_id UUID NOT NULL, -- References seekers.seekers_profile.id
    job_id UUID NOT NULL, -- References providers.jobs.id
    application_status VARCHAR(50) DEFAULT 'applied', -- applied, viewed, shortlisted, rejected, accepted, withdrawn
    cover_letter TEXT,
    resume_version_url VARCHAR(500), -- Resume used for this application
    applied_via VARCHAR(50) DEFAULT 'direct', -- direct, linkedin, referral
    referral_code VARCHAR(100),
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    viewed_at TIMESTAMP,
    shortlisted_at TIMESTAMP,
    rejected_at TIMESTAMP,
    rejection_reason TEXT,
    notes TEXT, -- Internal notes by seeker
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign keys
    CONSTRAINT fk_application_seeker FOREIGN KEY (seeker_profile_id) 
        REFERENCES seekers.seekers_profile(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_application_status CHECK (application_status IN ('applied', 'viewed', 'shortlisted', 'rejected', 'accepted', 'withdrawn')),
    CONSTRAINT chk_applied_via CHECK (applied_via IN ('direct', 'linkedin', 'referral', 'email')),
    -- Unique constraint: same job can't be applied twice by same seeker
    CONSTRAINT uq_seeker_job_application UNIQUE (seeker_profile_id, job_id)
);

-- ============================================================================
-- Table 6: seekers_saved_jobs
-- Purpose: Jobs saved by seekers for later
-- ============================================================================
CREATE TABLE IF NOT EXISTS seekers.seekers_saved_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seeker_profile_id UUID NOT NULL, -- References seekers.seekers_profile.id
    job_id UUID NOT NULL, -- References providers.jobs.id
    notes TEXT, -- Personal notes about this job
    saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign keys
    CONSTRAINT fk_saved_job_seeker FOREIGN KEY (seeker_profile_id) 
        REFERENCES seekers.seekers_profile(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Unique constraint: same job can't be saved twice
    CONSTRAINT uq_seeker_saved_job UNIQUE (seeker_profile_id, job_id)
);

-- ============================================================================
-- Table 7: seekers_job_alerts
-- Purpose: Job alerts and notifications preferences
-- ============================================================================
CREATE TABLE IF NOT EXISTS seekers.seekers_job_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seeker_profile_id UUID NOT NULL, -- References seekers.seekers_profile.id
    alert_name VARCHAR(200) NOT NULL,
    keywords TEXT[], -- Search keywords
    locations TEXT[], -- Preferred locations
    job_types TEXT[], -- full_time, part_time, internship, freelance
    industries TEXT[], -- Industry filters
    salary_min DECIMAL(12, 2),
    salary_max DECIMAL(12, 2),
    remote_only BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    frequency VARCHAR(50) DEFAULT 'daily', -- daily, weekly, instant
    email_notifications BOOLEAN DEFAULT true,
    sms_notifications BOOLEAN DEFAULT false,
    last_sent_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key
    CONSTRAINT fk_alert_seeker FOREIGN KEY (seeker_profile_id) 
        REFERENCES seekers.seekers_profile(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_alert_frequency CHECK (frequency IN ('daily', 'weekly', 'instant', 'never')),
    CONSTRAINT chk_alert_salary_range CHECK (salary_max IS NULL OR salary_max >= salary_min OR salary_min IS NULL)
);

-- ============================================================================
-- Table 8: seekers_resume_builder
-- Purpose: AI-powered resume builder data
-- ============================================================================
CREATE TABLE IF NOT EXISTS seekers.seekers_resume_builder (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seeker_profile_id UUID NOT NULL, -- References seekers.seekers_profile.id
    template_name VARCHAR(100),
    template_version VARCHAR(50),
    resume_data JSONB, -- Complete resume data in JSON format
    ats_optimized BOOLEAN DEFAULT false,
    keywords_detected TEXT[], -- Auto-detected keywords
    skills_detected TEXT[], -- Auto-detected skills
    last_generated_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key
    CONSTRAINT fk_resume_builder_seeker FOREIGN KEY (seeker_profile_id) 
        REFERENCES seekers.seekers_profile(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

-- ============================================================================
-- Table 9: seekers_skill_tests
-- Purpose: Skill tests and certificates
-- ============================================================================
CREATE TABLE IF NOT EXISTS seekers.seekers_skill_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seeker_profile_id UUID NOT NULL, -- References seekers.seekers_profile.id
    test_name VARCHAR(200) NOT NULL,
    test_type VARCHAR(50) DEFAULT 'global', -- global, company_specific
    company_id UUID, -- References providers.companies.id (if company-specific)
    skill_category VARCHAR(100),
    score DECIMAL(5, 2), -- Score out of 100
    max_score DECIMAL(5, 2) DEFAULT 100,
    certificate_url VARCHAR(500),
    certificate_issued_at TIMESTAMP,
    test_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expiry_date TIMESTAMP,
    is_valid BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key
    CONSTRAINT fk_skill_test_seeker FOREIGN KEY (seeker_profile_id) 
        REFERENCES seekers.seekers_profile(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_test_type CHECK (test_type IN ('global', 'company_specific')),
    CONSTRAINT chk_test_score CHECK (score >= 0 AND score <= max_score)
);

-- ============================================================================
-- PART 2: JOB PROVIDERS (EMPLOYERS/RECRUITERS) SCHEMA
-- ============================================================================

-- Create schema for providers
CREATE SCHEMA IF NOT EXISTS providers;

-- Set search path
SET search_path TO providers, users, public;

-- ============================================================================
-- Table 1: companies
-- Purpose: Company profiles for employers
-- ============================================================================
CREATE TABLE IF NOT EXISTS providers.companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL, -- References users.users_credentials.id (company owner/admin)
    company_name VARCHAR(300) NOT NULL,
    company_slug VARCHAR(300) UNIQUE, -- URL-friendly company name
    logo_url VARCHAR(500),
    cover_image_url VARCHAR(500),
    description TEXT,
    short_description VARCHAR(500),
    industry VARCHAR(200),
    company_size VARCHAR(50), -- startup, small, medium, large, enterprise
    team_size_min INTEGER,
    team_size_max INTEGER,
    website_url VARCHAR(500),
    founded_year INTEGER,
    headquarters_location VARCHAR(200),
    office_locations TEXT[], -- Array of office locations
    is_verified BOOLEAN DEFAULT false,
    verified_at TIMESTAMP,
    verified_by UUID, -- References users.users_credentials.id (admin who verified)
    subscription_plan VARCHAR(50) DEFAULT 'free', -- free, premium, enterprise
    subscription_expires_at TIMESTAMP,
    total_jobs_posted INTEGER DEFAULT 0,
    total_applications_received INTEGER DEFAULT 0,
    company_status VARCHAR(50) DEFAULT 'active', -- active, suspended, deleted
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign keys
    CONSTRAINT fk_company_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE RESTRICT 
        ON UPDATE CASCADE,
    
    CONSTRAINT fk_company_verified_by FOREIGN KEY (verified_by) 
        REFERENCES users.users_credentials(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_company_size CHECK (company_size IN ('startup', 'small', 'medium', 'large', 'enterprise')),
    CONSTRAINT chk_subscription_plan CHECK (subscription_plan IN ('free', 'premium', 'enterprise')),
    CONSTRAINT chk_company_status CHECK (company_status IN ('active', 'suspended', 'deleted')),
    CONSTRAINT chk_team_size CHECK (team_size_max >= team_size_min OR team_size_max IS NULL),
    CONSTRAINT chk_founded_year CHECK (founded_year IS NULL OR (founded_year >= 1800 AND founded_year <= EXTRACT(YEAR FROM CURRENT_DATE)))
);

-- ============================================================================
-- Table 2: company_employees
-- Purpose: Employees/recruiters associated with company
-- ============================================================================
CREATE TABLE IF NOT EXISTS providers.company_employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL, -- References providers.companies.id
    user_id UUID NOT NULL, -- References users.users_credentials.id
    role VARCHAR(100) DEFAULT 'recruiter', -- owner, admin, recruiter, hr_manager
    permissions TEXT[], -- Array of permission strings
    is_active BOOLEAN DEFAULT true,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    left_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign keys
    CONSTRAINT fk_employee_company FOREIGN KEY (company_id) 
        REFERENCES providers.companies(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    CONSTRAINT fk_employee_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_employee_role CHECK (role IN ('owner', 'admin', 'recruiter', 'hr_manager', 'viewer')),
    -- Unique constraint: same user can't be added twice to same company
    CONSTRAINT uq_company_employee UNIQUE (company_id, user_id)
);

-- ============================================================================
-- Table 3: jobs
-- Purpose: Job postings by companies
-- ============================================================================
CREATE TABLE IF NOT EXISTS providers.jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL, -- References providers.companies.id
    posted_by UUID NOT NULL, -- References users.users_credentials.id
    job_title VARCHAR(200) NOT NULL,
    job_slug VARCHAR(300), -- URL-friendly job title
    job_description TEXT NOT NULL,
    short_description VARCHAR(500),
    job_type VARCHAR(50) NOT NULL, -- full_time, part_time, internship, freelance, contract
    location VARCHAR(200),
    is_remote BOOLEAN DEFAULT false,
    remote_type VARCHAR(50), -- fully_remote, hybrid, on_site
    salary_min DECIMAL(12, 2),
    salary_max DECIMAL(12, 2),
    salary_currency VARCHAR(10) DEFAULT 'INR',
    salary_period VARCHAR(50), -- per_year, per_month, per_hour
    salary_disclosed BOOLEAN DEFAULT true,
    required_skills TEXT[], -- Array of required skills
    preferred_skills TEXT[], -- Array of preferred skills
    experience_min_years INTEGER DEFAULT 0,
    experience_max_years INTEGER,
    education_required VARCHAR(200),
    industry VARCHAR(200),
    department VARCHAR(200),
    number_of_openings INTEGER DEFAULT 1,
    application_deadline DATE,
    is_featured BOOLEAN DEFAULT false,
    is_highlighted BOOLEAN DEFAULT false,
    job_status VARCHAR(50) DEFAULT 'draft', -- draft, active, paused, closed, expired, rejected
    admin_status VARCHAR(50) DEFAULT 'pending', -- pending, approved, rejected
    admin_reviewed_by UUID, -- References users.users_credentials.id (admin)
    admin_reviewed_at TIMESTAMP,
    rejection_reason TEXT,
    total_views INTEGER DEFAULT 0,
    total_applications INTEGER DEFAULT 0,
    total_shortlisted INTEGER DEFAULT 0,
    posted_at TIMESTAMP,
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign keys
    CONSTRAINT fk_job_company FOREIGN KEY (company_id) 
        REFERENCES providers.companies(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    CONSTRAINT fk_job_posted_by FOREIGN KEY (posted_by) 
        REFERENCES users.users_credentials(id) 
        ON DELETE RESTRICT 
        ON UPDATE CASCADE,
    
    CONSTRAINT fk_job_admin_reviewer FOREIGN KEY (admin_reviewed_by) 
        REFERENCES users.users_credentials(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_job_type CHECK (job_type IN ('full_time', 'part_time', 'internship', 'freelance', 'contract')),
    CONSTRAINT chk_job_status CHECK (job_status IN ('draft', 'active', 'paused', 'closed', 'expired', 'rejected')),
    CONSTRAINT chk_admin_status CHECK (admin_status IN ('pending', 'approved', 'rejected')),
    CONSTRAINT chk_remote_type CHECK (remote_type IS NULL OR remote_type IN ('fully_remote', 'hybrid', 'on_site')),
    CONSTRAINT chk_salary_period CHECK (salary_period IS NULL OR salary_period IN ('per_year', 'per_month', 'per_hour', 'per_project')),
    CONSTRAINT chk_salary_range CHECK (salary_max IS NULL OR salary_max >= salary_min OR salary_min IS NULL),
    CONSTRAINT chk_experience_range CHECK (experience_max_years IS NULL OR experience_max_years >= experience_min_years),
    CONSTRAINT chk_number_openings CHECK (number_of_openings > 0),
    CONSTRAINT chk_application_deadline CHECK (application_deadline IS NULL OR application_deadline >= CURRENT_DATE)
);

-- ============================================================================
-- Table 4: job_screening_questions
-- Purpose: Screening questions for jobs
-- ============================================================================
CREATE TABLE IF NOT EXISTS providers.job_screening_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL, -- References providers.jobs.id
    question_text TEXT NOT NULL,
    question_type VARCHAR(50) DEFAULT 'text', -- text, multiple_choice, yes_no, file_upload
    options TEXT[], -- For multiple choice questions
    is_required BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key
    CONSTRAINT fk_screening_question_job FOREIGN KEY (job_id) 
        REFERENCES providers.jobs(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_question_type CHECK (question_type IN ('text', 'multiple_choice', 'yes_no', 'file_upload', 'number', 'date'))
);

-- ============================================================================
-- Table 5: job_applications
-- Purpose: Applications received for jobs (from seekers)
-- ============================================================================
CREATE TABLE IF NOT EXISTS providers.job_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL, -- References providers.jobs.id
    seeker_profile_id UUID NOT NULL, -- References seekers.seekers_profile.id
    application_status VARCHAR(50) DEFAULT 'applied', -- applied, viewed, shortlisted, rejected, accepted, interview_scheduled
    screening_answers JSONB, -- Answers to screening questions
    resume_url VARCHAR(500),
    cover_letter TEXT,
    internal_rating INTEGER CHECK (internal_rating >= 1 AND internal_rating <= 5),
    internal_notes TEXT,
    reviewed_by UUID, -- References users.users_credentials.id
    reviewed_at TIMESTAMP,
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    viewed_at TIMESTAMP,
    shortlisted_at TIMESTAMP,
    rejected_at TIMESTAMP,
    rejection_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign keys
    CONSTRAINT fk_application_job FOREIGN KEY (job_id) 
        REFERENCES providers.jobs(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    CONSTRAINT fk_application_reviewer FOREIGN KEY (reviewed_by) 
        REFERENCES users.users_credentials(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_application_status CHECK (application_status IN ('applied', 'viewed', 'shortlisted', 'rejected', 'accepted', 'interview_scheduled', 'offer_sent', 'offer_accepted', 'offer_declined')),
    -- Unique constraint: same seeker can't apply twice to same job
    CONSTRAINT uq_job_application UNIQUE (job_id, seeker_profile_id)
);

-- ============================================================================
-- Table 6: job_interviews
-- Purpose: Interview scheduling for job applications
-- ============================================================================
CREATE TABLE IF NOT EXISTS providers.job_interviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL, -- References providers.job_applications.id
    interview_type VARCHAR(50) DEFAULT 'video', -- video, phone, in_person, online_test
    interview_round INTEGER DEFAULT 1,
    scheduled_at TIMESTAMP NOT NULL,
    duration_minutes INTEGER DEFAULT 60,
    meeting_link VARCHAR(500), -- Google Meet / Zoom link
    meeting_password VARCHAR(100),
    location TEXT, -- For in-person interviews
    interviewer_ids UUID[], -- Array of user IDs (interviewers)
    interview_status VARCHAR(50) DEFAULT 'scheduled', -- scheduled, completed, cancelled, rescheduled, no_show
    feedback TEXT,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key
    CONSTRAINT fk_interview_application FOREIGN KEY (application_id) 
        REFERENCES providers.job_applications(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_interview_type CHECK (interview_type IN ('video', 'phone', 'in_person', 'online_test', 'assessment')),
    CONSTRAINT chk_interview_status CHECK (interview_status IN ('scheduled', 'completed', 'cancelled', 'rescheduled', 'no_show')),
    CONSTRAINT chk_interview_round CHECK (interview_round > 0),
    CONSTRAINT chk_duration CHECK (duration_minutes > 0)
);

-- ============================================================================
-- Table 7: company_analytics
-- Purpose: Analytics for companies (views, applications, conversion rates)
-- ============================================================================
CREATE TABLE IF NOT EXISTS providers.company_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL, -- References providers.companies.id
    job_id UUID, -- References providers.jobs.id (NULL for company-level analytics)
    metric_date DATE NOT NULL,
    metric_type VARCHAR(50) NOT NULL, -- job_view, application, shortlist, conversion
    metric_value INTEGER DEFAULT 0,
    metadata JSONB, -- Additional metric data
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign keys
    CONSTRAINT fk_analytics_company FOREIGN KEY (company_id) 
        REFERENCES providers.companies(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    CONSTRAINT fk_analytics_job FOREIGN KEY (job_id) 
        REFERENCES providers.jobs(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_metric_type CHECK (metric_type IN ('job_view', 'application', 'shortlist', 'conversion', 'click', 'share')),
    CONSTRAINT chk_metric_value CHECK (metric_value >= 0)
);

-- ============================================================================
-- Table 8: company_subscriptions
-- Purpose: Subscription plans and payments for companies
-- ============================================================================
CREATE TABLE IF NOT EXISTS providers.company_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL, -- References providers.companies.id
    plan_type VARCHAR(50) NOT NULL, -- free, premium, enterprise
    payment_provider VARCHAR(50), -- razorpay, stripe, manual
    payment_id VARCHAR(200), -- Payment ID from payment provider
    amount_paid DECIMAL(12, 2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'INR',
    subscription_start_date DATE NOT NULL,
    subscription_end_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    auto_renew BOOLEAN DEFAULT false,
    features JSONB, -- Features included in this plan
    transaction_log JSONB, -- Payment transaction details
    cancelled_at TIMESTAMP,
    cancellation_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key
    CONSTRAINT fk_subscription_company FOREIGN KEY (company_id) 
        REFERENCES providers.companies(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_plan_type CHECK (plan_type IN ('free', 'premium', 'enterprise')),
    CONSTRAINT chk_payment_provider CHECK (payment_provider IS NULL OR payment_provider IN ('razorpay', 'stripe', 'manual', 'bank_transfer')),
    CONSTRAINT chk_subscription_dates CHECK (subscription_end_date >= subscription_start_date),
    CONSTRAINT chk_amount CHECK (amount_paid >= 0)
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Seekers indexes
CREATE INDEX IF NOT EXISTS idx_seekers_profile_user_id ON seekers.seekers_profile(user_id);
CREATE INDEX IF NOT EXISTS idx_seekers_profile_location ON seekers.seekers_profile USING GIN(preferred_locations);
CREATE INDEX IF NOT EXISTS idx_seekers_skills_profile ON seekers.seekers_skills(seeker_profile_id);
CREATE INDEX IF NOT EXISTS idx_seekers_skills_name ON seekers.seekers_skills(skill_name);
CREATE INDEX IF NOT EXISTS idx_seekers_education_profile ON seekers.seekers_education(seeker_profile_id);
CREATE INDEX IF NOT EXISTS idx_seekers_experience_profile ON seekers.seekers_experience(seeker_profile_id);
CREATE INDEX IF NOT EXISTS idx_seekers_applications_seeker ON seekers.seekers_job_applications(seeker_profile_id);
CREATE INDEX IF NOT EXISTS idx_seekers_applications_job ON seekers.seekers_job_applications(job_id);
CREATE INDEX IF NOT EXISTS idx_seekers_applications_status ON seekers.seekers_job_applications(application_status);
CREATE INDEX IF NOT EXISTS idx_seekers_saved_jobs_seeker ON seekers.seekers_saved_jobs(seeker_profile_id);
CREATE INDEX IF NOT EXISTS idx_seekers_job_alerts_seeker ON seekers.seekers_job_alerts(seeker_profile_id);
CREATE INDEX IF NOT EXISTS idx_seekers_job_alerts_active ON seekers.seekers_job_alerts(is_active);
CREATE INDEX IF NOT EXISTS idx_seekers_skill_tests_seeker ON seekers.seekers_skill_tests(seeker_profile_id);
CREATE INDEX IF NOT EXISTS idx_seekers_skill_tests_company ON seekers.seekers_skill_tests(company_id);

-- Providers indexes
CREATE INDEX IF NOT EXISTS idx_companies_user_id ON providers.companies(user_id);
CREATE INDEX IF NOT EXISTS idx_companies_slug ON providers.companies(company_slug);
CREATE INDEX IF NOT EXISTS idx_companies_status ON providers.companies(company_status);
CREATE INDEX IF NOT EXISTS idx_companies_verified ON providers.companies(is_verified);
CREATE INDEX IF NOT EXISTS idx_company_employees_company ON providers.company_employees(company_id);
CREATE INDEX IF NOT EXISTS idx_company_employees_user ON providers.company_employees(user_id);
CREATE INDEX IF NOT EXISTS idx_jobs_company ON providers.jobs(company_id);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON providers.jobs(job_status);
CREATE INDEX IF NOT EXISTS idx_jobs_admin_status ON providers.jobs(admin_status);
CREATE INDEX IF NOT EXISTS idx_jobs_type ON providers.jobs(job_type);
CREATE INDEX IF NOT EXISTS idx_jobs_location ON providers.jobs(location);
CREATE INDEX IF NOT EXISTS idx_jobs_skills ON providers.jobs USING GIN(required_skills);
CREATE INDEX IF NOT EXISTS idx_jobs_posted_at ON providers.jobs(posted_at DESC);
CREATE INDEX IF NOT EXISTS idx_job_screening_questions_job ON providers.job_screening_questions(job_id);
CREATE INDEX IF NOT EXISTS idx_job_applications_job ON providers.job_applications(job_id);
CREATE INDEX IF NOT EXISTS idx_job_applications_seeker ON providers.job_applications(seeker_profile_id);
CREATE INDEX IF NOT EXISTS idx_job_applications_status ON providers.job_applications(application_status);
CREATE INDEX IF NOT EXISTS idx_job_interviews_application ON providers.job_interviews(application_id);
CREATE INDEX IF NOT EXISTS idx_job_interviews_scheduled ON providers.job_interviews(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_company_analytics_company ON providers.company_analytics(company_id);
CREATE INDEX IF NOT EXISTS idx_company_analytics_job ON providers.company_analytics(job_id);
CREATE INDEX IF NOT EXISTS idx_company_analytics_date ON providers.company_analytics(metric_date);
CREATE INDEX IF NOT EXISTS idx_company_subscriptions_company ON providers.company_subscriptions(company_id);
CREATE INDEX IF NOT EXISTS idx_company_subscriptions_active ON providers.company_subscriptions(is_active);

-- ============================================================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================================================

COMMENT ON SCHEMA seekers IS 'Schema for job seekers (candidates) with profiles, skills, education, experience, applications, and job alerts';
COMMENT ON SCHEMA providers IS 'Schema for job providers (employers/recruiters) with companies, jobs, applications, interviews, and analytics';

COMMENT ON TABLE seekers.seekers_profile IS 'Extended profile for job seekers with resume, expected salary, and preferences';
COMMENT ON TABLE seekers.seekers_skills IS 'Skills of job seekers with proficiency levels';
COMMENT ON TABLE seekers.seekers_education IS 'Education history of job seekers';
COMMENT ON TABLE seekers.seekers_experience IS 'Work experience of job seekers';
COMMENT ON TABLE seekers.seekers_job_applications IS 'Job applications submitted by seekers with status tracking';
COMMENT ON TABLE seekers.seekers_saved_jobs IS 'Jobs saved by seekers for later viewing';
COMMENT ON TABLE seekers.seekers_job_alerts IS 'Job alert preferences and notifications for seekers';
COMMENT ON TABLE seekers.seekers_resume_builder IS 'AI-powered resume builder data and templates';
COMMENT ON TABLE seekers.seekers_skill_tests IS 'Skill tests and certificates earned by seekers';

COMMENT ON TABLE providers.companies IS 'Company profiles with verification, subscription, and basic info';
COMMENT ON TABLE providers.company_employees IS 'Employees and recruiters associated with companies';
COMMENT ON TABLE providers.jobs IS 'Job postings by companies with details, requirements, and admin status';
COMMENT ON TABLE providers.job_screening_questions IS 'Screening questions for job applications';
COMMENT ON TABLE providers.job_applications IS 'Applications received for jobs from seekers';
COMMENT ON TABLE providers.job_interviews IS 'Interview scheduling and management for job applications';
COMMENT ON TABLE providers.company_analytics IS 'Analytics data for companies (views, applications, conversions)';
COMMENT ON TABLE providers.company_subscriptions IS 'Subscription plans and payment transactions for companies';

-- ============================================================================
-- END OF SCHEMA CREATION
-- ============================================================================

