// Server entry point

import { connectDatabase, connectRedis } from '@/config';
import { appConfig } from '@/config/app';
import logger from '@/utils/logger';
import { scheduleJobAlertJobs } from '@/jobs/jobAlertJob';

const startServer = async (): Promise<void> => {
  try {
    // Start HTTP server first so /health and /api/health are immediately reachable for Docker healthchecks
    const app = await import('./app');
    const server = app.default.listen(appConfig.port, appConfig.host, () => {
      logger.info(`Server running on ${appConfig.host}:${appConfig.port}`);
      logger.info(`Environment: ${appConfig.nodeEnv}`);
      logger.info(`API Documentation: http://${appConfig.host}:${appConfig.port}/docs`);
    });

    // Connect to database (with automatic retry)
    await connectDatabase();
    
    // Connect to Redis (optional - continue even if it fails)
    const redis = await connectRedis();
    if (!redis) {
      logger.warn('Redis is not available. Some features like rate limiting and caching may be limited.');
    } else {
      // Schedule background jobs
      scheduleJobAlertJobs();
    }

    // Graceful shutdown
    const gracefulShutdown = (signal: string) => {
      logger.info(`Received ${signal}. Starting graceful shutdown...`);
      
      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

