// Admin middleware - Check if user is admin

import { Request, Response, NextFunction } from 'express';
import { sendUnauthorized } from '@/utils/response';
import { RequestWithUser } from '@/types/common';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

/**
 * Require admin role - Check if user has admin account_type
 */
export const requireAdmin = (
  req: RequestWithUser,
  res: Response,
  next: NextFunction
): void => {
  try {
    if (!req.user) {
      logger.warn('Admin access attempted without authentication');
      sendUnauthorized(res, 'Authentication required');
      return;
    }

    // Check if user role is 'admin' (from account_type)
    const userRole = (req as any).user?.role || req.user?.role;
    const userId = (req as any).user?.userId || req.user?.id;
    
    if (userRole !== 'admin') {
      logger.warn(`Admin access denied for user ${userId} with role: ${userRole}`);
      sendUnauthorized(res, 'Admin access required');
      return;
    }

    logger.info(`Admin access granted for user ${userId}`);
    next();
  } catch (error: any) {
    logger.error('Admin middleware error:', error);
    sendUnauthorized(res, 'Admin verification failed');
  }
};

