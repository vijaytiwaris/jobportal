// Database configuration

import { Pool, PoolClient } from 'pg';
import { DatabaseConfig } from '@/types/database';

export const databaseConfig: DatabaseConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'postgres',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'ekta',
  max: parseInt(process.env.DB_MAX_CONNECTIONS || '10', 10),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
};

// Create PostgreSQL connection pool
export const pool = new Pool(databaseConfig);

// Handle pool errors
pool.on('error', (err, client) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

export const connectDatabase = async (): Promise<void> => {
  try {
    // Test connection
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    console.log(`PostgreSQL Connected: ${databaseConfig.host}:${databaseConfig.port}/${databaseConfig.database}`);
    console.log('Server time:', result.rows[0].now);
    client.release();
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

// Helper function to get a client from the pool
export const getDbClient = async (): Promise<PoolClient> => {
  return await pool.connect();
};

// Helper function to run a query
export const query = async (text: string, params?: any[]) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Executed query', { text, duration, rows: res.rowCount });
    return res;
  } catch (error) {
    console.error('Query error:', error);
    throw error;
  }
};
