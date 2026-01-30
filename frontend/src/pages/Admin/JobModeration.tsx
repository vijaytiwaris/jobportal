// Admin Job Moderation page - Review and approve/reject pending jobs

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { adminService } from '@/services/adminService';
import { Job, AdminStatus } from '@/types/providers';
import { ROUTES } from '@/constants/routes';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import toast from 'react-hot-toast';
import './JobModeration.css';

const JobModeration: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<AdminStatus | 'all'>('pending');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [processingJobId, setProcessingJobId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState({
    all: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  useEffect(() => {
    fetchPendingJobs();
  }, [filterStatus, page]);

  // Fetch counts for all statuses when page loads or after approve/reject
  useEffect(() => {
    fetchJobCounts();
  }, []);

  const fetchJobCounts = async () => {
    try {
      const response = await adminService.getJobCounts();
      if (response.success && response.data) {
        setCounts({
          all: response.data.all || 0,
          pending: response.data.pending || 0,
          approved: response.data.approved || 0,
          rejected: response.data.rejected || 0,
        });
      }
    } catch (error: any) {
      console.error('Error fetching job counts:', error);
    }
  };

  const fetchPendingJobs = async () => {
    try {
      setLoading(true);
      const response = await adminService.getPendingJobs({
        page,
        limit: 20,
        adminStatus: filterStatus === 'all' ? undefined : filterStatus,
      });

      if (response.success && response.data) {
        setJobs(response.data.jobs || []);
        setTotalPages(response.data.totalPages || 1);
        setTotal(response.data.total || 0);
      } else {
        toast.error('Failed to load pending jobs');
      }
    } catch (error: any) {
      toast.error('Failed to load pending jobs');
      console.error('Error fetching pending jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (jobId: string) => {
    if (!window.confirm('Are you sure you want to approve this job? It will be visible to job seekers.')) {
      return;
    }

    try {
      setProcessingJobId(jobId);
      const response = await adminService.approveJob(jobId);
      if (response.success) {
        toast.success('Job approved successfully');
        fetchPendingJobs();
        fetchJobCounts(); // Refresh counts
        if (selectedJob?.id === jobId) {
          setShowPreviewModal(false);
          setSelectedJob(null);
        }
      } else {
        toast.error(response.message || 'Failed to approve job');
      }
    } catch (error: any) {
      toast.error('Failed to approve job');
      console.error('Error approving job:', error);
    } finally {
      setProcessingJobId(null);
    }
  };

  const handleReject = async () => {
    if (!selectedJob) return;

    if (!rejectReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    try {
      setProcessingJobId(selectedJob.id);
      const response = await adminService.rejectJob(selectedJob.id, rejectReason);
      if (response.success) {
        toast.success('Job rejected successfully');
        setShowRejectModal(false);
        setRejectReason('');
        setSelectedJob(null);
        fetchPendingJobs();
        fetchJobCounts(); // Refresh counts
      } else {
        toast.error(response.message || 'Failed to reject job');
      }
    } catch (error: any) {
      toast.error('Failed to reject job');
      console.error('Error rejecting job:', error);
    } finally {
      setProcessingJobId(null);
    }
  };

  const handleViewJob = (job: Job) => {
    setSelectedJob(job);
    setShowPreviewModal(true);
  };

  const handleOpenRejectModal = (job: Job) => {
    setSelectedJob(job);
    setShowRejectModal(true);
    setRejectReason('');
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const filteredJobs = filterStatus === 'all' 
    ? jobs 
    : jobs.filter(job => job.adminStatus === filterStatus);

  return (
    <>
      <Helmet>
        <title>Job Moderation - Admin - Naukari</title>
        <meta name="description" content="Review and moderate job postings" />
      </Helmet>

      <Header />

      <div className="admin-job-moderation-container">
        <div className="admin-job-moderation-header">
          <div>
            <h1 className="admin-job-moderation-title">Job Moderation</h1>
            <p className="admin-job-moderation-subtitle">
              Review and approve/reject job postings
            </p>
          </div>
          <Link to={ROUTES.ADMIN_DASHBOARD}>
            <Button variant="outline">
              ← Back to Dashboard
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <div className="admin-job-moderation-filters">
          <button
            className={`admin-job-moderation-filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
            onClick={() => {
              setFilterStatus('all');
              setPage(1);
            }}
          >
            All ({counts.all})
          </button>
          <button
            className={`admin-job-moderation-filter-btn ${filterStatus === 'pending' ? 'active' : ''}`}
            onClick={() => {
              setFilterStatus('pending');
              setPage(1);
            }}
          >
            Pending ({counts.pending})
          </button>
          <button
            className={`admin-job-moderation-filter-btn ${filterStatus === 'approved' ? 'active' : ''}`}
            onClick={() => {
              setFilterStatus('approved');
              setPage(1);
            }}
          >
            Approved ({counts.approved})
          </button>
          <button
            className={`admin-job-moderation-filter-btn ${filterStatus === 'rejected' ? 'active' : ''}`}
            onClick={() => {
              setFilterStatus('rejected');
              setPage(1);
            }}
          >
            Rejected ({counts.rejected})
          </button>
        </div>

        {/* Jobs List */}
        {loading ? (
          <Loading text="Loading jobs..." />
        ) : filteredJobs.length === 0 ? (
          <div className="admin-job-moderation-empty">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="64" height="64" style={{ marginBottom: '1rem', opacity: 0.5 }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3>No Jobs Found</h3>
            <p>No jobs match the current filter criteria.</p>
          </div>
        ) : (
          <>
            <div className="admin-job-moderation-list">
              {filteredJobs.map((job) => (
                <div key={job.id} className="admin-job-moderation-card">
                  <div className="admin-job-moderation-card-header">
                    <div>
                      <h3 className="admin-job-moderation-job-title">{job.jobTitle}</h3>
                      <div className="admin-job-moderation-badges">
                        <span className={`admin-job-moderation-status-badge admin-status-${job.adminStatus}`}>
                          {job.adminStatus}
                        </span>
                        <span className={`admin-job-moderation-status-badge job-status-${job.jobStatus}`}>
                          {job.jobStatus}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="admin-job-moderation-card-details">
                    <div className="admin-job-moderation-card-detail">
                      <strong>Company:</strong> {job.companyName || 'N/A'}
                    </div>
                    <div className="admin-job-moderation-card-detail">
                      <strong>Location:</strong> {job.location || 'Not specified'}
                    </div>
                    <div className="admin-job-moderation-card-detail">
                      <strong>Type:</strong> {job.jobType?.replace('_', ' ') || 'N/A'}
                    </div>
                    <div className="admin-job-moderation-card-detail">
                      <strong>Posted:</strong> {job.postedAt ? formatDate(job.postedAt) : formatDate(job.createdAt)}
                    </div>
                    {job.rejectionReason && (
                      <div className="admin-job-moderation-card-detail admin-job-moderation-rejection-reason">
                        <strong>Rejection Reason:</strong> {job.rejectionReason}
                      </div>
                    )}
                  </div>

                  {job.shortDescription && (
                    <p className="admin-job-moderation-description">
                      {job.shortDescription.substring(0, 150)}...
                    </p>
                  )}

                  <div className="admin-job-moderation-card-actions">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewJob(job)}
                    >
                      View Details
                    </Button>
                    {job.adminStatus === 'pending' && (
                      <>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleApprove(job.id)}
                          disabled={processingJobId === job.id}
                        >
                          {processingJobId === job.id ? 'Processing...' : 'Approve'}
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleOpenRejectModal(job)}
                          disabled={processingJobId === job.id}
                        >
                          Reject
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="admin-job-moderation-pagination">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <span className="admin-job-moderation-pagination-info">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Job Preview Modal */}
      {showPreviewModal && selectedJob && (
        <div className="admin-job-moderation-modal-overlay" onClick={() => setShowPreviewModal(false)}>
          <div className="admin-job-moderation-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-job-moderation-modal-header">
              <h2>{selectedJob.jobTitle}</h2>
              <button
                className="admin-job-moderation-modal-close"
                onClick={() => {
                  setShowPreviewModal(false);
                  setSelectedJob(null);
                }}
              >
                ×
              </button>
            </div>

            <div className="admin-job-moderation-modal-content">
              <div className="admin-job-moderation-modal-section">
                <h3>Job Details</h3>
                <div className="admin-job-moderation-modal-details">
                  <div><strong>Company:</strong> {selectedJob.companyName || 'N/A'}</div>
                  <div><strong>Location:</strong> {selectedJob.location || 'Not specified'}</div>
                  <div><strong>Job Type:</strong> {selectedJob.jobType?.replace('_', ' ') || 'N/A'}</div>
                  <div><strong>Remote:</strong> {selectedJob.isRemote ? 'Yes' : 'No'}</div>
                  <div><strong>Experience:</strong> {selectedJob.experienceMinYears} - {selectedJob.experienceMaxYears || '∞'} years</div>
                  {selectedJob.salaryMin && (
                    <div>
                      <strong>Salary:</strong> {selectedJob.salaryCurrency} {selectedJob.salaryMin.toLocaleString()} - {selectedJob.salaryMax?.toLocaleString() || '∞'}
                    </div>
                  )}
                  <div><strong>Posted:</strong> {selectedJob.postedAt ? formatDate(selectedJob.postedAt) : formatDate(selectedJob.createdAt)}</div>
                  <div><strong>Status:</strong> {selectedJob.adminStatus}</div>
                </div>
              </div>

              <div className="admin-job-moderation-modal-section">
                <h3>Description</h3>
                <div className="admin-job-moderation-modal-description">
                  {selectedJob.jobDescription}
                </div>
              </div>

              {selectedJob.requiredSkills && selectedJob.requiredSkills.length > 0 && (
                <div className="admin-job-moderation-modal-section">
                  <h3>Required Skills</h3>
                  <div className="admin-job-moderation-modal-skills">
                    {selectedJob.requiredSkills.map((skill, index) => (
                      <span key={index} className="admin-job-moderation-skill-tag">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedJob.rejectionReason && (
                <div className="admin-job-moderation-modal-section">
                  <h3>Rejection Reason</h3>
                  <div className="admin-job-moderation-rejection-reason">
                    {selectedJob.rejectionReason}
                  </div>
                </div>
              )}
            </div>

            {selectedJob.adminStatus === 'pending' && (
              <div className="admin-job-moderation-modal-actions">
                <Button
                  variant="primary"
                  onClick={() => {
                    setShowPreviewModal(false);
                    handleApprove(selectedJob.id);
                  }}
                  disabled={processingJobId === selectedJob.id}
                >
                  {processingJobId === selectedJob.id ? 'Processing...' : 'Approve Job'}
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    setShowPreviewModal(false);
                    handleOpenRejectModal(selectedJob);
                  }}
                  disabled={processingJobId === selectedJob.id}
                >
                  Reject Job
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && selectedJob && (
        <div className="admin-job-moderation-modal-overlay" onClick={() => setShowRejectModal(false)}>
          <div className="admin-job-moderation-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-job-moderation-modal-header">
              <h2>Reject Job: {selectedJob.jobTitle}</h2>
              <button
                className="admin-job-moderation-modal-close"
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason('');
                  setSelectedJob(null);
                }}
              >
                ×
              </button>
            </div>

            <div className="admin-job-moderation-modal-content">
              <div className="admin-job-moderation-form-group">
                <label>
                  Rejection Reason <span style={{ color: 'red' }}>*</span>
                </label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Please provide a reason for rejecting this job posting..."
                  rows={5}
                  className="admin-job-moderation-textarea"
                />
                <p className="admin-job-moderation-help-text">
                  This reason will be sent to the job poster.
                </p>
              </div>
            </div>

            <div className="admin-job-moderation-modal-actions">
              <Button
                variant="outline"
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason('');
                  setSelectedJob(null);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleReject}
                disabled={!rejectReason.trim() || processingJobId === selectedJob.id}
              >
                {processingJobId === selectedJob.id ? 'Processing...' : 'Reject Job'}
              </Button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

export default JobModeration;

