// My Applications page - View user's job applications

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, Link } from 'react-router-dom';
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
import toast from 'react-hot-toast';
import './MyApplications.css';

const MyApplications: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const [applications, setApplications] = useState<SeekerJobApplication[]>([]);
  const [interviews, setInterviews] = useState<Record<string, Interview[]>>({});
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<ApplicationStatus | 'all'>('all');

  useEffect(() => {
    if (!isAuthenticated || user?.accountType !== 'seeker') {
      navigate(ROUTES.SEEKER_LOGIN);
      return;
    }
    fetchApplications();
  }, [isAuthenticated, user, filterStatus]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await applicationService.getMyApplications();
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

  if (!isAuthenticated || user?.accountType !== 'seeker') {
    return null;
  }

  return (
    <>
      <Helmet>
        <title>My Applications - Naukari</title>
        <meta name="description" content="View your job applications" />
      </Helmet>

      <Header />

      <div className="my-applications-container">
        <div className="my-applications-header">
          <h1 className="my-applications-title">My Applications</h1>
          <p className="my-applications-subtitle">
            Track the status of your job applications
          </p>
        </div>

        {/* Filters */}
        <div className="my-applications-filters">
          <button
            className={`my-applications-filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
            onClick={() => setFilterStatus('all')}
          >
            All ({applications.length})
          </button>
          <button
            className={`my-applications-filter-btn ${filterStatus === 'applied' ? 'active' : ''}`}
            onClick={() => setFilterStatus('applied')}
          >
            Applied ({applications.filter(a => a.applicationStatus === 'applied').length})
          </button>
          <button
            className={`my-applications-filter-btn ${filterStatus === 'viewed' ? 'active' : ''}`}
            onClick={() => setFilterStatus('viewed')}
          >
            Viewed ({applications.filter(a => a.applicationStatus === 'viewed').length})
          </button>
          <button
            className={`my-applications-filter-btn ${filterStatus === 'shortlisted' ? 'active' : ''}`}
            onClick={() => setFilterStatus('shortlisted')}
          >
            Shortlisted ({applications.filter(a => a.applicationStatus === 'shortlisted').length})
          </button>
          <button
            className={`my-applications-filter-btn ${filterStatus === 'rejected' ? 'active' : ''}`}
            onClick={() => setFilterStatus('rejected')}
          >
            Rejected ({applications.filter(a => a.applicationStatus === 'rejected').length})
          </button>
        </div>

        {/* Applications List */}
        {loading ? (
          <Loading text="Loading applications..." />
        ) : filteredApplications.length === 0 ? (
          <div className="my-applications-empty">
            <p>No applications found.</p>
            <Button variant="primary" onClick={() => navigate(ROUTES.JOB_SEARCH)}>
              Browse Jobs
            </Button>
          </div>
        ) : (
          <div className="my-applications-list">
            {filteredApplications.map((application) => (
              <div key={application.id} className="my-applications-card">
                <div className="my-applications-card-header">
                  <div>
                    <h3 className="my-applications-job-title">
                      {application.jobTitle || 'Job Title'}
                    </h3>
                    <p className="my-applications-company-name">
                      {application.companyName || 'Company Name'}
                    </p>
                  </div>
                  <span className={`my-applications-status-badge ${getStatusBadgeClass(application.applicationStatus)}`}>
                    {application.applicationStatus.replace('_', ' ')}
                  </span>
                </div>

                <div className="my-applications-card-details">
                  <div className="my-applications-card-detail">
                    <strong>Applied:</strong>
                    <span>{formatDate(application.appliedAt)}</span>
                  </div>
                  {application.viewedAt && (
                    <div className="my-applications-card-detail">
                      <strong>Viewed:</strong>
                      <span>{formatDate(application.viewedAt)}</span>
                    </div>
                  )}
                  {application.shortlistedAt && (
                    <div className="my-applications-card-detail">
                      <strong>Shortlisted:</strong>
                      <span>{formatDate(application.shortlistedAt)}</span>
                    </div>
                  )}
                  {application.rejectedAt && (
                    <div className="my-applications-card-detail">
                      <strong>Rejected:</strong>
                      <span>{formatDate(application.rejectedAt)}</span>
                    </div>
                  )}
                  {application.rejectionReason && (
                    <div className="my-applications-card-detail">
                      <strong>Reason:</strong>
                      <span>{application.rejectionReason}</span>
                    </div>
                  )}
                </div>

                {/* Interviews Section */}
                {interviews[application.id] && interviews[application.id].length > 0 && (
                  <div className="my-applications-interviews">
                    <h4 className="my-applications-interviews-title">Interviews</h4>
                    {interviews[application.id].map((interview) => (
                      <div key={interview.id} className="my-applications-interview-item">
                        <div className="my-applications-interview-header">
                          <span className="my-applications-interview-type">
                            {interview.interviewType.replace('_', ' ')} - Round {interview.interviewRound}
                          </span>
                          <span className={`my-applications-interview-status ${interview.interviewStatus}`}>
                            {interview.interviewStatus}
                          </span>
                        </div>
                        <div className="my-applications-interview-details">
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
                                Join Meeting
                              </a>
                            </div>
                          )}
                          {interview.location && (
                            <div>
                              <strong>Location:</strong> {interview.location}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="my-applications-card-actions">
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
                    onClick={() => navigate(`${ROUTES.JOB_DETAILS.replace(':id', application.jobId)}`)}
                  >
                    View Job
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </>
  );
};

export default MyApplications;

