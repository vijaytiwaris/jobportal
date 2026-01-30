// Job Alert Background Job

import Queue from 'bull';
import { Job } from 'bull';
import { jobAlertService } from '@/services/jobAlertService';
import logger from '@/utils/logger';

// Create job alert queue
const jobAlertQueue = new Queue('job-alerts', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
  },
});

// Process job alert jobs
jobAlertQueue.process('process-alerts', async (job: Job<{ type: 'process-alerts' }>) => {
  const { type } = job.data;

  try {
    switch (type) {
      case 'process-alerts':
        await jobAlertService.processAlerts();
        break;
      default:
        throw new Error(`Unknown job alert type: ${type}`);
    }

    logger.info('Job alert job completed successfully');
  } catch (error) {
    logger.error('Job alert job failed:', error);
    throw error;
  }
});

// Add job alert job to queue
export const addJobAlertJob = async (data: { type: 'process-alerts' }, options?: any) => {
  return jobAlertQueue.add('process-alerts', data, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    ...options,
  });
};

// Schedule recurring job alert processing
export const scheduleJobAlertJobs = () => {
  // Process alerts daily at 9 AM
  jobAlertQueue.add('process-alerts', { type: 'process-alerts' }, {
    repeat: { cron: '0 9 * * *' }, // Every day at 9 AM
  });

  // Process alerts weekly on Monday at 9 AM
  jobAlertQueue.add('process-alerts', { type: 'process-alerts' }, {
    repeat: { cron: '0 9 * * 1' }, // Every Monday at 9 AM
  });

  logger.info('Job alert jobs scheduled');
};

// Get job alert queue stats
export const getJobAlertQueueStats = async () => {
  const [waiting, active, completed, failed] = await Promise.all([
    jobAlertQueue.getWaitingCount(),
    jobAlertQueue.getActiveCount(),
    jobAlertQueue.getCompletedCount(),
    jobAlertQueue.getFailedCount(),
  ]);

  return {
    waiting,
    active,
    completed,
    failed,
  };
};

export { jobAlertQueue };

