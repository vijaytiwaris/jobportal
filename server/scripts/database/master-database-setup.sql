-- ============================================================================
-- Master Database Setup Script
-- Purpose: Check and create all required tables if they don't exist
-- Usage: Run this file to ensure all database tables are set up correctly
-- ============================================================================

-- ============================================================================
-- STEP 1: Create Schema
-- ============================================================================

-- Create the 'users' schema if it doesn't exist
CREATE SCHEMA IF NOT EXISTS users;

-- Set search path to use users schema
SET search_path TO users, public;

-- ============================================================================
-- STEP 2: Check and Create Core Tables
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Table 1: users_credentials
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users.users_credentials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_password_temporary BOOLEAN DEFAULT false,
    password_expires_at TIMESTAMP,
    failed_login_attempts INTEGER DEFAULT 0,
    account_locked_until TIMESTAMP,
    last_password_reset_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT chk_username_length CHECK (LENGTH(username) >= 3 AND LENGTH(username) <= 100),
    CONSTRAINT chk_email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT chk_failed_attempts CHECK (failed_login_attempts >= 0)
);

-- ----------------------------------------------------------------------------
-- Table 2: users_account_info
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users.users_account_info (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL, -- References users_credentials.id
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    display_name VARCHAR(150),
    phone VARCHAR(20),
    date_of_birth DATE,
    gender VARCHAR(20),
    country VARCHAR(100),
    city VARCHAR(100),
    address TEXT,
    profile_image_url VARCHAR(500),
    bio TEXT,
    website_url VARCHAR(500),
    account_type VARCHAR(50) DEFAULT 'seeker', -- seeker, provider, personal, business, enterprise
    account_status VARCHAR(50) DEFAULT 'active', -- active, suspended, deleted
    email_verified BOOLEAN DEFAULT false,
    phone_verified BOOLEAN DEFAULT false,
    account_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    account_activated_at TIMESTAMP,
    account_deactivated_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_user_credentials FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_account_status CHECK (account_status IN ('active', 'suspended', 'deleted', 'pending')),
    CONSTRAINT chk_account_type CHECK (account_type IN ('seeker', 'provider', 'personal', 'business', 'enterprise')),
    CONSTRAINT chk_first_name CHECK (LENGTH(first_name) >= 1 AND LENGTH(first_name) <= 100),
    CONSTRAINT chk_last_name CHECK (LENGTH(last_name) >= 1 AND LENGTH(last_name) <= 100)
);

-- ----------------------------------------------------------------------------
-- Table 3: users_logging_details
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users.users_logging_details (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL, -- References users_credentials.id
    login_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    logout_at TIMESTAMP,
    ip_address INET,
    user_agent TEXT,
    device_type VARCHAR(50), -- desktop, mobile, tablet
    browser VARCHAR(100),
    operating_system VARCHAR(100),
    location_country VARCHAR(100),
    location_city VARCHAR(100),
    session_token VARCHAR(500),
    refresh_token VARCHAR(500),
    login_status VARCHAR(20) DEFAULT 'success', -- success, failed, blocked
    failure_reason TEXT,
    login_method VARCHAR(50) DEFAULT 'password', -- password, oauth, magic_link, etc.
    duration_minutes INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_user_credentials_logging FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_login_status CHECK (login_status IN ('success', 'failed', 'blocked', 'expired')),
    CONSTRAINT chk_login_method CHECK (login_method IN ('password', 'oauth', 'magic_link', 'biometric', '2fa', 'sso')),
    CONSTRAINT chk_device_type CHECK (device_type IN ('desktop', 'mobile', 'tablet', 'unknown'))
);

-- ============================================================================
-- STEP 3: Check and Create Auth Token Tables
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Table 4: user_tokens (Email Verification & Password Reset)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users.user_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    token VARCHAR(500) NOT NULL,
    token_type VARCHAR(50) NOT NULL, -- 'email_verification', 'password_reset', 'refresh_token'
    expires_at TIMESTAMP NOT NULL,
    is_used BOOLEAN DEFAULT false,
    used_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_user_tokens_credentials FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_token_type CHECK (token_type IN ('email_verification', 'password_reset', 'refresh_token'))
);

-- ----------------------------------------------------------------------------
-- Table 5: refresh_tokens (Session Management)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users.refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    token VARCHAR(500) UNIQUE NOT NULL,
    device_info TEXT,
    ip_address INET,
    expires_at TIMESTAMP NOT NULL,
    is_revoked BOOLEAN DEFAULT false,
    revoked_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_refresh_tokens_credentials FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

-- ============================================================================
-- STEP 4: Create Indexes
-- ============================================================================

-- Indexes for users_credentials
CREATE INDEX IF NOT EXISTS idx_credentials_username ON users.users_credentials(username);
CREATE INDEX IF NOT EXISTS idx_credentials_email ON users.users_credentials(email);
CREATE INDEX IF NOT EXISTS idx_credentials_account_locked ON users.users_credentials(account_locked_until) WHERE account_locked_until IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_credentials_created_at ON users.users_credentials(created_at DESC);

-- Indexes for users_account_info
CREATE INDEX IF NOT EXISTS idx_account_info_user_id ON users.users_account_info(user_id);
CREATE INDEX IF NOT EXISTS idx_account_info_account_status ON users.users_account_info(account_status);
CREATE INDEX IF NOT EXISTS idx_account_info_email_verified ON users.users_account_info(email_verified) WHERE email_verified = true;
CREATE INDEX IF NOT EXISTS idx_account_info_account_type ON users.users_account_info(account_type);
CREATE INDEX IF NOT EXISTS idx_account_info_created_at ON users.users_account_info(account_created_at DESC);

-- Indexes for users_logging_details
CREATE INDEX IF NOT EXISTS idx_logging_user_id ON users.users_logging_details(user_id);
CREATE INDEX IF NOT EXISTS idx_logging_login_at ON users.users_logging_details(login_at DESC);
CREATE INDEX IF NOT EXISTS idx_logging_ip_address ON users.users_logging_details(ip_address);
CREATE INDEX IF NOT EXISTS idx_logging_login_status ON users.users_logging_details(login_status);
CREATE INDEX IF NOT EXISTS idx_logging_session_token ON users.users_logging_details(session_token) WHERE session_token IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_logging_user_login ON users.users_logging_details(user_id, login_at DESC);

-- Indexes for user_tokens
CREATE INDEX IF NOT EXISTS idx_tokens_token ON users.user_tokens(token);
CREATE INDEX IF NOT EXISTS idx_tokens_user_id ON users.user_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_tokens_type ON users.user_tokens(token_type);
CREATE INDEX IF NOT EXISTS idx_tokens_expires_at ON users.user_tokens(expires_at);

-- Indexes for refresh_tokens
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON users.refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token ON users.refresh_tokens(token);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires_at ON users.refresh_tokens(expires_at);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_is_revoked ON users.refresh_tokens(is_revoked);

-- ============================================================================
-- STEP 5: Create Functions and Triggers
-- ============================================================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION users.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for users_credentials
DROP TRIGGER IF EXISTS update_credentials_updated_at ON users.users_credentials;
CREATE TRIGGER update_credentials_updated_at
    BEFORE UPDATE ON users.users_credentials
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Trigger for users_account_info
DROP TRIGGER IF EXISTS update_account_info_updated_at ON users.users_account_info;
CREATE TRIGGER update_account_info_updated_at
    BEFORE UPDATE ON users.users_account_info
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Function to calculate session duration when logout occurs
CREATE OR REPLACE FUNCTION users.calculate_session_duration()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.logout_at IS NOT NULL AND OLD.logout_at IS NULL THEN
        NEW.duration_minutes = EXTRACT(EPOCH FROM (NEW.logout_at - NEW.login_at)) / 60;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to calculate session duration
DROP TRIGGER IF EXISTS calculate_duration_on_logout ON users.users_logging_details;
CREATE TRIGGER calculate_duration_on_logout
    BEFORE UPDATE ON users.users_logging_details
    FOR EACH ROW
    EXECUTE FUNCTION users.calculate_session_duration();

-- ============================================================================
-- STEP 6: Grant Permissions
-- ============================================================================

-- Grant permissions to postgres user
GRANT ALL PRIVILEGES ON SCHEMA users TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA users TO postgres;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA users TO postgres;

-- Set default privileges for future objects
ALTER DEFAULT PRIVILEGES IN SCHEMA users GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES IN SCHEMA users GRANT ALL ON SEQUENCES TO postgres;

-- ============================================================================
-- STEP 7: Add Table Comments
-- ============================================================================

COMMENT ON SCHEMA users IS 'User management schema containing credentials, account info, logging details, and auth tokens';

COMMENT ON TABLE users.users_credentials IS 'Stores user authentication credentials (username, password, email)';
COMMENT ON TABLE users.users_account_info IS 'Stores user account creation information and profile details';
COMMENT ON TABLE users.users_logging_details IS 'Stores user login sessions and activity logging';
COMMENT ON TABLE users.user_tokens IS 'Stores email verification and password reset tokens';
COMMENT ON TABLE users.refresh_tokens IS 'Stores active refresh tokens for session management and blacklisting';

-- ============================================================================
-- STEP 8: Verify Tables Exist (Check Query)
-- ============================================================================
