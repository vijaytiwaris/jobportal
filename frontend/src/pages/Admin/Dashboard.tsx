// Admin Dashboard - Main admin page

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { ROUTES } from '@/constants/routes';
import { adminService } from '@/services/adminService';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import './Dashboard.css';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalSeekers: 0,
    totalProviders: 0,
    totalAdmins: 0,
    totalJobs: 0,
    pendingJobs: 0,
    totalApplications: 0,
  });

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const response = await adminService.getDashboardStats();
      if (response.success && response.data) {
        setStats({
          totalUsers: response.data.users.total,
          totalSeekers: response.data.users.seekers,
          totalProviders: response.data.users.providers,
          totalAdmins: response.data.users.admins,
          totalJobs: response.data.jobs.total,
          pendingJobs: response.data.jobs.pending,
          totalApplications: response.data.applications.total,
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Admin Dashboard - Naukari</title>
        <meta name="description" content="Admin dashboard for managing the platform" />
      </Helmet>

      <Header />

      <div className="admin-dashboard-container">
        {/* Welcome Section */}
        <div className="admin-dashboard-hero">
          <div className="admin-dashboard-hero-content">
            <h1 className="admin-dashboard-welcome">
              Welcome, <span className="admin-dashboard-name">{user?.firstName || 'Admin'}</span>! 👋
            </h1>
            <p className="admin-dashboard-subtitle">
              Manage jobs, users, and platform settings
            </p>
          </div>
        </div>

        {/* Stats Section */}
        <div className="admin-dashboard-stats">
          <div className="admin-stat-card">
            <div className="admin-stat-icon admin-stat-icon-users">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <div className="admin-stat-content">
              <div className="admin-stat-value">
                {loading ? '...' : stats.totalUsers.toLocaleString()}
              </div>
              <div className="admin-stat-label">Total Users</div>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon admin-stat-icon-seekers">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div className="admin-stat-content">
              <div className="admin-stat-value">
                {loading ? '...' : stats.totalSeekers.toLocaleString()}
              </div>
              <div className="admin-stat-label">Seekers</div>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon admin-stat-icon-providers">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div className="admin-stat-content">
              <div className="admin-stat-value">
                {loading ? '...' : stats.totalProviders.toLocaleString()}
              </div>
              <div className="admin-stat-label">Providers</div>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon admin-stat-icon-admins">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div className="admin-stat-content">
              <div className="admin-stat-value">
                {loading ? '...' : stats.totalAdmins.toLocaleString()}
              </div>
              <div className="admin-stat-label">Admins</div>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon admin-stat-icon-jobs">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="admin-stat-content">
              <div className="admin-stat-value">
                {loading ? '...' : stats.totalJobs.toLocaleString()}
              </div>
              <div className="admin-stat-label">Total Jobs</div>
            </div>
          </div>

          <div className="admin-stat-card admin-stat-card-pending">
            <div className="admin-stat-icon admin-stat-icon-pending">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="admin-stat-content">
              <div className="admin-stat-value">
                {loading ? '...' : stats.pendingJobs.toLocaleString()}
              </div>
              <div className="admin-stat-label">Pending Jobs</div>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon admin-stat-icon-applications">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="admin-stat-content">
              <div className="admin-stat-value">
                {loading ? '...' : stats.totalApplications.toLocaleString()}
              </div>
              <div className="admin-stat-label">Applications</div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="admin-dashboard-section">
          <h2 className="admin-dashboard-section-title">Quick Actions</h2>
          <div className="admin-dashboard-actions">
            <Link to={ROUTES.ADMIN_JOB_MODERATION} className="admin-action-card">
              <div className="admin-action-icon admin-action-icon-moderation">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="admin-action-title">Job Moderation</h3>
              <p className="admin-action-description">Review and approve pending jobs</p>
              {stats.pendingJobs > 0 && (
                <span className="admin-action-badge">{stats.pendingJobs} pending</span>
              )}
            </Link>

            <div className="admin-action-card admin-action-card-disabled">
              <div className="admin-action-icon admin-action-icon-users">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h3 className="admin-action-title">User Management</h3>
              <p className="admin-action-description">Manage users and accounts</p>
              <span className="admin-action-badge">Coming Soon</span>
            </div>

            <div className="admin-action-card admin-action-card-disabled">
              <div className="admin-action-icon admin-action-icon-analytics">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="admin-action-title">Analytics</h3>
              <p className="admin-action-description">View platform statistics</p>
              <span className="admin-action-badge">Coming Soon</span>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="admin-dashboard-section">
          <h2 className="admin-dashboard-section-title">Recent Activity</h2>
          <div className="admin-dashboard-activity">
            {loading ? (
              <Loading text="Loading..." />
            ) : (
              <div className="admin-activity-empty">
                <svg className="admin-activity-empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="admin-activity-empty-title">No recent activity</h3>
                <p className="admin-activity-empty-text">Activity will appear here as you manage the platform</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default AdminDashboard;

