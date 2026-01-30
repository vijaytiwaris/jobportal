-- PostgreSQL Setup Script
-- Run this script as PostgreSQL superuser
-- Note: Using default 'postgres' database. If you want a separate database, change DB_NAME in .env

-- If using default postgres database, you just need to ensure user exists and has privileges:
-- (Default postgres user usually exists, just set the password)

-- Set password for postgres user (if not already set)
ALTER USER postgres WITH PASSWORD 'ekta';

-- Grant all privileges (if needed)
GRANT ALL PRIVILEGES ON DATABASE postgres TO postgres;

-- Connect to the database (this needs to be run separately)
\c postgres

-- Grant schema privileges
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres;

-- Set default privileges for future objects
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;

