// Job List page - List and manage company's jobs

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { jobService } from '@/services/jobService';
import { companyService } from '@/services/companyService';
import { Job, Company, JobStatus } from '@/types/providers';
import { ROUTES } from '@/constants/routes';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import toast from 'react-hot-toast';
import './JobList.css';

const JobList: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<JobStatus | 'all'>('all');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  useEffect(() => {
    fetchCompany();
  }, []);

  useEffect(() => {
    if (company) {
      fetchJobs();
    }
  }, [company, filterStatus]);

  const fetchCompany = async () => {
    try {
      const response = await companyService.getMyCompany();
      if (response.success && response.data) {
        setCompany(response.data);
      } else {
        toast.error('Company profile not found');
        navigate(ROUTES.PROVIDER_DASHBOARD);
      }
    } catch (error: any) {
      toast.error('Failed to load company profile');
      navigate(ROUTES.PROVIDER_DASHBOARD);
    }
  };

  const fetchJobs = async () => {
    if (!company) return;
    
    try {
      setLoading(true);
      const filters: any = {};
      if (filterStatus !== 'all') {
        filters.jobStatus = filterStatus;
      }
      
      const response = await jobService.getCompanyJobs(company.id, filters);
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
    if (!window.confirm('Are you sure you want to delete this job? This action cannot be undone.')) {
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

  const handleEditJob = (jobId: string) => {
    navigate(`${ROUTES.JOB_EDIT}/${jobId}`);
  };

  const getStatusBadgeClass = (status: JobStatus, adminStatus?: string) => {
    if (adminStatus === 'pending') return 'status-badge-pending';
    if (adminStatus === 'rejected') return 'status-badge-rejected';
    if (status === 'active' && adminStatus === 'approved') return 'status-badge-active';
    if (status === 'draft') return 'status-badge-draft';
    if (status === 'paused') return 'status-badge-paused';
    if (status === 'closed') return 'status-badge-closed';
    return 'status-badge-default';
  };

  const getStatusText = (status: JobStatus, adminStatus?: string) => {
    if (adminStatus === 'pending') return 'Pending Approval';
    if (adminStatus === 'rejected') return 'Rejected';
    if (status === 'active' && adminStatus === 'approved') return 'Active';
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const filteredJobs = filterStatus === 'all' 
    ? jobs 
    : jobs.filter(job => job.jobStatus === filterStatus);

  const stats = {
    all: jobs.length,
    draft: jobs.filter(j => j.jobStatus === 'draft').length,
    active: jobs.filter(j => j.jobStatus === 'active' && j.adminStatus === 'approved').length,
    paused: jobs.filter(j => j.jobStatus === 'paused').length,
    closed: jobs.filter(j => j.jobStatus === 'closed').length,
  };

  if (loading && !company) {
    return <Loading text="Loading..." />;
  }

  return (
    <>
      <Helmet>
        <title>My Job Postings - Naukari</title>
        <meta name="description" content="Manage your job postings" />
      </Helmet>

      <Header />
      
      <div className="job-list-container">
        <div className="job-list-header">
          <div className="job-list-header-content">
            <h1 className="job-list-title">My Job Postings</h1>
            <p className="job-list-subtitle">Manage and track all your job listings</p>
          </div>
          <Button
            variant="primary"
            onClick={() => navigate(ROUTES.JOB_POST)}
          >
            + Post New Job
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="job-list-stats">
          <div className="job-stat-card" onClick={() => setFilterStatus('all')}>
            <div className="job-stat-number">{stats.all}</div>
            <div className="job-stat-label">Total Jobs</div>
          </div>
          <div className="job-stat-card" onClick={() => setFilterStatus('draft')}>
            <div className="job-stat-number">{stats.draft}</div>
            <div className="job-stat-label">Draft</div>
          </div>
          <div className="job-stat-card" onClick={() => setFilterStatus('active')}>
            <div className="job-stat-number">{stats.active}</div>
            <div className="job-stat-label">Active</div>
          </div>
          <div className="job-stat-card" onClick={() => setFilterStatus('paused')}>
            <div className="job-stat-number">{stats.paused}</div>
            <div className="job-stat-label">Paused</div>
          </div>
          <div className="job-stat-card" onClick={() => setFilterStatus('closed')}>
            <div className="job-stat-number">{stats.closed}</div>
            <div className="job-stat-label">Closed</div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="job-list-filters">
          <button
            className={`filter-tab ${filterStatus === 'all' ? 'active' : ''}`}
            onClick={() => setFilterStatus('all')}
          >
            All ({stats.all})
          </button>
          <button
            className={`filter-tab ${filterStatus === 'draft' ? 'active' : ''}`}
            onClick={() => setFilterStatus('draft')}
          >
            Draft ({stats.draft})
          </button>
          <button
            className={`filter-tab ${filterStatus === 'active' ? 'active' : ''}`}
            onClick={() => setFilterStatus('active')}
          >
            Active ({stats.active})
          </button>
          <button
            className={`filter-tab ${filterStatus === 'paused' ? 'active' : ''}`}
            onClick={() => setFilterStatus('paused')}
          >
            Paused ({stats.paused})
          </button>
          <button
            className={`filter-tab ${filterStatus === 'closed' ? 'active' : ''}`}
            onClick={() => setFilterStatus('closed')}
          >
            Closed ({stats.closed})
          </button>
        </div>

        {/* Jobs List */}
        {loading ? (
          <Loading text="Loading jobs..." />
        ) : filteredJobs.length === 0 ? (
          <div className="job-list-empty">
            <p>No jobs found with the selected filter.</p>
            <Button
              variant="primary"
              onClick={() => navigate(ROUTES.JOB_POST)}
            >
              Post Your First Job
            </Button>
          </div>
        ) : (
          <div className="job-list-items">
            {filteredJobs.map((job) => (
              <div key={job.id} className="job-list-item">
                <div className="job-item-content">
                  <div className="job-item-header">
                    <h3 className="job-item-title">{job.jobTitle}</h3>
                    <span className={`status-badge ${getStatusBadgeClass(job.jobStatus, job.adminStatus)}`}>
                      {getStatusText(job.jobStatus, job.adminStatus)}
                    </span>
                  </div>
                  
                  <div className="job-item-details">
                    <span className="job-item-detail">
                      <strong>Type:</strong> {job.jobType}
                    </span>
                    {job.location && (
                      <span className="job-item-detail">
                        <strong>Location:</strong> {job.location}
                      </span>
                    )}
                    {job.isRemote && (
                      <span className="job-item-detail">
                        <strong>Remote:</strong> {job.remoteType || 'Yes'}
                      </span>
                    )}
                    {job.salaryMin && job.salaryMax && (
                      <span className="job-item-detail">
                        <strong>Salary:</strong> {job.salaryCurrency} {job.salaryMin.toLocaleString()} - {job.salaryMax.toLocaleString()}
                      </span>
                    )}
                    <span className="job-item-detail">
                      <strong>Applications:</strong>{' '}
                      <button
                        className="job-item-applications-link"
                        onClick={() => navigate(`${ROUTES.JOB_APPLICATIONS.replace(':jobId', job.id)}`)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#2563eb',
                          textDecoration: 'underline',
                          cursor: 'pointer',
                          padding: 0,
                          fontSize: 'inherit',
                        }}
                      >
                        {job.totalApplications || 0}
                      </button>
                    </span>
                  </div>

                  {job.shortDescription && (
                    <p className="job-item-description">{job.shortDescription}</p>
                  )}
                </div>

                <div className="job-item-actions">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleViewJob(job)}
                  >
                    View
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => navigate(`${ROUTES.JOB_APPLICATIONS.replace(':jobId', job.id)}`)}
                  >
                    View Applications ({job.totalApplications || 0})
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditJob(job.id)}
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

      {/* Job Preview Modal */}
      {showPreviewModal && selectedJob && (
        <div className="job-preview-modal-overlay" onClick={() => setShowPreviewModal(false)}>
          <div className="job-preview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="job-preview-header">
              <h2>{selectedJob.jobTitle}</h2>
              <button
                className="job-preview-close"
                onClick={() => setShowPreviewModal(false)}
              >
                ×
              </button>
            </div>
            <div className="job-preview-content">
              <div className="job-preview-section">
                <h3>Job Details</h3>
                <div className="job-preview-details">
                  <p><strong>Job Type:</strong> {selectedJob.jobType}</p>
                  {selectedJob.location && <p><strong>Location:</strong> {selectedJob.location}</p>}
                  {selectedJob.isRemote && <p><strong>Remote:</strong> {selectedJob.remoteType || 'Yes'}</p>}
                  {selectedJob.salaryMin && selectedJob.salaryMax && (
                    <p>
                      <strong>Salary:</strong> {selectedJob.salaryCurrency} {selectedJob.salaryMin.toLocaleString()} - {selectedJob.salaryMax.toLocaleString()}
                    </p>
                  )}
                  <p><strong>Experience:</strong> {selectedJob.experienceMinYears || 0}+ years</p>
                  <p><strong>Applications:</strong> {selectedJob.totalApplications || 0}</p>
                  <p><strong>Status:</strong> {getStatusText(selectedJob.jobStatus, selectedJob.adminStatus)}</p>
                </div>
              </div>

              {selectedJob.shortDescription && (
                <div className="job-preview-section">
                  <h3>Short Description</h3>
                  <p>{selectedJob.shortDescription}</p>
                </div>
              )}

              {selectedJob.jobDescription && (
                <div className="job-preview-section">
                  <h3>Job Description</h3>
                  <div dangerouslySetInnerHTML={{ __html: selectedJob.jobDescription }} />
                </div>
              )}

              {selectedJob.requiredSkills && selectedJob.requiredSkills.length > 0 && (
                <div className="job-preview-section">
                  <h3>Required Skills</h3>
                  <div className="job-preview-skills">
                    {selectedJob.requiredSkills.map((skill, index) => (
                      <span key={index} className="skill-tag">{skill}</span>
                    ))}
                  </div>
                </div>
              )}

              {selectedJob.preferredSkills && selectedJob.preferredSkills.length > 0 && (
                <div className="job-preview-section">
                  <h3>Preferred Skills</h3>
                  <div className="job-preview-skills">
                    {selectedJob.preferredSkills.map((skill, index) => (
                      <span key={index} className="skill-tag">{skill}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="job-preview-actions">
              <Button
                variant="primary"
                onClick={() => {
                  setShowPreviewModal(false);
                  handleEditJob(selectedJob.id);
                }}
              >
                Edit Job
              </Button>
              <Button
                variant="secondary"
                onClick={() => setShowPreviewModal(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

export default JobList;

