// Application Details page - View single application in detail

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, useNavigate } from 'react-router-dom';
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
import './ApplicationDetails.css';

const ApplicationDetails: React.FC = () => {
  const navigate = useNavigate();
  const { applicationId } = useParams<{ applicationId: string }>();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [application, setApplication] = useState<SeekerJobApplication | null>(null);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [editingInterview, setEditingInterview] = useState<Interview | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (!applicationId) {
      navigate(ROUTES.HOME);
      return;
    }
    fetchApplicationDetails();
  }, [applicationId]);

  const fetchApplicationDetails = async () => {
    if (!applicationId) return;

    try {
      setLoading(true);
      
      // For providers: get from job applications
      // For seekers: get from my applications
      let response;
      if (user?.accountType === 'provider') {
        // We need to get the jobId first - this is a limitation, we might need to pass it as a param
        // For now, let's try to get it from the application if available
        response = await applicationService.getMyApplications();
        if (response.success && response.data) {
          const app = response.data.find(a => a.id === applicationId);
          if (app) {
            setApplication(app);
            fetchInterviews(applicationId);
            return;
          }
        }
        toast.error('Application not found');
        navigate(ROUTES.PROVIDER_DASHBOARD);
      } else {
        response = await applicationService.getMyApplications();
        if (response.success && response.data) {
          const app = response.data.find(a => a.id === applicationId);
          if (app) {
            setApplication(app);
            fetchInterviews(applicationId);
            return;
          }
        }
        toast.error('Application not found');
        navigate(ROUTES.MY_APPLICATIONS);
      }
    } catch (error: any) {
      toast.error('Failed to load application details');
      console.error('Error fetching application:', error);
      navigate(user?.accountType === 'provider' ? ROUTES.PROVIDER_DASHBOARD : ROUTES.MY_APPLICATIONS);
    } finally {
      setLoading(false);
    }
  };

  const fetchInterviews = async (appId: string) => {
    try {
      const response = await interviewService.getInterviewsByApplication(appId);
      if (response.success && response.data) {
        setInterviews(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch interviews:', error);
    }
  };

  const handleScheduleInterview = () => {
    if (!application) return;
    setEditingInterview(null);
    setShowInterviewModal(true);
  };

  const handleEditInterview = (interview: Interview) => {
    setEditingInterview(interview);
    setShowInterviewModal(true);
  };

  const handleUpdateStatus = async (status: ApplicationStatus) => {
    if (!application) return;

    try {
      setUpdatingStatus(true);
      const response = await applicationService.updateApplicationStatus(application.id, status);
      if (response.success) {
        toast.success('Application status updated');
        fetchApplicationDetails();
      } else {
        toast.error(response.message || 'Failed to update status');
      }
    } catch (error: any) {
      toast.error('Failed to update status');
    } finally {
      setUpdatingStatus(false);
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
        if (application) {
          fetchInterviews(application.id);
        }
      } else {
        toast.error(response.message || 'Failed to cancel interview');
      }
    } catch (error: any) {
      toast.error('Failed to cancel interview');
    }
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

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

  const getInterviewStatusClass = (status: string) => {
    const statusMap: Record<string, string> = {
      scheduled: 'interview-status-scheduled',
      completed: 'interview-status-completed',
      cancelled: 'interview-status-cancelled',
      rescheduled: 'interview-status-rescheduled',
      no_show: 'interview-status-no-show',
    };
    return statusMap[status] || 'interview-status-default';
  };

  if (!applicationId) {
    return null;
  }

  if (loading) {
    return (
      <>
        <Header />
        <Loading text="Loading application details..." />
        <Footer />
      </>
    );
  }

  if (!application) {
    return (
      <>
        <Header />
        <div className="application-details-container">
          <div className="application-details-error">
            <p>Application not found</p>
            <Button variant="primary" onClick={() => navigate(user?.accountType === 'provider' ? ROUTES.PROVIDER_DASHBOARD : ROUTES.MY_APPLICATIONS)}>
              Go Back
            </Button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const isProvider = user?.accountType === 'provider';
  const isSeeker = user?.accountType === 'seeker';

  return (
    <>
      <Helmet>
        <title>Application Details - Naukari</title>
        <meta name="description" content="View application details" />
      </Helmet>

      <Header />

      <div className="application-details-container">
        <div className="application-details-header">
          <Button variant="outline" onClick={() => navigate(isProvider ? ROUTES.PROVIDER_DASHBOARD : ROUTES.MY_APPLICATIONS)}>
            ← Back
          </Button>
          <h1 className="application-details-title">Application Details</h1>
        </div>

        <div className="application-details-content">
          {/* Application Info */}
          <div className="application-details-section">
            <h2 className="application-details-section-title">Application Information</h2>
            
            <div className="application-details-info-grid">
              <div className="application-details-info-item">
                <strong>Job Title:</strong>
                <span>{application.jobTitle || 'N/A'}</span>
              </div>
              
              <div className="application-details-info-item">
                <strong>Company:</strong>
                <span>{application.companyName || 'N/A'}</span>
              </div>

              {isSeeker && (
                <>
                  <div className="application-details-info-item">
                    <strong>Applied Date:</strong>
                    <span>{formatDate(application.appliedAt)}</span>
                  </div>

                  {application.viewedAt && (
                    <div className="application-details-info-item">
                      <strong>Viewed Date:</strong>
                      <span>{formatDate(application.viewedAt)}</span>
                    </div>
                  )}

                  {application.shortlistedAt && (
                    <div className="application-details-info-item">
                      <strong>Shortlisted Date:</strong>
                      <span>{formatDate(application.shortlistedAt)}</span>
                    </div>
                  )}
                </>
              )}

              {isProvider && (
                <>
                  <div className="application-details-info-item">
                    <strong>Candidate Name:</strong>
                    <span>{application.seekerName || 'N/A'}</span>
                  </div>

                  <div className="application-details-info-item">
                    <strong>Candidate Email:</strong>
                    <span>{application.seekerEmail || 'N/A'}</span>
                  </div>
                </>
              )}

              <div className="application-details-info-item">
                <strong>Status:</strong>
                <span className={`application-details-status-badge ${getStatusBadgeClass(application.applicationStatus)}`}>
                  {application.applicationStatus.replace('_', ' ')}
                </span>
              </div>
            </div>

            {application.coverLetter && (
              <div className="application-details-cover-letter">
                <h3>Cover Letter</h3>
                <p>{application.coverLetter}</p>
              </div>
            )}

            {application.resumeUrl && (
              <div className="application-details-resume">
                <h3>Resume</h3>
                <a href={application.resumeUrl} target="_blank" rel="noopener noreferrer" className="application-details-resume-link">
                  View Resume →
                </a>
              </div>
            )}

            {application.rejectionReason && (
              <div className="application-details-rejection">
                <h3>Rejection Reason</h3>
                <p>{application.rejectionReason}</p>
              </div>
            )}
          </div>

          {/* Interviews Section */}
          <div className="application-details-section">
            <div className="application-details-section-header">
              <h2 className="application-details-section-title">Interviews</h2>
              {isProvider && (
                <Button variant="primary" size="sm" onClick={handleScheduleInterview}>
                  + Schedule Interview
                </Button>
              )}
            </div>

            {interviews.length === 0 ? (
              <div className="application-details-empty-interviews">
                <p>No interviews scheduled yet.</p>
                {isProvider && (
                  <Button variant="outline" size="sm" onClick={handleScheduleInterview}>
                    Schedule First Interview
                  </Button>
                )}
              </div>
            ) : (
              <div className="application-details-interviews-list">
                {interviews.map((interview) => (
                  <div key={interview.id} className="application-details-interview-card">
                    <div className="application-details-interview-header">
                      <div>
                        <h3 className="application-details-interview-title">
                          {interview.interviewType.replace('_', ' ')} Interview - Round {interview.interviewRound}
                        </h3>
                        <span className={`application-details-interview-status ${getInterviewStatusClass(interview.interviewStatus)}`}>
                          {interview.interviewStatus}
                        </span>
                      </div>
                      {isProvider && interview.interviewStatus === 'scheduled' && (
                        <div className="application-details-interview-actions">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditInterview(interview)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleCancelInterview(interview.id)}
                          >
                            Cancel
                          </Button>
                        </div>
                      )}
                    </div>

                    <div className="application-details-interview-details">
                      <div className="application-details-interview-detail">
                        <strong>Scheduled Date & Time:</strong>
                        <span>{formatDate(interview.scheduledAt)}</span>
                      </div>
                      <div className="application-details-interview-detail">
                        <strong>Duration:</strong>
                        <span>{interview.durationMinutes} minutes</span>
                      </div>
                      {interview.meetingLink && (
                        <div className="application-details-interview-detail">
                          <strong>Meeting Link:</strong>
                          <a href={interview.meetingLink} target="_blank" rel="noopener noreferrer" className="application-details-meeting-link">
                            {isSeeker ? 'Join Meeting' : interview.meetingLink}
                          </a>
                        </div>
                      )}
                      {interview.meetingPassword && (
                        <div className="application-details-interview-detail">
                          <strong>Meeting Password:</strong>
                          <span>{interview.meetingPassword}</span>
                        </div>
                      )}
                      {interview.location && (
                        <div className="application-details-interview-detail">
                          <strong>Location:</strong>
                          <span>{interview.location}</span>
                        </div>
                      )}
                      {interview.notes && (
                        <div className="application-details-interview-detail">
                          <strong>Notes:</strong>
                          <span>{interview.notes}</span>
                        </div>
                      )}
                      {interview.feedback && (
                        <div className="application-details-interview-detail">
                          <strong>Feedback:</strong>
                          <span>{interview.feedback}</span>
                        </div>
                      )}
                      {interview.rating && (
                        <div className="application-details-interview-detail">
                          <strong>Rating:</strong>
                          <span>{interview.rating}/5</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions (Provider Only) */}
          {isProvider && (
            <div className="application-details-section">
              <h2 className="application-details-section-title">Actions</h2>
              <div className="application-details-actions">
                <Button
                  variant="outline"
                  onClick={() => handleUpdateStatus('viewed')}
                  disabled={updatingStatus || application.applicationStatus === 'viewed'}
                >
                  Mark as Viewed
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleUpdateStatus('shortlisted')}
                  disabled={updatingStatus || application.applicationStatus === 'shortlisted'}
                >
                  Shortlist
                </Button>
                <Button
                  variant="primary"
                  onClick={handleScheduleInterview}
                  disabled={updatingStatus}
                >
                  Schedule Interview
                </Button>
                <Button
                  variant="danger"
                  onClick={() => handleUpdateStatus('rejected')}
                  disabled={updatingStatus || application.applicationStatus === 'rejected'}
                >
                  Reject
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Interview Modal */}
      {showInterviewModal && application && (
        <InterviewModal
          isOpen={showInterviewModal}
          onClose={() => {
            setShowInterviewModal(false);
            setEditingInterview(null);
          }}
          applicationId={application.id}
          interview={editingInterview}
          onSuccess={() => {
            fetchInterviews(application.id);
            fetchApplicationDetails();
          }}
        />
      )}

      <Footer />
    </>
  );
};

export default ApplicationDetails;


