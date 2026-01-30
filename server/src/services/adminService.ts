/**
 * Admin Service
 * Business logic for admin user management
 */

import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { usersSchemaRepository } from '@/repositories/usersSchemaRepository';
import { jobRepository } from '@/repositories/jobRepository';
import { applicationRepository } from '@/repositories/applicationRepository';
import { query } from '@/config/database';

interface ListUsersOptions {
  page: number;
  limit: number;
  search?: string;
  accountStatus?: string;
  accountType?: string;
}

interface PaginationResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

class AdminService {
  /**
   * List all users with pagination and filters
   */
  async listUsers(options: ListUsersOptions): Promise<PaginationResult<any>> {
    try {
      const { page, limit, search, accountStatus, accountType } = options;
      const offset = (page - 1) * limit;

      // Build query conditions
      let whereConditions: string[] = [];
      let queryParams: any[] = [];
      let paramIndex = 1;

      if (search) {
        whereConditions.push(`(
          uc.username ILIKE $${paramIndex} OR 
          uc.email ILIKE $${paramIndex} OR
          uai.first_name ILIKE $${paramIndex} OR
          uai.last_name ILIKE $${paramIndex}
        )`);
        queryParams.push(`%${search}%`);
        paramIndex++;
      }

      if (accountStatus) {
        whereConditions.push(`uai.account_status = $${paramIndex}`);
        queryParams.push(accountStatus);
        paramIndex++;
      }

      if (accountType) {
        whereConditions.push(`uai.account_type = $${paramIndex}`);
        queryParams.push(accountType);
        paramIndex++;
      }

      const whereClause = whereConditions.length > 0 
        ? `WHERE ${whereConditions.join(' AND ')}` 
        : '';

      // Get total count
      const countQuery = `
        SELECT COUNT(*) as total
        FROM users.users_credentials uc
        LEFT JOIN users.users_account_info uai ON uc.id = uai.user_id
        ${whereClause}
      `;
      const countResult = await query(countQuery, queryParams);
      const total = parseInt(countResult.rows[0].total, 10);

      // Get users
      const usersQuery = `
        SELECT 
          uc.id,
          uc.username,
          uc.email,
          uc.created_at as account_created_at,
          uai.first_name,
          uai.last_name,
          uai.display_name,
          uai.account_type,
          uai.account_status,
          uai.email_verified,
          uai.phone_verified,
          uai.profile_image_url,
          uai.created_at as profile_created_at
        FROM users.users_credentials uc
        LEFT JOIN users.users_account_info uai ON uc.id = uai.user_id
        ${whereClause}
        ORDER BY uc.created_at DESC
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `;
      queryParams.push(limit, offset);
      
      const usersResult = await query(usersQuery, queryParams);

      const users = usersResult.rows.map((row) => ({
        id: row.id,
        username: row.username,
        email: row.email,
        firstName: row.first_name,
        lastName: row.last_name,
        displayName: row.display_name,
        accountType: row.account_type,
        accountStatus: row.account_status,
        emailVerified: row.email_verified,
        phoneVerified: row.phone_verified,
        profileImageUrl: row.profile_image_url,
        accountCreatedAt: row.account_created_at,
        profileCreatedAt: row.profile_created_at,
      }));

      return {
        data: users,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error: any) {
      logger.error('List users error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to list users',
      };
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string): Promise<any> {
    try {
      const credentials = await usersSchemaRepository.findCredentialsById(userId);
      if (!credentials) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User not found',
        };
      }

      const accountInfo = await usersSchemaRepository.findAccountInfoByUserId(userId);
      
      // Get last login
      const loginQuery = `
        SELECT login_at, ip_address, device_type, user_agent
        FROM users.users_logging_details
        WHERE user_id = $1
        ORDER BY login_at DESC
        LIMIT 1
      `;
      const loginResult = await query(loginQuery, [userId]);

      return {
        id: credentials.id,
        username: credentials.username,
        email: credentials.email,
        firstName: accountInfo?.first_name,
        lastName: accountInfo?.last_name,
        displayName: accountInfo?.display_name,
        phone: accountInfo?.phone,
        accountType: accountInfo?.account_type,
        accountStatus: accountInfo?.account_status,
        emailVerified: accountInfo?.email_verified,
        phoneVerified: accountInfo?.phone_verified,
        profileImageUrl: accountInfo?.profile_image_url,
        bio: accountInfo?.bio,
        websiteUrl: accountInfo?.website_url,
        accountCreatedAt: accountInfo?.account_created_at,
        lastLogin: loginResult.rows[0] ? {
          loginAt: loginResult.rows[0].login_at,
          ipAddress: loginResult.rows[0].ip_address,
          deviceType: loginResult.rows[0].device_type,
          userAgent: loginResult.rows[0].user_agent,
        } : null,
      };
    } catch (error: any) {
      logger.error('Get user by ID error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get user',
      };
    }
  }

  /**
   * Update user status
   */
  async updateUserStatus(userId: string, status: string, reason?: string): Promise<any> {
    try {
      const validStatuses = ['active', 'suspended', 'deleted', 'pending'];
      if (!validStatuses.includes(status)) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
        };
      }

      const accountInfo = await usersSchemaRepository.findAccountInfoByUserId(userId);
      if (!accountInfo) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User account info not found',
        };
      }

      // Update status
      await usersSchemaRepository.updateAccountInfo(userId, {
        accountStatus: status as 'active' | 'suspended' | 'deleted' | 'pending',
      });

      // Log status change if reason provided
      if (reason) {
        logger.info(`User ${userId} status changed to ${status}. Reason: ${reason}`);
      }

      // Get updated user
      return await this.getUserById(userId);
    } catch (error: any) {
      logger.error('Update user status error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update user status',
      };
    }
  }

  /**
   * Update user role/account type
   */
  async updateUserRole(userId: string, role: string): Promise<any> {
    try {
      const validRoles = ['personal', 'business', 'enterprise'];
      if (!validRoles.includes(role)) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: `Invalid role. Must be one of: ${validRoles.join(', ')}`,
        };
      }

      const accountInfo = await usersSchemaRepository.findAccountInfoByUserId(userId);
      if (!accountInfo) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User account info not found',
        };
      }

      // Update role
      await usersSchemaRepository.updateAccountInfo(userId, {
        accountType: role as 'personal' | 'business' | 'enterprise',
      });

      logger.info(`User ${userId} role changed to ${role}`);

      // Get updated user
      return await this.getUserById(userId);
    } catch (error: any) {
      logger.error('Update user role error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update user role',
      };
    }
  }

  /**
   * Get user activity logs
   */
  async getUserActivity(userId: string, options: { page: number; limit: number }): Promise<PaginationResult<any>> {
    try {
      const { page, limit } = options;
      const offset = (page - 1) * limit;

      // Verify user exists
      const credentials = await usersSchemaRepository.findCredentialsById(userId);
      if (!credentials) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User not found',
        };
      }

      // Get total count
      const countQuery = `
        SELECT COUNT(*) as total
        FROM users.users_logging_details
        WHERE user_id = $1
      `;
      const countResult = await query(countQuery, [userId]);
      const total = parseInt(countResult.rows[0].total, 10);

      // Get activity logs
      const logsQuery = `
        SELECT 
          id,
          login_at,
          logout_at,
          ip_address,
          user_agent,
          device_type,
          browser,
          operating_system,
          location_country,
          location_city,
          login_status,
          failure_reason,
          login_method,
          duration_minutes,
          created_at
        FROM users.users_logging_details
        WHERE user_id = $1
        ORDER BY login_at DESC
        LIMIT $2 OFFSET $3
      `;
      const logsResult = await query(logsQuery, [userId, limit, offset]);

      const logs = logsResult.rows.map((row) => ({
        id: row.id,
        loginAt: row.login_at,
        logoutAt: row.logout_at,
        ipAddress: row.ip_address,
        userAgent: row.user_agent,
        deviceType: row.device_type,
        browser: row.browser,
        operatingSystem: row.operating_system,
        locationCountry: row.location_country,
        locationCity: row.location_city,
        loginStatus: row.login_status,
        failureReason: row.failure_reason,
        loginMethod: row.login_method,
        durationMinutes: row.duration_minutes,
        createdAt: row.created_at,
      }));

      return {
        data: logs,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error: any) {
      logger.error('Get user activity error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get user activity',
      };
    }
  }
  /**
   * Get dashboard statistics
   */
  async getDashboardStats(): Promise<{
    users: { total: number; seekers: number; providers: number; admins: number };
    jobs: { total: number; pending: number };
    applications: { total: number };
  }> {
    try {
      const [userCounts, jobCounts, applicationsCount] = await Promise.all([
        usersSchemaRepository.getUserCountsByAccountType(),
        jobRepository.getJobCountsByAdminStatus(),
        applicationRepository.getTotalApplicationsCount(),
      ]);

      return {
        users: {
          total: userCounts.total,
          seekers: userCounts.seekers,
          providers: userCounts.providers,
          admins: userCounts.admins,
        },
        jobs: {
          total: jobCounts.all,
          pending: jobCounts.pending,
        },
        applications: {
          total: applicationsCount,
        },
      };
    } catch (error: any) {
      logger.error('Get dashboard stats error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get dashboard statistics',
      };
    }
  }
}

export const adminService = new AdminService();


