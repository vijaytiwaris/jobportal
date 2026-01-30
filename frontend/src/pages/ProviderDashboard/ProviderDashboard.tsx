// Provider Dashboard - Job Provider's main page after login

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { ROUTES } from '@/constants/routes';
import { jobService } from '@/services/jobService';
import { companyService } from '@/services/companyService';
import { Job, Company } from '@/types/providers';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import toast from 'react-hot-toast';
import './ProviderDashboard.css';

const ProviderDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  useEffect(() => {
    fetchCompany();
  }, []);

  useEffect(() => {
    if (company) {
      fetchJobs();
    }
  }, [company]);

  const fetchCompany = async () => {
    try {
      const response = await companyService.getMyCompany();
      if (response.success && response.data) {
        setCompany(response.data);
      }
    } catch (error: any) {
      // Company might not exist yet, that's okay
    }
  };

  const fetchJobs = async () => {
    if (!company) return;
    
    try {
      setLoading(true);
      const response = await jobService.getCompanyJobs(company.id);
      if (response.success && response.data) {
        setJobs(response.data.jobs || []);
      }
    } catch (error: any) {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!window.confirm('Are you sure you want to delete this job?')) {
      return;
    }

    try {
      const response = await jobService.deleteJob(jobId);
      if (response.success) {
        toast.success('Job deleted successfully');
        fetchJobs();
      } else {
        toast.error(response.message || 'Failed to delete job');
      }
    } catch (error: any) {
      toast.error('Failed to delete job');
    }
  };

  const handleViewJob = (job: Job) => {
    setSelectedJob(job);
    setShowPreviewModal(true);
  };

  const activeJobsCount = jobs.filter(j => j.jobStatus === 'active' && j.adminStatus === 'approved').length;

  return (
    <>
      <Helmet>
        <title>Job Provider Dashboard - Naukari</title>
        <meta name="description" content="Your job provider dashboard - Post jobs, manage applications, and find talent" />
      </Helmet>
      
      <Header />
      
      <div className="provider-dashboard-container">
        {/* Welcome Section */}
        <div className="provider-dashboard-hero">
          <div className="provider-dashboard-hero-content">
            <h1 className="provider-dashboard-welcome">
              Welcome back, <span className="provider-dashboard-name">{user?.firstName || 'Employer'}</span>! 👋
            </h1>
            <p className="provider-dashboard-subtitle">
              Manage your job postings and find the perfect candidates
            </p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="provider-dashboard-stats">
          <div className="provider-stat-card">
            <div className="provider-stat-icon provider-stat-icon-jobs">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div className="provider-stat-content">
              <h3 className="provider-stat-value">{activeJobsCount}</h3>
              <p className="provider-stat-label">Active Jobs</p>
            </div>
          </div>

          <div className="provider-stat-card">
            <div className="provider-stat-icon provider-stat-icon-applications">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="provider-stat-content">
              <h3 className="provider-stat-value">
                {loading ? '...' : jobs.reduce((sum, job) => sum + (job.totalApplications || 0), 0).toLocaleString()}
              </h3>
              <p className="provider-stat-label">Applications</p>
            </div>
          </div>

          <div className="provider-stat-card">
            <div className="provider-stat-icon provider-stat-icon-views">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <div className="provider-stat-content">
              <h3 className="provider-stat-value">
                {loading ? '...' : jobs.reduce((sum, job) => sum + (job.totalViews || 0), 0).toLocaleString()}
              </h3>
              <p className="provider-stat-label">Job Views</p>
            </div>
          </div>

          <div className="provider-stat-card">
            <div className="provider-stat-icon provider-stat-icon-candidates">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 010 8z" />
              </svg>
            </div>
            <div className="provider-stat-content">
              <h3 className="provider-stat-value">0</h3>
              <p className="provider-stat-label">Candidates</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="provider-dashboard-section">
          <h2 className="provider-dashboard-section-title">Quick Actions</h2>
          <div className="provider-dashboard-actions">
            <Link to={ROUTES.JOB_POST} className="provider-action-card">
              <div className="provider-action-icon provider-action-icon-post">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <h3 className="provider-action-title">Post New Job</h3>
              <p className="provider-action-description">Create a new job listing to attract talent</p>
            </Link>

            <Link to={ROUTES.PROVIDER_PROFILE} className="provider-action-card">
              <div className="provider-action-icon provider-action-icon-profile">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="provider-action-title">Company Profile</h3>
              <p className="provider-action-description">Update your company information</p>
            </Link>

            <Link to={ROUTES.JOB_LIST} className="provider-action-card">
              <div className="provider-action-icon provider-action-icon-search">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
              </div>
              <h3 className="provider-action-title">Manage Jobs</h3>
              <p className="provider-action-description">View and manage all your job postings</p>
            </Link>

            <Link to={ROUTES.JOB_SEARCH} className="provider-action-card">
              <div className="provider-action-icon provider-action-icon-search">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="provider-action-title">Browse Jobs</h3>
              <p className="provider-action-description">Search and explore job listings</p>
            </Link>

            <div className="provider-action-card" style={{ opacity: 0.6, cursor: 'not-allowed' }}>
              <div className="provider-action-icon provider-action-icon-analytics">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="provider-action-title">View Analytics</h3>
              <p className="provider-action-description">Track your job posting performance (Coming Soon)</p>
            </div>
          </div>
        </div>

        {/* Recent Applications */}
        <div className="provider-dashboard-section">
          <h2 className="provider-dashboard-section-title">Recent Applications</h2>
          <div className="provider-dashboard-applications">
            <div className="provider-applications-empty">
              <svg className="provider-applications-empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="provider-applications-empty-title">No applications yet</h3>
              <p className="provider-applications-empty-text">Applications will appear here once candidates start applying to your jobs</p>
            </div>
          </div>
        </div>

        {/* Active Jobs */}
        <div className="provider-dashboard-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 className="provider-dashboard-section-title">Your Job Postings</h2>
            {jobs.length > 0 && (
              <Link to={ROUTES.JOB_LIST} style={{ textDecoration: 'none' }}>
                <Button variant="outline" size="sm">
                  View All Jobs →
                </Button>
              </Link>
            )}
          </div>
          <div className="provider-dashboard-jobs">
            {loading ? (
              <div className="provider-jobs-loading">
                <Loading />
              </div>
            ) : jobs.length === 0 ? (
              <div className="provider-jobs-empty">
                <svg className="provider-jobs-empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <h3 className="provider-jobs-empty-title">No job postings yet</h3>
                <p className="provider-jobs-empty-text">Start posting jobs to find the perfect candidates for your company</p>
                <button 
                  className="provider-jobs-empty-button"
                  onClick={() => navigate(ROUTES.JOB_POST)}
                >
                  Post Your First Job
                </button>
              </div>
            ) : (
              <div className="provider-jobs-list">
                {jobs.map((job) => (
                  <div key={job.id} className="provider-job-card">
                    <div className="provider-job-card-header">
                      <div className="provider-job-card-title-section">
                        <h3 className="provider-job-card-title">{job.jobTitle}</h3>
                        <div className="provider-job-card-badges">
                          <span className={`provider-job-badge provider-job-badge-status-${job.jobStatus}`}>
                            {job.jobStatus}
                          </span>
                          <span className={`provider-job-badge provider-job-badge-admin-${job.adminStatus}`}>
                            {job.adminStatus}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="provider-job-card-body">
                      {job.shortDescription && (
                        <p className="provider-job-card-description">{job.shortDescription}</p>
                      )}
                      <div className="provider-job-card-details">
                        <span className="provider-job-detail">
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          {job.jobType.replace('_', ' ')}
                        </span>
                        {job.location && (
                          <span className="provider-job-detail">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {job.location}
                          </span>
                        )}
                        {job.isRemote && (
                          <span className="provider-job-detail">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            Remote
                          </span>
                        )}
                        <span className="provider-job-detail">
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          {job.totalViews} views
                        </span>
                        <span className="provider-job-detail">
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          {job.totalApplications} applications
                        </span>
                      </div>
                    </div>
                    <div className="provider-job-card-actions">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewJob(job)}
                      >
                        View
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => navigate(ROUTES.JOB_EDIT.replace(':id', job.id))}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDeleteJob(job.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Job Preview Modal */}
        {showPreviewModal && selectedJob && (
          <div className="provider-job-modal-overlay" onClick={() => setShowPreviewModal(false)}>
            <div className="provider-job-modal" onClick={(e) => e.stopPropagation()}>
              <div className="provider-job-modal-header">
                <h2 className="provider-job-modal-title">{selectedJob.jobTitle}</h2>
                <button
                  className="provider-job-modal-close"
                  onClick={() => setShowPreviewModal(false)}
                >
                  ×
                </button>
              </div>
              <div className="provider-job-modal-body">
                {selectedJob.shortDescription && (
                  <p className="provider-job-modal-short-desc">{selectedJob.shortDescription}</p>
                )}
                <div className="provider-job-modal-details">
                  <div className="provider-job-modal-detail-row">
                    <span className="provider-job-modal-label">Job Type:</span>
                    <span>{selectedJob.jobType.replace('_', ' ')}</span>
                  </div>
                  {selectedJob.location && (
                    <div className="provider-job-modal-detail-row">
                      <span className="provider-job-modal-label">Location:</span>
                      <span>{selectedJob.location}</span>
                    </div>
                  )}
                  {selectedJob.isRemote && (
                    <div className="provider-job-modal-detail-row">
                      <span className="provider-job-modal-label">Remote:</span>
                      <span>{selectedJob.remoteType?.replace('_', ' ') || 'Yes'}</span>
                    </div>
                  )}
                  {selectedJob.salaryDisclosed && selectedJob.salaryMin && (
                    <div className="provider-job-modal-detail-row">
                      <span className="provider-job-modal-label">Salary:</span>
                      <span>
                        {selectedJob.salaryCurrency} {selectedJob.salaryMin}
                        {selectedJob.salaryMax ? ` - ${selectedJob.salaryMax}` : '+'}
                        {selectedJob.salaryPeriod ? ` ${selectedJob.salaryPeriod.replace('_', ' ')}` : ''}
                      </span>
                    </div>
                  )}
                  <div className="provider-job-modal-detail-row">
                    <span className="provider-job-modal-label">Experience:</span>
                    <span>
                      {selectedJob.experienceMinYears}
                      {selectedJob.experienceMaxYears ? ` - ${selectedJob.experienceMaxYears}` : '+'} years
                    </span>
                  </div>
                  {selectedJob.requiredSkills && selectedJob.requiredSkills.length > 0 && (
                    <div className="provider-job-modal-detail-row">
                      <span className="provider-job-modal-label">Required Skills:</span>
                      <span>{selectedJob.requiredSkills.join(', ')}</span>
                    </div>
                  )}
                  <div className="provider-job-modal-detail-row">
                    <span className="provider-job-modal-label">Status:</span>
                    <span>{selectedJob.jobStatus} / {selectedJob.adminStatus}</span>
                  </div>
                </div>
                <div className="provider-job-modal-description">
                  <h3>Job Description</h3>
                  <div className="provider-job-modal-description-content">
                    {selectedJob.jobDescription.split('\n').map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                </div>
              </div>
              <div className="provider-job-modal-footer">
                <Button
                  variant="outline"
                  onClick={() => setShowPreviewModal(false)}
                >
                  Close
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    setShowPreviewModal(false);
                    navigate(ROUTES.JOB_EDIT.replace(':id', selectedJob.id));
                  }}
                >
                  Edit Job
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <Footer />
    </>
  );
};

export default ProviderDashboard;

