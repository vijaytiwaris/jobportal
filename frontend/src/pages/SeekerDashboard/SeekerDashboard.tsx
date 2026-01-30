// Seeker Dashboard - Job Seeker's main page after login

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { ROUTES } from '@/constants/routes';
import { jobService } from '@/services/jobService';
import { applicationService } from '@/services/applicationService';
import { profileService } from '@/services/profileService';
import { jobAlertService } from '@/services/jobAlertService';
import { Job } from '@/types/providers';
import { JobAlert } from '@/types/seekers';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import toast from 'react-hot-toast';
import './SeekerDashboard.css';

const SeekerDashboard: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [applicationsCount, setApplicationsCount] = useState(0);
  const [savedJobsCount, setSavedJobsCount] = useState(0);
  const [alertsCount, setAlertsCount] = useState(0);
  const [jobAlerts, setJobAlerts] = useState<JobAlert[]>([]);
  const [profileStrength, setProfileStrength] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch applications count
      const applicationsResponse = await applicationService.getMyApplications();
      if (applicationsResponse.success && applicationsResponse.data) {
        setApplicationsCount(applicationsResponse.data.length);
      }

      // Fetch saved jobs count
      const savedJobsResponse = await jobService.getSavedJobs();
      if (savedJobsResponse.success && savedJobsResponse.data) {
        setSavedJobsCount(savedJobsResponse.data.length);
      }

      // Fetch profile strength
      const profileStrengthResponse = await profileService.getSeekerProfileStrength();
      if (profileStrengthResponse.success && profileStrengthResponse.data) {
        const strength = profileStrengthResponse.data.percentage || profileStrengthResponse.data.strength || 0;
        setProfileStrength(strength);
      }

      // Fetch job alerts
      try {
        const alertsResponse = await jobAlertService.getAlerts();
        console.log('Job alerts response:', alertsResponse);
        if (alertsResponse.success && alertsResponse.data) {
          const alerts = Array.isArray(alertsResponse.data) ? alertsResponse.data : [];
          setJobAlerts(alerts);
          setAlertsCount(alerts.length);
        } else {
          console.warn('Job alerts response not successful:', alertsResponse);
          setJobAlerts([]);
          setAlertsCount(0);
        }
      } catch (error: any) {
        console.error('Error fetching job alerts:', error);
        // If it's a 404 or no alerts exist, that's okay - set to 0
        setJobAlerts([]);
        setAlertsCount(0);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Job Seeker Dashboard - Naukari</title>
        <meta name="description" content="Your job seeker dashboard - Find jobs, manage applications, and build your profile" />
      </Helmet>
      
      <Header />
      
      <div className="seeker-dashboard-container">
        {/* Welcome Section */}
        <div className="seeker-dashboard-hero">
          <div className="seeker-dashboard-hero-content">
            <h1 className="seeker-dashboard-welcome">
              Welcome back, <span className="seeker-dashboard-name">{user?.firstName || 'Job Seeker'}</span>! 👋
            </h1>
            <p className="seeker-dashboard-subtitle">
              Ready to find your dream job? Let's get started!
            </p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="seeker-dashboard-stats">
          <Link to={ROUTES.MY_APPLICATIONS} className="seeker-stat-card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="seeker-stat-icon seeker-stat-icon-applications">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="seeker-stat-content">
              <h3 className="seeker-stat-value">{loading ? '...' : applicationsCount}</h3>
              <p className="seeker-stat-label">My Applications</p>
            </div>
          </Link>

          <Link to={ROUTES.SAVED_JOBS} className="seeker-stat-card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="seeker-stat-icon seeker-stat-icon-saved">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            </div>
            <div className="seeker-stat-content">
              <h3 className="seeker-stat-value">{loading ? '...' : savedJobsCount}</h3>
              <p className="seeker-stat-label">Saved Jobs</p>
            </div>
          </Link>

          <Link to={ROUTES.SEEKER_PROFILE} className="seeker-stat-card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="seeker-stat-icon seeker-stat-icon-profile">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="seeker-stat-content">
              <h3 className="seeker-stat-value">{loading ? '...' : `${profileStrength}%`}</h3>
              <p className="seeker-stat-label">Profile Strength</p>
            </div>
          </Link>

          <Link to={ROUTES.JOB_ALERTS} className="seeker-stat-card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="seeker-stat-icon seeker-stat-icon-alerts">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <div className="seeker-stat-content">
              <h3 className="seeker-stat-value">{loading ? '...' : alertsCount}</h3>
              <p className="seeker-stat-label">Job Alerts</p>
            </div>
          </Link>
        </div>

        {/* Quick Actions */}
        <div className="seeker-dashboard-section">
          <h2 className="seeker-dashboard-section-title">Quick Actions</h2>
          <div className="seeker-dashboard-actions">
            <Link to={ROUTES.PROFILE} className="seeker-action-card">
              <div className="seeker-action-icon seeker-action-icon-profile">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h3 className="seeker-action-title">Complete Profile</h3>
              <p className="seeker-action-description">Build your profile to get better job matches</p>
            </Link>

            <Link to={ROUTES.JOB_SEARCH} className="seeker-action-card">
              <div className="seeker-action-icon seeker-action-icon-search">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="seeker-action-title">Browse Jobs</h3>
              <p className="seeker-action-description">Search and explore job listings</p>
            </Link>

            <Link to={ROUTES.MY_APPLICATIONS} className="seeker-action-card">
              <div className="seeker-action-icon seeker-action-icon-applications">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="seeker-action-title">My Applications</h3>
              <p className="seeker-action-description">Track your job applications</p>
            </Link>

            <Link to={ROUTES.SAVED_JOBS} className="seeker-action-card">
              <div className="seeker-action-icon seeker-action-icon-saved">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
              </div>
              <h3 className="seeker-action-title">Saved Jobs</h3>
              <p className="seeker-action-description">View your saved job listings</p>
            </Link>

            <Link to={ROUTES.SEEKER_PROFILE} className="seeker-action-card">
              <div className="seeker-action-icon seeker-action-icon-resume">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="seeker-action-title">Upload Resume</h3>
              <p className="seeker-action-description">Add your resume to apply faster</p>
            </Link>

            <Link to={ROUTES.SEEKER_PROFILE} className="seeker-action-card">
              <div className="seeker-action-icon seeker-action-icon-skills">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="seeker-action-title">Add Skills</h3>
              <p className="seeker-action-description">Showcase your expertise</p>
            </Link>
          </div>
        </div>

        {/* Job Alerts Notifications */}
        {jobAlerts.length > 0 && (
          <div className="seeker-dashboard-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 className="seeker-dashboard-section-title">Job Alerts</h2>
              <Link to={ROUTES.JOB_ALERTS} style={{ textDecoration: 'none' }}>
                <Button variant="outline" size="sm">
                  Manage Alerts →
                </Button>
              </Link>
            </div>
            <div className="seeker-dashboard-alerts">
              {jobAlerts.slice(0, 3).map((alert) => (
                <div key={alert.id} className="seeker-alert-card">
                  <div className="seeker-alert-header">
                    <div className="seeker-alert-icon">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                      </svg>
                    </div>
                    <div className="seeker-alert-content">
                      <h3 className="seeker-alert-name">{alert.alertName}</h3>
                      <p className="seeker-alert-details">
                        {alert.keywords && <span>{alert.keywords}</span>}
                        {alert.location && <span> • {alert.location}</span>}
                        {alert.jobType && <span> • {alert.jobType.replace('_', ' ')}</span>}
                      </p>
                      <div className="seeker-alert-stats">
                        <span className="seeker-alert-matches">
                          {alert.totalMatches} {alert.totalMatches === 1 ? 'match' : 'matches'} found
                        </span>
                        {alert.lastSentAt && (
                          <span className="seeker-alert-last-sent">
                            Last sent: {new Date(alert.lastSentAt).toLocaleDateString()}
                          </span>
                        )}
                        <span className={`seeker-alert-status ${alert.isActive ? 'active' : 'inactive'}`}>
                          {alert.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="seeker-alert-actions">
                    <Link to={ROUTES.JOB_SEARCH} style={{ textDecoration: 'none' }}>
                      <Button variant="primary" size="sm">
                        View Jobs
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
              {jobAlerts.length > 3 && (
                <div className="seeker-alerts-more">
                  <Link to={ROUTES.JOB_ALERTS} style={{ textDecoration: 'none', color: '#2563eb' }}>
                    View all {jobAlerts.length} alerts →
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Recent Activity */}
        <div className="seeker-dashboard-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 className="seeker-dashboard-section-title">Recent Activity</h2>
            {applicationsCount > 0 && (
              <Link to={ROUTES.MY_APPLICATIONS} style={{ textDecoration: 'none' }}>
                <Button variant="outline" size="sm">
                  View All →
                </Button>
              </Link>
            )}
          </div>
          <div className="seeker-dashboard-activity">
            {loading ? (
              <Loading text="Loading..." />
            ) : applicationsCount === 0 ? (
              <div className="seeker-activity-empty">
                <svg className="seeker-activity-empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="seeker-activity-empty-title">No applications yet</h3>
                <p className="seeker-activity-empty-text">Start applying to jobs to see your activity here</p>
                <Link to={ROUTES.JOB_SEARCH}>
                  <Button variant="primary" size="sm">
                    Browse Jobs
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="seeker-activity-empty">
                <p className="seeker-activity-empty-text">You have {applicationsCount} application{applicationsCount !== 1 ? 's' : ''}</p>
                <Link to={ROUTES.MY_APPLICATIONS}>
                  <Button variant="primary" size="sm">
                    View Applications
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Recommended Jobs */}
        <div className="seeker-dashboard-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 className="seeker-dashboard-section-title">Recommended for You</h2>
            <Link to={ROUTES.JOB_SEARCH} style={{ textDecoration: 'none' }}>
              <button style={{
                padding: '0.5rem 1rem',
                background: '#2563eb',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                fontWeight: '500',
                cursor: 'pointer'
              }}>
                Browse All Jobs →
              </button>
            </Link>
          </div>
          <div className="seeker-dashboard-jobs">
            <div className="seeker-jobs-empty">
              <svg className="seeker-jobs-empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <h3 className="seeker-jobs-empty-title">Start exploring jobs</h3>
              <p className="seeker-jobs-empty-text">Browse thousands of job opportunities and find your perfect match</p>
              <Link to={ROUTES.JOB_SEARCH} className="seeker-jobs-empty-button">
                Browse Jobs
              </Link>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </>
  );
};

export default SeekerDashboard;

