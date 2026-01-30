// Job Search page - Search and filter jobs (Public - No login required)

import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { jobService } from '@/services/jobService';
import { applicationService } from '@/services/applicationService';
import { profileService } from '@/services/profileService';
import { Job, JobType, RemoteType } from '@/types/providers';
import { ROUTES } from '@/constants/routes';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import toast from 'react-hot-toast';
import './JobSearch.css';

const JobSearch: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null);
  const [profileStrength, setProfileStrength] = useState<number | null>(null);
  const limit = 12;

  // Filters
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState<JobType | 'all'>('all');
  const [isRemote, setIsRemote] = useState<boolean | undefined>(undefined);
  const [remoteType, setRemoteType] = useState<RemoteType | 'all'>('all');
  const [industry, setIndustry] = useState('');
  const [experienceMin, setExperienceMin] = useState<number | undefined>(undefined);
  const [experienceMax, setExperienceMax] = useState<number | undefined>(undefined);
  const [salaryMin, setSalaryMin] = useState<number | undefined>(undefined);
  const [salaryMax, setSalaryMax] = useState<number | undefined>(undefined);
  const [salaryCurrency, setSalaryCurrency] = useState('INR');

  // Initial load - fetch jobs on mount
  useEffect(() => {
    fetchJobs();
  }, []);

  // Check profile strength for seekers
  useEffect(() => {
    if (isAuthenticated && user?.accountType === 'seeker') {
      checkProfileStrength();
    }
  }, [isAuthenticated, user]);

  // Debounced search - fetch when search changes
  useEffect(() => {
    const timer = setTimeout(() => {
      if (page === 1) {
        fetchJobs();
      } else {
        setPage(1);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch when filters or page changes
  useEffect(() => {
    // Skip if this is the initial mount (handled by first useEffect)
    if (page === 1 && !search && !location && jobType === 'all' && isRemote === undefined && 
        remoteType === 'all' && !industry && experienceMin === undefined && 
        experienceMax === undefined && !salaryMin && !salaryMax) {
      return;
    }
    fetchJobs();
  }, [page, location, jobType, isRemote, remoteType, industry, experienceMin, experienceMax, salaryMin, salaryMax, salaryCurrency]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params: any = {
        page,
        limit,
      };

      // Only add search if it has content
      if (search && search.trim()) {
        params.search = search.trim();
      }
      
      if (location && location.trim()) {
        params.location = location.trim();
      }
      
      if (jobType !== 'all') {
        params.jobType = jobType;
      }
      
      if (isRemote !== undefined) {
        params.isRemote = isRemote;
      }
      
      if (remoteType !== 'all') {
        params.remoteType = remoteType;
      }
      
      if (industry) {
        params.industry = industry;
      }
      
      if (experienceMin !== undefined) {
        params.experienceMinYears = experienceMin;
      }
      
      if (experienceMax !== undefined) {
        params.experienceMaxYears = experienceMax;
      }
      
      if (salaryMin !== undefined && salaryMin > 0) {
        params.salaryMin = salaryMin;
      }
      
      if (salaryMax !== undefined && salaryMax > 0) {
        params.salaryMax = salaryMax;
      }
      
      if (salaryCurrency) {
        params.salaryCurrency = salaryCurrency;
      }

      console.log('Fetching jobs with params:', params);
      const response = await jobService.searchJobs(params);
      
      if (response.success && response.data) {
        setJobs(response.data.jobs || []);
        setTotalPages(response.data.totalPages || 1);
        setTotal(response.data.total || 0);
        
        if (response.data.jobs && response.data.jobs.length === 0 && (search || activeFiltersCount > 0)) {
          toast.error('No jobs found matching your criteria', { duration: 3000 });
        }
      } else {
        toast.error(response.message || 'Failed to load jobs');
      }
    } catch (error: any) {
      console.error('Error fetching jobs:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to load jobs';
      toast.error(errorMessage);
      setJobs([]);
      setTotal(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchJobs();
  };

  const handleReset = () => {
    setSearch('');
    setLocation('');
    setJobType('all');
    setIsRemote(undefined);
    setRemoteType('all');
    setIndustry('');
    setExperienceMin(undefined);
    setExperienceMax(undefined);
    setSalaryMin(undefined);
    setSalaryMax(undefined);
    setSalaryCurrency('INR');
    setPage(1);
  };

  const checkProfileStrength = async () => {
    if (!isAuthenticated || user?.accountType !== 'seeker') return;
    
    try {
      const response = await profileService.getSeekerProfileStrength();
      if (response.success && response.data) {
        const strength = response.data.percentage || response.data.strength || 0;
        setProfileStrength(strength);
      }
    } catch (error) {
      console.error('Failed to check profile strength:', error);
    }
  };

  const handleApply = async (jobId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast.error('Please login to apply');
      navigate(ROUTES.SEEKER_LOGIN);
      return;
    }

    if (user?.accountType !== 'seeker') {
      toast.error('Only job seekers can apply for jobs');
      return;
    }

    const MIN_PROFILE_STRENGTH = 50;
    
    // Check profile strength
    let currentStrength = profileStrength;
    if (currentStrength === null) {
      try {
        const response = await profileService.getSeekerProfileStrength();
        if (response.success && response.data) {
          currentStrength = response.data.percentage || response.data.strength || 0;
          setProfileStrength(currentStrength);
        }
      } catch (error) {
        console.error('Failed to check profile strength:', error);
        toast.error('Unable to verify profile completion. Please complete your profile first.');
        navigate(ROUTES.SEEKER_PROFILE);
        return;
      }
    }

    if (currentStrength !== null && currentStrength < MIN_PROFILE_STRENGTH) {
      toast.error(`Please complete your profile (${currentStrength}% complete). Minimum ${MIN_PROFILE_STRENGTH}% required to apply.`, {
        duration: 5000,
      });
      navigate(ROUTES.SEEKER_PROFILE);
      return;
    }

    // Check if already applied
    try {
      const applicationsResponse = await applicationService.getMyApplications();
      if (applicationsResponse.success && applicationsResponse.data) {
        const hasApplied = applicationsResponse.data.some(app => app.jobId === jobId);
        if (hasApplied) {
          toast.error('You have already applied for this job');
          navigate(`${ROUTES.JOB_DETAILS.replace(':id', jobId)}`);
          return;
        }
      }
    } catch (error) {
      console.error('Failed to check application status:', error);
    }

    // Navigate to job details page to apply
    navigate(`${ROUTES.JOB_DETAILS.replace(':id', jobId)}`);
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (search.trim()) count++;
    if (location.trim()) count++;
    if (jobType !== 'all') count++;
    if (isRemote !== undefined) count++;
    if (remoteType !== 'all') count++;
    if (industry) count++;
    if (experienceMin !== undefined) count++;
    if (experienceMax !== undefined) count++;
    if (salaryMin) count++;
    if (salaryMax) count++;
    return count;
  };

  const activeFiltersCount = getActiveFiltersCount();

  return (
    <>
      <Helmet>
        <title>Search Jobs - Naukari</title>
        <meta name="description" content="Search and find your dream job. Browse thousands of job opportunities." />
      </Helmet>

      <Header />

      <div className="job-search-container">
        <div className="job-search-header">
          <h1 className="job-search-title">Find Your Dream Job</h1>
          <p className="job-search-subtitle">Discover thousands of opportunities - No login required</p>
        </div>

        {/* Main Search Bar */}
        <div className="job-search-main-search">
          <form onSubmit={handleSearch} className="job-search-main-form">
            <div className="job-search-main-input-group">
              <div className="job-search-icon-input">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Job title, skills, company, or keywords..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSearch(e);
                    }
                  }}
                  className="job-search-main-input"
                />
              </div>
              <div className="job-search-icon-input">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="job-search-main-input"
                />
              </div>
              <Button type="submit" variant="primary" size="lg">
                Search Jobs
              </Button>
            </div>
          </form>
        </div>

        {/* Quick Filters */}
        <div className="job-search-quick-filters">
          <div className="job-search-quick-filter-group">
            <label>Job Type:</label>
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value as JobType | 'all')}
              className="job-search-quick-select"
            >
              <option value="all">All Types</option>
              <option value="full_time">Full Time</option>
              <option value="part_time">Part Time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
              <option value="freelance">Freelance</option>
            </select>
          </div>

          <div className="job-search-quick-filter-group">
            <label>
              <input
                type="checkbox"
                checked={isRemote === true}
                onChange={(e) => setIsRemote(e.target.checked ? true : undefined)}
              />
              Remote Jobs
            </label>
          </div>

          <div className="job-search-quick-filter-group">
            <button
              type="button"
              className="job-search-advanced-toggle"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            >
              {showAdvancedFilters ? 'Hide' : 'Show'} Advanced Filters
              {activeFiltersCount > 0 && (
                <span className="job-search-filter-badge">{activeFiltersCount}</span>
              )}
            </button>
          </div>

          {activeFiltersCount > 0 && (
            <div className="job-search-quick-filter-group">
              <Button type="button" variant="outline" size="sm" onClick={handleReset}>
                Clear All
              </Button>
            </div>
          )}
        </div>

        {/* Advanced Filters */}
        {showAdvancedFilters && (
          <div className="job-search-advanced-filters-panel">
            <div className="job-search-advanced-filters-grid">
              <div className="job-search-filter-field">
                <label>Industry</label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="job-search-filter-input"
                >
                  <option value="">All Industries</option>
                  <option value="Technology">Technology</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Finance">Finance</option>
                  <option value="Education">Education</option>
                  <option value="Manufacturing">Manufacturing</option>
                  <option value="Retail">Retail</option>
                  <option value="Real Estate">Real Estate</option>
                  <option value="Hospitality">Hospitality</option>
                  <option value="Media">Media</option>
                  <option value="Consulting">Consulting</option>
                </select>
              </div>

              <div className="job-search-filter-field">
                <label>Remote Type</label>
                <select
                  value={remoteType}
                  onChange={(e) => setRemoteType(e.target.value as RemoteType | 'all')}
                  className="job-search-filter-input"
                >
                  <option value="all">All</option>
                  <option value="fully_remote">Fully Remote</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="on_site">On-Site</option>
                </select>
              </div>

              <div className="job-search-filter-field">
                <label>Experience (Years)</label>
                <div className="job-search-range-inputs">
                  <input
                    type="number"
                    placeholder="Min"
                    min="0"
                    value={experienceMin || ''}
                    onChange={(e) => setExperienceMin(e.target.value ? Number(e.target.value) : undefined)}
                    className="job-search-filter-input"
                  />
                  <span>to</span>
                  <input
                    type="number"
                    placeholder="Max"
                    min="0"
                    value={experienceMax || ''}
                    onChange={(e) => setExperienceMax(e.target.value ? Number(e.target.value) : undefined)}
                    className="job-search-filter-input"
                  />
                </div>
              </div>

              <div className="job-search-filter-field">
                <label>Salary Range</label>
                <div className="job-search-range-inputs">
                  <select
                    value={salaryCurrency}
                    onChange={(e) => setSalaryCurrency(e.target.value)}
                    className="job-search-filter-input"
                    style={{ minWidth: '80px' }}
                  >
                    <option value="INR">₹ INR</option>
                    <option value="USD">$ USD</option>
                    <option value="EUR">€ EUR</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Min"
                    min="0"
                    value={salaryMin || ''}
                    onChange={(e) => setSalaryMin(e.target.value ? Number(e.target.value) : undefined)}
                    className="job-search-filter-input"
                  />
                  <span>to</span>
                  <input
                    type="number"
                    placeholder="Max"
                    min="0"
                    value={salaryMax || ''}
                    onChange={(e) => setSalaryMax(e.target.value ? Number(e.target.value) : undefined)}
                    className="job-search-filter-input"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        <div className="job-search-results">
          <div className="job-search-results-header">
            <h2>
              {loading ? 'Searching...' : total > 0 ? `${total.toLocaleString()} Jobs Found` : 'No Jobs Found'}
            </h2>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
              {!search && activeFiltersCount === 0 && total > 0 && (
                <span style={{ fontSize: '0.875rem', color: '#6b7280', fontStyle: 'italic' }}>
                  Showing most viewed jobs
                </span>
              )}
              {activeFiltersCount > 0 && (
                <span className="job-search-active-filters">
                  {activeFiltersCount} filter{activeFiltersCount !== 1 ? 's' : ''} active
                </span>
              )}
            </div>
          </div>

          {loading ? (
            <Loading text="Loading jobs..." />
          ) : jobs.length === 0 ? (
            <div className="job-search-empty">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="64" height="64">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <h3>No jobs found</h3>
              <p>
                {search || activeFiltersCount > 0 
                  ? 'Try adjusting your search criteria or filters' 
                  : 'Start searching for jobs using the search bar above'}
              </p>
              {(search || activeFiltersCount > 0) && (
                <Button variant="primary" onClick={handleReset}>
                  Clear All Filters
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="job-search-grid">
                {jobs.map((job) => (
                  <div key={job.id} className="job-search-card" onClick={() => navigate(`${ROUTES.JOB_DETAILS.replace(':id', job.id)}`)}>
                    <div className="job-search-card-header">
                      <h3 className="job-search-card-title">{job.jobTitle}</h3>
                      {job.isFeatured && (
                        <span className="job-search-badge-featured">Featured</span>
                      )}
                    </div>
                    <div className="job-search-card-company">
                      {job.industry || 'Company'}
                    </div>
                    {job.shortDescription && (
                      <p className="job-search-card-description">{job.shortDescription}</p>
                    )}
                    <div className="job-search-card-details">
                      <span className="job-search-card-detail">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        {job.jobType.replace('_', ' ')}
                      </span>
                      {job.location && (
                        <span className="job-search-card-detail">
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          {job.location}
                        </span>
                      )}
                      {job.isRemote && (
                        <span className="job-search-card-detail">
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          {job.remoteType ? job.remoteType.replace('_', ' ') : 'Remote'}
                        </span>
                      )}
                      {job.experienceMinYears !== undefined && (
                        <span className="job-search-card-detail">
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {job.experienceMinYears}
                          {job.experienceMaxYears ? ` - ${job.experienceMaxYears}` : '+'} yrs
                        </span>
                      )}
                      {job.salaryMin && job.salaryMax && (
                        <span className="job-search-card-detail">
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {job.salaryCurrency} {job.salaryMin.toLocaleString()} - {job.salaryMax.toLocaleString()}
                        </span>
                      )}
                    </div>
                    <div className="job-search-card-actions">
                      {isAuthenticated && user?.accountType === 'seeker' && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={(e) => handleApply(job.id, e)}
                          disabled={applyingJobId === job.id}
                        >
                          {applyingJobId === job.id ? 'Checking...' : 'Apply Now'}
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`${ROUTES.JOB_DETAILS.replace(':id', job.id)}`);
                        }}
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="job-search-pagination">
                  <Button
                    variant="outline"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1 || loading}
                  >
                    Previous
                  </Button>
                  <span className="job-search-pagination-info">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages || loading}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
};

export default JobSearch;
