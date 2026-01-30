// Job Alerts page - Manage job alerts

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { jobAlertService } from '@/services/jobAlertService';
import { JobAlert } from '@/types/seekers';
import { ROUTES } from '@/constants/routes';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import toast from 'react-hot-toast';
import './JobAlerts.css';

const JobAlerts: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const [alerts, setAlerts] = useState<JobAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState<JobAlert | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || user?.accountType !== 'seeker') {
      navigate(ROUTES.SEEKER_LOGIN);
      return;
    }
    fetchAlerts();
  }, [isAuthenticated, user]);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const response = await jobAlertService.getAlerts();
      console.log('Job alerts fetch response:', response);
      if (response.success) {
        const alertsData = response.data || [];
        console.log('Setting alerts:', alertsData);
        setAlerts(Array.isArray(alertsData) ? alertsData : []);
        if (alertsData.length === 0) {
          console.log('No alerts found for this user');
        }
      } else {
        console.error('Job alerts response not successful:', response);
        toast.error(response.message || 'Failed to load job alerts');
        setAlerts([]);
      }
    } catch (error: any) {
      console.error('Error fetching alerts:', error);
      toast.error(error?.response?.data?.message || error?.message || 'Failed to load job alerts');
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  };

  // Removed all edit/delete/toggle functions - alerts are read-only for seekers

  const handleAlertClick = (alert: JobAlert) => {
    setSelectedAlert(alert);
    setShowDetailsModal(true);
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
        <title>Job Alerts - Naukari</title>
        <meta name="description" content="Manage your job alerts" />
      </Helmet>

      <Header />

      <div className="job-alerts-container">
        <div className="job-alerts-header">
          <div>
            <h1 className="job-alerts-title">Job Alerts</h1>
            <p className="job-alerts-subtitle">
              Job alerts are automatically created when your applications are shortlisted
            </p>
          </div>
        </div>

        {loading ? (
          <Loading text="Loading job alerts..." />
        ) : alerts.length === 0 ? (
          <div className="job-alerts-empty">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="64" height="64" style={{ marginBottom: '1rem', opacity: 0.5 }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <h3>No Job Alerts</h3>
            <p>Job alerts are automatically created when your job applications are shortlisted by employers.</p>
            <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
              Keep applying to jobs to receive alerts!
            </p>
          </div>
        ) : (
          <div className="job-alerts-list">
            {alerts.map((alert) => (
              <div 
                key={alert.id} 
                className="job-alerts-card job-alerts-card-clickable"
                onClick={() => handleAlertClick(alert)}
                style={{ cursor: 'pointer' }}
              >
                <div className="job-alerts-card-header">
                  <div>
                    <h3 className="job-alerts-alert-name">{alert.alertName}</h3>
                    <div className="job-alerts-badges">
                      <span className={`job-alerts-status-badge ${alert.isActive ? 'active' : 'inactive'}`}>
                        {alert.isActive ? 'Active' : 'Inactive'}
                      </span>
                      <span className="job-alerts-frequency-badge">
                        {alert.frequency === 'instant' ? 'Instant' : alert.frequency === 'daily' ? 'Daily' : 'Weekly'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="job-alerts-criteria">
                  {alert.keywords && (
                    <div className="job-alerts-criterion">
                      <strong>Keywords:</strong> {alert.keywords}
                    </div>
                  )}
                  {alert.location && (
                    <div className="job-alerts-criterion">
                      <strong>Location:</strong> {alert.location}
                    </div>
                  )}
                  {alert.jobType && (
                    <div className="job-alerts-criterion">
                      <strong>Job Type:</strong> {alert.jobType.replace('_', ' ')}
                    </div>
                  )}
                  {alert.isRemote && (
                    <div className="job-alerts-criterion">
                      <strong>Remote:</strong> {alert.remoteType ? alert.remoteType.replace('_', ' ') : 'Yes'}
                    </div>
                  )}
                  {alert.industry && (
                    <div className="job-alerts-criterion">
                      <strong>Industry:</strong> {alert.industry}
                    </div>
                  )}
                  {(alert.salaryMin || alert.salaryMax) && (
                    <div className="job-alerts-criterion">
                      <strong>Salary:</strong> {alert.salaryCurrency || 'INR'} {alert.salaryMin?.toLocaleString() || '0'} - {alert.salaryMax?.toLocaleString() || '∞'}
                    </div>
                  )}
                </div>

                <div className="job-alerts-footer">
                  {alert.totalMatches > 0 && (
                    <span className="job-alerts-matches" style={{ 
                      display: 'inline-block',
                      padding: '0.25rem 0.75rem',
                      background: '#10b981',
                      color: 'white',
                      borderRadius: '0.375rem',
                      fontSize: '0.875rem',
                      fontWeight: '600',
                      marginRight: '1rem'
                    }}>
                      {alert.totalMatches} {alert.totalMatches === 1 ? 'match' : 'matches'} found
                    </span>
                  )}
                  {alert.lastSentAt && (
                    <span className="job-alerts-last-sent">
                      Last sent: {formatDate(alert.lastSentAt)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Alert Details Modal - Read Only */}
      {showDetailsModal && selectedAlert && (
        <div className="job-alerts-modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="job-alerts-modal" onClick={(e) => e.stopPropagation()}>
            <h2>Alert Details</h2>
            <div className="job-alerts-details-content">
              <div className="job-alerts-details-section">
                <h3>Alert Information</h3>
                <div className="job-alerts-details-item">
                  <strong>Alert Name:</strong> {selectedAlert.alertName}
                </div>
                <div className="job-alerts-details-item">
                  <strong>Status:</strong> 
                  <span className={`job-alerts-status-badge ${selectedAlert.isActive ? 'active' : 'inactive'}`} style={{ marginLeft: '0.5rem' }}>
                    {selectedAlert.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="job-alerts-details-item">
                  <strong>Frequency:</strong> {selectedAlert.frequency === 'instant' ? 'Instant' : selectedAlert.frequency === 'daily' ? 'Daily' : 'Weekly'}
                </div>
                {selectedAlert.lastSentAt && (
                  <div className="job-alerts-details-item">
                    <strong>Last Sent:</strong> {formatDate(selectedAlert.lastSentAt)}
                  </div>
                )}
                {selectedAlert.totalMatches > 0 && (
                  <div className="job-alerts-details-item">
                    <strong>Matching Jobs Found:</strong> 
                    <span style={{ 
                      marginLeft: '0.5rem',
                      padding: '0.25rem 0.75rem',
                      background: '#10b981',
                      color: 'white',
                      borderRadius: '0.375rem',
                      fontSize: '0.875rem',
                      fontWeight: '600'
                    }}>
                      {selectedAlert.totalMatches} {selectedAlert.totalMatches === 1 ? 'match' : 'matches'}
                    </span>
                  </div>
                )}
              </div>

              <div className="job-alerts-details-section">
                <h3>Search Criteria</h3>
                {selectedAlert.keywords && (
                  <div className="job-alerts-details-item">
                    <strong>Keywords:</strong> {selectedAlert.keywords}
                  </div>
                )}
                {selectedAlert.location && (
                  <div className="job-alerts-details-item">
                    <strong>Location:</strong> {selectedAlert.location}
                  </div>
                )}
                {selectedAlert.jobType && (
                  <div className="job-alerts-details-item">
                    <strong>Job Type:</strong> {selectedAlert.jobType.replace('_', ' ')}
                  </div>
                )}
                {selectedAlert.isRemote !== undefined && (
                  <div className="job-alerts-details-item">
                    <strong>Remote:</strong> {selectedAlert.isRemote ? (selectedAlert.remoteType ? selectedAlert.remoteType.replace('_', ' ') : 'Yes') : 'No'}
                  </div>
                )}
                {selectedAlert.industry && (
                  <div className="job-alerts-details-item">
                    <strong>Industry:</strong> {selectedAlert.industry}
                  </div>
                )}
                {(selectedAlert.experienceMinYears !== undefined || selectedAlert.experienceMaxYears !== undefined) && (
                  <div className="job-alerts-details-item">
                    <strong>Experience:</strong> {selectedAlert.experienceMinYears || 0} - {selectedAlert.experienceMaxYears || '∞'} years
                  </div>
                )}
                {(selectedAlert.salaryMin || selectedAlert.salaryMax) && (
                  <div className="job-alerts-details-item">
                    <strong>Salary Range:</strong> {selectedAlert.salaryCurrency || 'INR'} {selectedAlert.salaryMin?.toLocaleString() || '0'} - {selectedAlert.salaryMax?.toLocaleString() || '∞'}
                  </div>
                )}
                {selectedAlert.requiredSkills && selectedAlert.requiredSkills.length > 0 && (
                  <div className="job-alerts-details-item">
                    <strong>Required Skills:</strong> {selectedAlert.requiredSkills.join(', ')}
                  </div>
                )}
              </div>

              <div className="job-alerts-details-section">
                <h3>Response</h3>
                <div className="job-alerts-details-item">
                  <p style={{ color: '#6b7280', lineHeight: '1.6' }}>
                    This alert was automatically created when your job application was shortlisted by an employer.
                    {selectedAlert.totalMatches > 0 
                      ? ` We found ${selectedAlert.totalMatches} ${selectedAlert.totalMatches === 1 ? 'job' : 'jobs'} matching your criteria.`
                      : ' We are actively searching for matching jobs and will notify you when we find any.'
                    }
                  </p>
                  {selectedAlert.alertName.includes('Shortlisted:') && (
                    <p style={{ 
                      marginTop: '0.75rem', 
                      padding: '0.75rem', 
                      background: '#d1fae5', 
                      borderRadius: '0.5rem',
                      color: '#065f46',
                      fontWeight: '500'
                    }}>
                      ✓ Your application was shortlisted! This alert will help you find similar opportunities.
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="job-alerts-modal-actions" style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="primary"
                onClick={() => {
                  setShowDetailsModal(false);
                  setSelectedAlert(null);
                  navigate(ROUTES.JOB_SEARCH);
                }}
              >
                View Matching Jobs
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowDetailsModal(false);
                  setSelectedAlert(null);
                }}
                style={{ marginLeft: '0.5rem' }}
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

export default JobAlerts;

