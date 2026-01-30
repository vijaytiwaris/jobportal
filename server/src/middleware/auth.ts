// Authentication middleware

import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '@/utils/encryption';
import { sendUnauthorized } from '@/utils/response';
import { userRepository } from '@/repositories';
import { RequestWithUser } from '@/types/common';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

/**
 * Verify JWT token and attach user to request
 */
export const authenticate = async (
  req: RequestWithUser,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      sendUnauthorized(res, 'Access token is required');
      return;
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);
    
    // Try new users schema first, fallback to old schema
    try {
      const { usersSchemaRepository } = await import('@/repositories/usersSchemaRepository');
      const credentials = await usersSchemaRepository.findCredentialsById(decoded.userId);
      
      if (credentials) {
        const accountInfo = await usersSchemaRepository.findAccountInfoByUserId(decoded.userId);
        if (accountInfo && accountInfo.account_status === 'active') {
          (req as any).user = {
            userId: credentials.id,
            email: credentials.email,
            username: credentials.username,
            role: accountInfo.account_type,
          };
          logger.info(`Authentication successful for userId: ${credentials.id} (new schema)`);
          next();
          return;
        } else {
          logger.warn(`Account info not found or inactive for userId: ${decoded.userId}`);
        }
      } else {
        logger.warn(`Credentials not found for userId: ${decoded.userId} in new schema, trying old schema`);
      }
    } catch (error: any) {
      logger.warn(`Error checking new schema for userId: ${decoded.userId}`, error.message);
      // Fallback to old user repository
    }
    
    // Fallback to old user repository
    try {
      const user = await userRepository.findById(decoded.userId);
      if (!user || !user.isActive) {
        logger.error(`User not found or inactive for userId: ${decoded.userId}`);
        sendUnauthorized(res, 'Invalid or expired token - User not found');
        return;
      }

      (req as any).user = {
        userId: user.id,
        id: user.id,
        email: user.email,
        role: user.role,
      };
      logger.info(`Authentication successful for userId: ${user.id} (old schema)`);
      next();
      return;
    } catch (error: any) {
      // Check if it's a "not found" error
      if (error.statusCode === HttpStatus.NOT_FOUND || error.message?.includes('not found')) {
        logger.error(`User not found in old schema for userId: ${decoded.userId}`);
        sendUnauthorized(res, 'Invalid or expired token - User not found');
        return;
      }
      logger.error(`Error finding user in old schema for userId: ${decoded.userId}`, error);
      sendUnauthorized(res, 'Invalid or expired token - User lookup failed');
      return;
    }
  } catch (error: any) {
    logger.error('Authentication middleware error:', error);
    sendUnauthorized(res, 'Invalid or expired token');
  }
};

/**
 * Check if user has required role
 */
export const authorize = (...roles: string[]) => {
  return (req: RequestWithUser, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendUnauthorized(res, 'Authentication required');
      return;
    }

    if (!roles.includes(req.user.role)) {
      sendUnauthorized(res, 'Insufficient permissions');
      return;
    }

    next();
  };
};

/**
 * Optional authentication - doesn't fail if no token
 */
export const optionalAuth = async (
  req: RequestWithUser,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyToken(token);
      
      try {
        const user = await userRepository.findById(decoded.userId);
        if (user && user.isActive) {
          req.user = {
            id: user.id,
            email: user.email,
            role: user.role,
          };
        }
      } catch (error) {
        // User not found or invalid token, continue without authentication
      }
    }

    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

