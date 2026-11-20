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
  console.error('Unexpected error on idle client:', err);
});

export const connectDatabase = async (retries = 5, delay = 3000): Promise<void> => {
  for (let i = 1; i <= retries; i++) {
    try {
      // Test connection
      const client = await pool.connect();
      const result = await client.query('SELECT NOW()');
      console.log(`PostgreSQL Connected: ${databaseConfig.host}:${databaseConfig.port}/${databaseConfig.database}`);
      console.log('Server time:', result.rows[0].now);
      client.release();
      return;
    } catch (error) {
      console.error(`Database connection attempt ${i}/${retries} failed:`, error);
      if (i < retries) {
        console.log(`Retrying database connection in ${delay / 1000}s...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      } else {
        console.error('All database connection attempts failed. Continuing to run HTTP server for healthchecks.');
      }
    }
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
