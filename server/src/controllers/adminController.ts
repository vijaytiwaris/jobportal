/**
 * Admin Controller
 * 
 * Admin-only endpoints for user management:
 * - GET    /api/admin/users - List all users
 * - GET    /api/admin/users/:id - Get user by ID
 * - PUT    /api/admin/users/:id/status - Update user status
 * - PUT    /api/admin/users/:id/role - Update user role
 * - GET    /api/admin/users/:id/activity - Get user activity logs
 */

import { Request, Response } from 'express';
import { adminService } from '@/services/adminService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class AdminController {
  /**
   * List all users (with pagination and filters)
   * GET /api/admin/users
   */
  listUsers = async (req: Request, res: Response): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string;
      const accountStatus = req.query.status as string;
      const accountType = req.query.role as string;

      const result = await adminService.listUsers({
        page,
        limit,
        search,
        accountStatus,
        accountType,
      });

      sendSuccess(res, result, 'Users retrieved successfully');
    } catch (error: any) {
      logger.error('List users error:', error);
      sendError(res, error.message || 'Failed to list users', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Get user by ID
   * GET /api/admin/users/:id
   */
  getUserById = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.params.id;
      const user = await adminService.getUserById(userId);

      sendSuccess(res, { user }, 'User retrieved successfully');
    } catch (error: any) {
      logger.error('Get user by ID error:', error);
      sendError(res, error.message || 'Failed to get user', error.statusCode || HttpStatus.NOT_FOUND);
    }
  };

  /**
   * Update user status (Active/Suspended/Deleted)
   * PUT /api/admin/users/:id/status
   */
  updateUserStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.params.id;
      const { status, reason } = req.body;

      const user = await adminService.updateUserStatus(userId, status, reason);

      sendSuccess(res, { user }, `User status updated to ${status}`);
    } catch (error: any) {
      logger.error('Update user status error:', error);
      sendError(res, error.message || 'Failed to update user status', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Update user role/account type
   * PUT /api/admin/users/:id/role
   */
  updateUserRole = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.params.id;
      const { role } = req.body;

      const user = await adminService.updateUserRole(userId, role);

      sendSuccess(res, { user }, `User role updated to ${role}`);
    } catch (error: any) {
      logger.error('Update user role error:', error);
      sendError(res, error.message || 'Failed to update user role', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Get user activity logs
   * GET /api/admin/users/:id/activity
   */
  getUserActivity = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.params.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const result = await adminService.getUserActivity(userId, { page, limit });

      sendSuccess(res, result, 'Activity logs retrieved successfully');
    } catch (error: any) {
      logger.error('Get user activity error:', error);
      sendError(res, error.message || 'Failed to get activity logs', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Get dashboard statistics
   * GET /api/admin/dashboard/stats
   */
  getDashboardStats = async (req: Request, res: Response): Promise<void> => {
    try {
      const stats = await adminService.getDashboardStats();
      sendSuccess(res, stats, 'Dashboard statistics retrieved successfully');
    } catch (error: any) {
      logger.error('Get dashboard stats error:', error);
      sendError(res, error.message || 'Failed to get dashboard statistics', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const adminController = new AdminController();

