// Job Details page - View job details and apply

import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { jobService } from '@/services/jobService';
import { applicationService } from '@/services/applicationService';
import { companyService } from '@/services/companyService';
import { profileService } from '@/services/profileService';
import { Job, Company } from '@/types/providers';
import { SeekerJobApplication } from '@/types/seekers';
import { ROUTES } from '@/constants/routes';
import { API_CONFIG } from '@/constants/api';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import toast from 'react-hot-toast';
import './JobDetails.css';

const JobDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [job, setJob] = useState<Job | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [application, setApplication] = useState<SeekerJobApplication | null>(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [profileStrength, setProfileStrength] = useState<number | null>(null);
  const [checkingProfile, setCheckingProfile] = useState(false);
  const hasFetchedRef = useRef<string | null>(null); // Track which job ID we've already fetched

  useEffect(() => {
    if (id && hasFetchedRef.current !== id) {
      hasFetchedRef.current = id;
      fetchJobDetails();
    }
  }, [id]);

  useEffect(() => {
    if (job && isAuthenticated && user?.accountType === 'seeker') {
      checkApplicationStatus();
      checkSavedStatus();
      checkProfileStrength();
    }
  }, [job, isAuthenticated, user]);

  const checkSavedStatus = () => {
    if (id) {
      setIsSaved(jobService.isJobSaved(id));
    }
  };

  const checkProfileStrength = async () => {
    if (!isAuthenticated || user?.accountType !== 'seeker') return;
    
    try {
      setCheckingProfile(true);
      const response = await profileService.getSeekerProfileStrength();
      if (response.success && response.data) {
        const strength = response.data.percentage || response.data.strength || 0;
        setProfileStrength(strength);
      }
    } catch (error) {
      console.error('Failed to check profile strength:', error);
    } finally {
      setCheckingProfile(false);
    }
  };

  const fetchJobDetails = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const response = await jobService.getJob(id);
      if (response.success && response.data) {
        setJob(response.data);
        // Fetch company info using companyId
        if (response.data.companyId) {
          try {
            // First try to get company by getting user's company (if we have access)
            // Otherwise, we'll need to add a getCompanyById method or get it from job response
            // For now, we'll skip company fetch as it requires additional API endpoint
            // Company info might be included in job response if backend joins it
          } catch (error) {
            console.error('Failed to load company:', error);
          }
        }
      } else {
        toast.error('Job not found');
        navigate(ROUTES.JOB_SEARCH);
      }
    } catch (error: any) {
      toast.error('Failed to load job details');
      navigate(ROUTES.JOB_SEARCH);
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (imagePath: string | undefined | null): string | undefined => {
    if (!imagePath) return undefined;
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    if (imagePath.startsWith('/')) {
      return `${API_CONFIG.BASE_URL}${imagePath}`;
    }
    return `${API_CONFIG.BASE_URL}/images/profile/${imagePath}`;
  };

  const checkApplicationStatus = async () => {
    if (!id) return;

    try {
      const response = await applicationService.getMyApplications();
      if (response.success && response.data) {
        const myApplication = response.data.find((app) => app.jobId === id);
        if (myApplication) {
          setHasApplied(true);
          setApplication(myApplication);
        }
      }
    } catch (error) {
      console.error('Failed to check application status:', error);
    }
  };

  const handleApply = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to apply');
      navigate(ROUTES.SEEKER_LOGIN);
      return;
    }

    if (!id) return;

    // Check profile strength before allowing application
    const MIN_PROFILE_STRENGTH = 50; // Minimum 50% profile completion required
    
    if (profileStrength === null) {
      // If profile strength not loaded yet, fetch it
      try {
        setCheckingProfile(true);
        const response = await profileService.getSeekerProfileStrength();
        if (response.success && response.data) {
          const strength = response.data.percentage || response.data.strength || 0;
          setProfileStrength(strength);
          
          if (strength < MIN_PROFILE_STRENGTH) {
            toast.error(`Please complete your profile (${strength}% complete). Minimum ${MIN_PROFILE_STRENGTH}% required to apply.`, {
              duration: 5000,
            });
            navigate(ROUTES.SEEKER_PROFILE);
            return;
          }
        } else {
          toast.error('Unable to verify profile completion. Please complete your profile first.');
          navigate(ROUTES.SEEKER_PROFILE);
          return;
        }
      } catch (error) {
        console.error('Failed to check profile strength:', error);
        toast.error('Unable to verify profile completion. Please complete your profile first.');
        navigate(ROUTES.SEEKER_PROFILE);
        return;
      } finally {
        setCheckingProfile(false);
      }
    } else if (profileStrength < MIN_PROFILE_STRENGTH) {
      toast.error(`Please complete your profile (${profileStrength}% complete). Minimum ${MIN_PROFILE_STRENGTH}% required to apply.`, {
        duration: 5000,
      });
      navigate(ROUTES.SEEKER_PROFILE);
      return;
    }

    // Profile is complete, show apply modal
    setShowApplyModal(true);
  };

  const handleSubmitApplication = async () => {
    if (!id) return;

    try {
      setApplying(true);
      const response = await applicationService.applyToJob(id, {
        coverLetter: coverLetter || undefined,
      });

      if (response.success && response.data) {
        toast.success('Application submitted successfully!');
        setHasApplied(true);
        setApplication(response.data);
        setShowApplyModal(false);
        setCoverLetter('');
      } else {
        toast.error(response.message || 'Failed to submit application');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const handleSaveJob = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to save jobs');
      navigate(ROUTES.SEEKER_LOGIN);
      return;
    }

    if (!id) return;

    try {
      setSaving(true);
      if (isSaved) {
        const response = await jobService.unsaveJob(id);
        if (response.success) {
          setIsSaved(false);
          toast.success('Job removed from saved');
        } else {
          toast.error(response.message || 'Failed to remove saved job');
        }
      } else {
        const response = await jobService.saveJob(id);
        if (response.success) {
          setIsSaved(true);
          toast.success('Job saved successfully');
        } else {
          toast.error(response.message || 'Failed to save job');
        }
      }
    } catch (error: any) {
      toast.error('Failed to save job');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="job-details-container">
          <Loading text="Loading job details..." />
        </div>
        <Footer />
      </>
    );
  }

  if (!job) {
    return (
      <>
        <Header />
        <div className="job-details-container">
          <div className="job-details-not-found">
            <h2>Job Not Found</h2>
            <Button variant="primary" onClick={() => navigate(ROUTES.JOB_SEARCH)}>
              Browse Jobs
            </Button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>{job.jobTitle} - Naukari</title>
        <meta name="description" content={job.shortDescription || job.jobDescription} />
      </Helmet>

      <Header />

      <div className="job-details-container">
        <div className="job-details-content">
          {/* Header */}
          <div className="job-details-header">
            <div className="job-details-title-section">
              <h1 className="job-details-title">{job.jobTitle}</h1>
              {company && company.companySlug && (
                <Link to={`${ROUTES.COMPANY_VIEW}/${company.companySlug}`} className="job-details-company-link">
                  {company.companyName}
                </Link>
              )}
            </div>
            <div className="job-details-actions">
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                {hasApplied ? (
                  <div className="job-details-applied">
                    <span className="job-details-applied-badge">Applied</span>
                    {application && (
                      <span className="job-details-status">
                        Status: {application.applicationStatus.replace('_', ' ')}
                      </span>
                    )}
                  </div>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleApply}
                    disabled={checkingProfile}
                  >
                    {checkingProfile ? 'Checking Profile...' : 'Apply Now'}
                  </Button>
                )}
                {isAuthenticated && user?.accountType === 'seeker' && (
                  <Button
                    variant={isSaved ? "outline" : "secondary"}
                    size="lg"
                    onClick={handleSaveJob}
                    disabled={saving}
                  >
                    {saving ? (
                      'Saving...'
                    ) : isSaved ? (
                      <>
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20" style={{ marginRight: '0.5rem' }}>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                        </svg>
                        Saved
                      </>
                    ) : (
                      <>
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20" style={{ marginRight: '0.5rem' }}>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                        </svg>
                        Save Job
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Job Info */}
          <div className="job-details-info">
            <div className="job-details-info-item">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span>{job.jobType.replace('_', ' ')}</span>
            </div>
            {job.location && (
              <div className="job-details-info-item">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>{job.location}</span>
              </div>
            )}
            {job.isRemote && (
              <div className="job-details-info-item">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <span>Remote</span>
              </div>
            )}
            {job.salaryMin && job.salaryMax && (
              <div className="job-details-info-item">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>
                  {job.salaryCurrency} {job.salaryMin.toLocaleString()} - {job.salaryMax.toLocaleString()}
                  {job.salaryPeriod && ` / ${job.salaryPeriod}`}
                </span>
              </div>
            )}
            {job.experienceMinYears !== undefined && (
              <div className="job-details-info-item">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>
                  {job.experienceMinYears}
                  {job.experienceMaxYears ? ` - ${job.experienceMaxYears}` : '+'} years
                </span>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="job-details-section">
            <h2 className="job-details-section-title">Job Description</h2>
            <div
              className="job-details-description"
              dangerouslySetInnerHTML={{ __html: job.jobDescription }}
            />
          </div>

          {/* Requirements */}
          {job.requiredSkills && job.requiredSkills.length > 0 && (
            <div className="job-details-section">
              <h2 className="job-details-section-title">Required Skills</h2>
              <div className="job-details-skills">
                {job.requiredSkills.map((skill: string, index: number) => (
                  <span key={index} className="job-details-skill-tag">
                    {skill.trim()}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Application Deadline */}
          {job.applicationDeadline && (
            <div className="job-details-section">
              <h2 className="job-details-section-title">Application Deadline</h2>
              <p>{formatDate(job.applicationDeadline)}</p>
            </div>
          )}

          {/* Company Info - Will be shown if company data is available */}
          {company && company.companyName && (
            <div className="job-details-section">
              <h2 className="job-details-section-title">About Company</h2>
              <div className="job-details-company">
                {company.logoUrl && (
                  <img
                    src={getImageUrl(company.logoUrl) || company.logoUrl}
                    alt={company.companyName}
                    className="job-details-company-logo"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
                <div>
                  <h3>{company.companyName}</h3>
                  {company.description && <p>{company.description}</p>}
                  {company.companySlug && (
                    <Link to={`${ROUTES.COMPANY_VIEW}/${company.companySlug}`}>
                      <Button variant="outline" size="sm">
                        View Company Profile
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="job-details-sidebar">
          <div className="job-details-sidebar-card">
            <h3>Job Summary</h3>
            <div className="job-details-sidebar-item">
              <strong>Job Type:</strong>
              <span>{job.jobType.replace('_', ' ')}</span>
            </div>
            {job.location && (
              <div className="job-details-sidebar-item">
                <strong>Location:</strong>
                <span>{job.location}</span>
              </div>
            )}
            {job.experienceMinYears !== undefined && (
              <div className="job-details-sidebar-item">
                <strong>Experience:</strong>
                <span>
                  {job.experienceMinYears}
                  {job.experienceMaxYears ? ` - ${job.experienceMaxYears}` : '+'} years
                </span>
              </div>
            )}
            {job.numberOfOpenings && (
              <div className="job-details-sidebar-item">
                <strong>Openings:</strong>
                <span>{job.numberOfOpenings}</span>
              </div>
            )}
            {job.applicationDeadline && (
              <div className="job-details-sidebar-item">
                <strong>Deadline:</strong>
                <span>{formatDate(job.applicationDeadline)}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="job-details-modal-overlay" onClick={() => setShowApplyModal(false)}>
          <div className="job-details-modal" onClick={(e) => e.stopPropagation()}>
            <h2>Apply for {job.jobTitle}</h2>
            <div className="job-details-modal-content">
              <label>
                Cover Letter (Optional)
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Tell us why you're a good fit for this position..."
                  rows={6}
                  className="job-details-modal-textarea"
                />
              </label>
            </div>
            <div className="job-details-modal-actions">
              <Button variant="outline" onClick={() => setShowApplyModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSubmitApplication} disabled={applying}>
                {applying ? 'Applying...' : 'Submit Application'}
              </Button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

export default JobDetails;

