// Job Applications page - View applications for a specific job

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { applicationService } from '@/services/applicationService';
import { interviewService } from '@/services/interviewService';
import { SeekerJobApplication, ApplicationStatus } from '@/types/seekers';
import { Interview } from '@/types/providers';
import { ROUTES } from '@/constants/routes';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import InterviewModal from '@/components/common/InterviewModal';
import toast from 'react-hot-toast';
import './JobApplications.css';

const JobApplications: React.FC = () => {
  const navigate = useNavigate();
  const { jobId } = useParams<{ jobId: string }>();
  const { user } = useSelector((state: RootState) => state.auth);
  const [applications, setApplications] = useState<SeekerJobApplication[]>([]);
  const [interviews, setInterviews] = useState<Record<string, Interview[]>>({});
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<ApplicationStatus | 'all'>('all');
  const [selectedApplication, setSelectedApplication] = useState<SeekerJobApplication | null>(null);
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [editingInterview, setEditingInterview] = useState<Interview | null>(null);

  useEffect(() => {
    if (!jobId) {
      navigate(ROUTES.PROVIDER_DASHBOARD);
      return;
    }
    fetchApplications();
  }, [jobId]);

  const fetchApplications = async () => {
    if (!jobId) return;

    try {
      setLoading(true);
      const response = await applicationService.getJobApplications(jobId);
      if (response.success && response.data) {
        setApplications(response.data);
        
        // Fetch interviews for each application
        const interviewsMap: Record<string, Interview[]> = {};
        for (const app of response.data) {
          try {
            const interviewsResponse = await interviewService.getInterviewsByApplication(app.id);
            if (interviewsResponse.success && interviewsResponse.data) {
              interviewsMap[app.id] = interviewsResponse.data;
            }
          } catch (error) {
            // Ignore errors for individual interview fetches
          }
        }
        setInterviews(interviewsMap);
      } else {
        toast.error('Failed to load applications');
      }
    } catch (error: any) {
      toast.error('Failed to load applications');
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleInterview = (application: SeekerJobApplication) => {
    setSelectedApplication(application);
    setEditingInterview(null);
    setShowInterviewModal(true);
  };

  const handleEditInterview = (application: SeekerJobApplication, interview: Interview) => {
    setSelectedApplication(application);
    setEditingInterview(interview);
    setShowInterviewModal(true);
  };

  const handleUpdateStatus = async (applicationId: string, status: ApplicationStatus) => {
    try {
      const response = await applicationService.updateApplicationStatus(applicationId, status);
      if (response.success) {
        toast.success(`Application ${status === 'viewed' ? 'marked as viewed' : status === 'shortlisted' ? 'shortlisted' : 'rejected'} successfully`);
        fetchApplications();
      } else {
        toast.error(response.message || 'Failed to update status');
        console.error('Update status error:', response);
      }
    } catch (error: any) {
      console.error('Update status error:', error);
      toast.error(error?.response?.data?.message || error?.message || 'Failed to update status');
    }
  };

  const handleCancelInterview = async (interviewId: string) => {
    if (!window.confirm('Are you sure you want to cancel this interview?')) {
      return;
    }

    try {
      const response = await interviewService.cancelInterview(interviewId);
      if (response.success) {
        toast.success('Interview cancelled');
        fetchApplications();
      } else {
        toast.error(response.message || 'Failed to cancel interview');
      }
    } catch (error: any) {
      toast.error('Failed to cancel interview');
    }
  };

  const filteredApplications = filterStatus === 'all'
    ? applications
    : applications.filter(app => app.applicationStatus === filterStatus);

  const getStatusBadgeClass = (status: ApplicationStatus) => {
    const statusMap: Record<ApplicationStatus, string> = {
      applied: 'status-applied',
      viewed: 'status-viewed',
      shortlisted: 'status-shortlisted',
      rejected: 'status-rejected',
      accepted: 'status-accepted',
      interview_scheduled: 'status-interview',
      offer_sent: 'status-offer',
      offer_accepted: 'status-success',
      offer_declined: 'status-declined',
      withdrawn: 'status-withdrawn',
    };
    return statusMap[status] || 'status-default';
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (!jobId) {
    return null;
  }

  return (
    <>
      <Helmet>
        <title>Job Applications - Naukari</title>
        <meta name="description" content="View and manage job applications" />
      </Helmet>

      <Header />

      <div className="job-applications-container">
        <div className="job-applications-header">
          <div>
            <h1 className="job-applications-title">Job Applications</h1>
            <p className="job-applications-subtitle">
              Manage applications for this job posting
            </p>
          </div>
          <Button variant="outline" onClick={() => navigate(ROUTES.JOB_LIST)}>
            ← Back to Jobs
          </Button>
        </div>

        {/* Filters */}
        <div className="job-applications-filters">
          <button
            className={`job-applications-filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
            onClick={() => setFilterStatus('all')}
          >
            All ({applications.length})
          </button>
          <button
            className={`job-applications-filter-btn ${filterStatus === 'applied' ? 'active' : ''}`}
            onClick={() => setFilterStatus('applied')}
          >
            Applied ({applications.filter(a => a.applicationStatus === 'applied').length})
          </button>
          <button
            className={`job-applications-filter-btn ${filterStatus === 'shortlisted' ? 'active' : ''}`}
            onClick={() => setFilterStatus('shortlisted')}
          >
            Shortlisted ({applications.filter(a => a.applicationStatus === 'shortlisted').length})
          </button>
          <button
            className={`job-applications-filter-btn ${filterStatus === 'interview_scheduled' ? 'active' : ''}`}
            onClick={() => setFilterStatus('interview_scheduled')}
          >
            Interview Scheduled ({applications.filter(a => a.applicationStatus === 'interview_scheduled').length})
          </button>
          <button
            className={`job-applications-filter-btn ${filterStatus === 'rejected' ? 'active' : ''}`}
            onClick={() => setFilterStatus('rejected')}
          >
            Rejected ({applications.filter(a => a.applicationStatus === 'rejected').length})
          </button>
        </div>

        {/* Applications List */}
        {loading ? (
          <Loading text="Loading applications..." />
        ) : filteredApplications.length === 0 ? (
          <div className="job-applications-empty">
            <p>No applications found.</p>
          </div>
        ) : (
          <div className="job-applications-list">
            {filteredApplications.map((application) => (
              <div key={application.id} className="job-applications-card">
                <div className="job-applications-card-header">
                  <div>
                    <h3 className="job-applications-candidate-name">
                      {application.seekerName || 'Candidate'}
                    </h3>
                    <p className="job-applications-candidate-email">
                      {application.seekerEmail || 'Email not available'}
                    </p>
                  </div>
                  <span className={`job-applications-status-badge ${getStatusBadgeClass(application.applicationStatus)}`}>
                    {application.applicationStatus.replace('_', ' ')}
                  </span>
                </div>

                <div className="job-applications-card-details">
                  <div className="job-applications-card-detail">
                    <strong>Applied:</strong>
                    <span>{formatDate(application.appliedAt)}</span>
                  </div>
                  {application.resumeUrl && (
                    <div className="job-applications-card-detail">
                      <strong>Resume:</strong>
                      <a href={application.resumeUrl} target="_blank" rel="noopener noreferrer">
                        View Resume
                      </a>
                    </div>
                  )}
                  {application.coverLetter && (
                    <div className="job-applications-card-detail">
                      <strong>Cover Letter:</strong>
                      <span>{application.coverLetter.substring(0, 100)}...</span>
                    </div>
                  )}
                </div>

                {/* Interviews Section */}
                {interviews[application.id] && interviews[application.id].length > 0 && (
                  <div className="job-applications-interviews">
                    <h4 className="job-applications-interviews-title">Scheduled Interviews</h4>
                    {interviews[application.id].map((interview) => (
                      <div key={interview.id} className="job-applications-interview-item">
                        <div className="job-applications-interview-header">
                          <span className="job-applications-interview-type">
                            {interview.interviewType.replace('_', ' ')} - Round {interview.interviewRound}
                          </span>
                          <span className={`job-applications-interview-status ${interview.interviewStatus}`}>
                            {interview.interviewStatus}
                          </span>
                        </div>
                        <div className="job-applications-interview-details">
                          <div>
                            <strong>Scheduled:</strong> {new Date(interview.scheduledAt).toLocaleString()}
                          </div>
                          <div>
                            <strong>Duration:</strong> {interview.durationMinutes} minutes
                          </div>
                          {interview.meetingLink && (
                            <div>
                              <strong>Meeting Link:</strong>{' '}
                              <a href={interview.meetingLink} target="_blank" rel="noopener noreferrer">
                                {interview.meetingLink}
                              </a>
                            </div>
                          )}
                          {interview.location && (
                            <div>
                              <strong>Location:</strong> {interview.location}
                            </div>
                          )}
                        </div>
                        <div className="job-applications-interview-actions">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditInterview(application, interview)}
                          >
                            Edit
                          </Button>
                          {interview.interviewStatus === 'scheduled' && (
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => handleCancelInterview(interview.id)}
                            >
                              Cancel
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="job-applications-card-actions">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`${ROUTES.APPLICATION_DETAILS.replace(':applicationId', application.id)}`)}
                  >
                    View Details
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleUpdateStatus(application.id, 'viewed')}
                  >
                    Mark as Viewed
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleUpdateStatus(application.id, 'shortlisted')}
                  >
                    Shortlist
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleScheduleInterview(application)}
                  >
                    Schedule Interview
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleUpdateStatus(application.id, 'rejected')}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Interview Modal */}
      {showInterviewModal && selectedApplication && (
        <InterviewModal
          isOpen={showInterviewModal}
          onClose={() => {
            setShowInterviewModal(false);
            setSelectedApplication(null);
            setEditingInterview(null);
          }}
          applicationId={selectedApplication.id}
          interview={editingInterview}
          onSuccess={fetchApplications}
        />
      )}

      <Footer />
    </>
  );
};

export default JobApplications;

