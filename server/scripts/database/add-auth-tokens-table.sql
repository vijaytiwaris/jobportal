-- ============================================================================
-- Add Email Verification and Password Reset Tokens Table
-- 
-- NOTE: This file is included in master-database-setup.sql
-- If you run master-database-setup.sql, you don't need to run this file separately
-- 
-- Run this ONLY if you want to add tokens table to existing schema
-- ============================================================================

-- Table for storing verification and reset tokens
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
    CONSTRAINT chk_token_type CHECK (token_type IN ('email_verification', 'password_reset', 'refresh_token')),
    
    -- Indexes
    CONSTRAINT idx_tokens_token ON users.user_tokens(token),
    CONSTRAINT idx_tokens_user_id ON users.user_tokens(user_id),
    CONSTRAINT idx_tokens_type ON users.user_tokens(token_type),
    CONSTRAINT idx_tokens_expires_at ON users.user_tokens(expires_at)
);

-- Table for active refresh tokens (for token blacklisting)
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

-- Indexes for refresh tokens
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON users.refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token ON users.refresh_tokens(token);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires_at ON users.refresh_tokens(expires_at);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_is_revoked ON users.refresh_tokens(is_revoked);

-- Grant permissions
GRANT ALL PRIVILEGES ON users.user_tokens TO postgres;
GRANT ALL PRIVILEGES ON users.refresh_tokens TO postgres;

COMMENT ON TABLE users.user_tokens IS 'Stores email verification and password reset tokens';
COMMENT ON TABLE users.refresh_tokens IS 'Stores active refresh tokens for session management and blacklisting';



