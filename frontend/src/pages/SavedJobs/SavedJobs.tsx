// Saved Jobs page - View user's saved jobs

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { jobService } from '@/services/jobService';
import { Job } from '@/types/providers';
import { ROUTES } from '@/constants/routes';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import toast from 'react-hot-toast';
import './SavedJobs.css';

const SavedJobs: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const [savedJobs, setSavedJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [unsavingJobId, setUnsavingJobId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || user?.accountType !== 'seeker') {
      navigate(ROUTES.SEEKER_LOGIN);
      return;
    }
    fetchSavedJobs();
  }, [isAuthenticated, user]);

  const fetchSavedJobs = async () => {
    try {
      setLoading(true);
      const response = await jobService.getSavedJobs();
      if (response.success && response.data) {
        setSavedJobs(response.data);
      } else {
        toast.error('Failed to load saved jobs');
      }
    } catch (error: any) {
      toast.error('Failed to load saved jobs');
      console.error('Error fetching saved jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUnsave = async (jobId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    try {
      setUnsavingJobId(jobId);
      const response = await jobService.unsaveJob(jobId);
      if (response.success) {
        toast.success('Job removed from saved');
        // Remove from local state
        setSavedJobs(savedJobs.filter(job => job.id !== jobId));
      } else {
        toast.error(response.message || 'Failed to remove saved job');
      }
    } catch (error: any) {
      toast.error('Failed to remove saved job');
      console.error('Error unsaving job:', error);
    } finally {
      setUnsavingJobId(null);
    }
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
        <title>Saved Jobs - Naukari</title>
        <meta name="description" content="View your saved jobs" />
      </Helmet>

      <Header />

      <div className="saved-jobs-container">
        <div className="saved-jobs-header">
          <h1 className="saved-jobs-title">Saved Jobs</h1>
          <p className="saved-jobs-subtitle">
            {savedJobs.length === 0 
              ? 'You haven\'t saved any jobs yet'
              : `You have ${savedJobs.length} saved job${savedJobs.length !== 1 ? 's' : ''}`
            }
          </p>
        </div>

        {/* Saved Jobs List */}
        {loading ? (
          <Loading text="Loading saved jobs..." />
        ) : savedJobs.length === 0 ? (
          <div className="saved-jobs-empty">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="64" height="64" style={{ marginBottom: '1rem', opacity: 0.5 }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
            </svg>
            <h3>No Saved Jobs</h3>
            <p>Start saving jobs you're interested in to view them here later.</p>
            <Button variant="primary" onClick={() => navigate(ROUTES.JOB_SEARCH)}>
              Browse Jobs
            </Button>
          </div>
        ) : (
          <div className="saved-jobs-list">
            {savedJobs.map((job) => (
              <div 
                key={job.id} 
                className="saved-jobs-card"
                onClick={() => navigate(`${ROUTES.JOB_DETAILS.replace(':id', job.id)}`)}
              >
                <div className="saved-jobs-card-header">
                  <div>
                    <h3 className="saved-jobs-job-title">
                      {job.jobTitle}
                    </h3>
                    <p className="saved-jobs-company-name">
                      {job.industry || 'Company'}
                    </p>
                  </div>
                  {job.isFeatured && (
                    <span className="saved-jobs-badge-featured">Featured</span>
                  )}
                </div>

                {job.shortDescription && (
                  <p className="saved-jobs-description">{job.shortDescription}</p>
                )}

                <div className="saved-jobs-card-details">
                  <div className="saved-jobs-card-detail">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span>{job.jobType.replace('_', ' ')}</span>
                  </div>
                  {job.location && (
                    <div className="saved-jobs-card-detail">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span>{job.location}</span>
                    </div>
                  )}
                  {job.isRemote && (
                    <div className="saved-jobs-card-detail">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <span>{job.remoteType ? job.remoteType.replace('_', ' ') : 'Remote'}</span>
                    </div>
                  )}
                  {job.experienceMinYears !== undefined && (
                    <div className="saved-jobs-card-detail">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>
                        {job.experienceMinYears}
                        {job.experienceMaxYears ? ` - ${job.experienceMaxYears}` : '+'} yrs
                      </span>
                    </div>
                  )}
                  {job.salaryMin && job.salaryMax && (
                    <div className="saved-jobs-card-detail">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>
                        {job.salaryCurrency} {job.salaryMin.toLocaleString()} - {job.salaryMax.toLocaleString()}
                      </span>
                    </div>
                  )}
                  {job.postedAt && (
                    <div className="saved-jobs-card-detail">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>Posted {formatDate(job.postedAt)}</span>
                    </div>
                  )}
                </div>

                <div className="saved-jobs-card-actions">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`${ROUTES.JOB_DETAILS.replace(':id', job.id)}`);
                    }}
                  >
                    View Details
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => handleUnsave(job.id, e)}
                    disabled={unsavingJobId === job.id}
                  >
                    {unsavingJobId === job.id ? 'Removing...' : 'Remove'}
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

export default SavedJobs;

