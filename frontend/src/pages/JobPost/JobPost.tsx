// Job Post page component - Create/Edit job

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { jobService } from '@/services/jobService';
import { companyService } from '@/services/companyService';
import { Job, CreateJobData, UpdateJobData, JobType, RemoteType, SalaryPeriod, JobStatus } from '@/types/providers';
import { Company } from '@/types/providers';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import { ROUTES } from '@/constants/routes';
import toast from 'react-hot-toast';
import './JobPost.css';

interface JobFormData {
  jobTitle: string;
  shortDescription?: string;
  jobDescription: string;
  jobType: JobType;
  location?: string;
  isRemote: boolean;
  remoteType?: RemoteType;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency: string;
  salaryPeriod?: SalaryPeriod;
  salaryDisclosed: boolean;
  requiredSkills?: string;
  preferredSkills?: string;
  experienceMinYears: number;
  experienceMaxYears?: number;
  educationRequired?: string;
  industry?: string;
  department?: string;
  numberOfOpenings: number;
  applicationDeadline?: string;
  jobStatus: JobStatus;
}

const JobPost: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [company, setCompany] = useState<Company | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const isEditMode = !!id;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<JobFormData>({
    defaultValues: {
      isRemote: false,
      salaryCurrency: 'INR',
      salaryDisclosed: true,
      experienceMinYears: 0,
      numberOfOpenings: 1,
      jobStatus: 'draft',
      jobType: 'full_time',
    },
  });

  const isRemote = watch('isRemote');
  const salaryDisclosed = watch('salaryDisclosed');

  useEffect(() => {
    fetchCompany();
    if (isEditMode) {
      fetchJob();
    } else {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (job) {
      reset({
        jobTitle: job.jobTitle || '',
        shortDescription: job.shortDescription || '',
        jobDescription: job.jobDescription || '',
        jobType: job.jobType,
        location: job.location || '',
        isRemote: job.isRemote || false,
        remoteType: job.remoteType,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        salaryCurrency: job.salaryCurrency || 'INR',
        salaryPeriod: job.salaryPeriod,
        salaryDisclosed: job.salaryDisclosed !== undefined ? job.salaryDisclosed : true,
        requiredSkills: job.requiredSkills?.join(', ') || '',
        preferredSkills: job.preferredSkills?.join(', ') || '',
        experienceMinYears: job.experienceMinYears || 0,
        experienceMaxYears: job.experienceMaxYears,
        educationRequired: job.educationRequired || '',
        industry: job.industry || '',
        department: job.department || '',
        numberOfOpenings: job.numberOfOpenings || 1,
        applicationDeadline: job.applicationDeadline ? job.applicationDeadline.split('T')[0] : '',
        jobStatus: job.jobStatus || 'draft',
      });
    }
  }, [job, reset]);

  const fetchCompany = async () => {
    try {
      const response = await companyService.getMyCompany();
      if (response.success && response.data) {
        setCompany(response.data);
      } else {
        toast.error('Please create a company profile first');
        navigate(ROUTES.COMPANY_PROFILE);
      }
    } catch (error: any) {
      if (error.response?.status === 404) {
        toast.error('Please create a company profile first');
        navigate(ROUTES.COMPANY_PROFILE);
      } else {
        toast.error('Failed to load company profile');
      }
    }
  };

  const fetchJob = async () => {
    try {
      setLoading(true);
      const response = await jobService.getJob(id!);
      if (response.success && response.data) {
        setJob(response.data);
      } else {
        toast.error('Job not found');
        navigate(ROUTES.PROVIDER_DASHBOARD);
      }
    } catch (error: any) {
      toast.error('Failed to load job');
      navigate(ROUTES.PROVIDER_DASHBOARD);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: JobFormData) => {
    if (!company) {
      toast.error('Company profile not found');
      return;
    }

    try {
      setSaving(true);

      const requiredSkillsArray = data.requiredSkills
        ? data.requiredSkills.split(',').map(s => s.trim()).filter(s => s.length > 0)
        : [];
      const preferredSkillsArray = data.preferredSkills
        ? data.preferredSkills.split(',').map(s => s.trim()).filter(s => s.length > 0)
        : [];

      if (isEditMode && job) {
        const updateData: UpdateJobData = {
          jobTitle: data.jobTitle,
          shortDescription: data.shortDescription,
          jobDescription: data.jobDescription,
          jobType: data.jobType,
          location: data.location,
          isRemote: data.isRemote,
          remoteType: data.isRemote ? data.remoteType : undefined,
          salaryMin: data.salaryDisclosed ? data.salaryMin : undefined,
          salaryMax: data.salaryDisclosed ? data.salaryMax : undefined,
          salaryCurrency: data.salaryDisclosed ? data.salaryCurrency : undefined,
          salaryPeriod: data.salaryDisclosed ? data.salaryPeriod : undefined,
          salaryDisclosed: data.salaryDisclosed,
          requiredSkills: requiredSkillsArray.length > 0 ? requiredSkillsArray : undefined,
          preferredSkills: preferredSkillsArray.length > 0 ? preferredSkillsArray : undefined,
          experienceMinYears: data.experienceMinYears,
          experienceMaxYears: data.experienceMaxYears,
          educationRequired: data.educationRequired,
          industry: data.industry,
          department: data.department,
          numberOfOpenings: data.numberOfOpenings,
          applicationDeadline: data.applicationDeadline || undefined,
          jobStatus: data.jobStatus,
        };

        const response = await jobService.updateJob(job.id, updateData);
        if (response.success) {
          toast.success('Job updated successfully');
          navigate(ROUTES.PROVIDER_DASHBOARD);
        } else {
          toast.error(response.message || 'Failed to update job');
        }
      } else {
        const createData: CreateJobData = {
          companyId: company.id,
          jobTitle: data.jobTitle,
          shortDescription: data.shortDescription,
          jobDescription: data.jobDescription,
          jobType: data.jobType,
          location: data.location,
          isRemote: data.isRemote,
          remoteType: data.isRemote ? data.remoteType : undefined,
          salaryMin: data.salaryDisclosed ? data.salaryMin : undefined,
          salaryMax: data.salaryDisclosed ? data.salaryMax : undefined,
          salaryCurrency: data.salaryDisclosed ? data.salaryCurrency : 'INR',
          salaryPeriod: data.salaryDisclosed ? data.salaryPeriod : undefined,
          salaryDisclosed: data.salaryDisclosed,
          requiredSkills: requiredSkillsArray.length > 0 ? requiredSkillsArray : undefined,
          preferredSkills: preferredSkillsArray.length > 0 ? preferredSkillsArray : undefined,
          experienceMinYears: data.experienceMinYears,
          experienceMaxYears: data.experienceMaxYears,
          educationRequired: data.educationRequired,
          industry: data.industry,
          department: data.department,
          numberOfOpenings: data.numberOfOpenings,
          applicationDeadline: data.applicationDeadline || undefined,
          jobStatus: data.jobStatus,
        };

        const response = await jobService.createJob(createData);
        if (response.success) {
          toast.success('Job created successfully');
          navigate(ROUTES.PROVIDER_DASHBOARD);
        } else {
          toast.error(response.message || 'Failed to create job');
        }
      }
    } catch (error: any) {
      toast.error(error.message || 'An error occurred');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="job-post-container">
          <Loading />
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>{isEditMode ? 'Edit Job' : 'Post New Job'} - Naukari</title>
      </Helmet>
      
      <Header />
      
      <div className="job-post-container">
        <div className="job-post-content">
          <h1 className="job-post-title">{isEditMode ? 'Edit Job' : 'Post New Job'}</h1>
          
          <form className="job-post-form" onSubmit={handleSubmit(onSubmit)}>
            <div className="form-section">
              <h2>Job Details</h2>
              
              <div className="form-group">
                <label>
                  Job Title <span className="required">*</span>
                </label>
                <input
                  {...register('jobTitle', { required: 'Job title is required' })}
                  type="text"
                  className={errors.jobTitle ? 'error' : ''}
                  placeholder="e.g., Senior Software Engineer"
                />
                {errors.jobTitle && (
                  <span className="error-message">{errors.jobTitle.message}</span>
                )}
              </div>

              <div className="form-group">
                <label>Short Description</label>
                <input
                  {...register('shortDescription')}
                  type="text"
                  placeholder="Brief summary (max 200 characters)"
                  maxLength={200}
                />
              </div>

              <div className="form-group">
                <label>
                  Job Description <span className="required">*</span>
                </label>
                <textarea
                  {...register('jobDescription', { required: 'Job description is required' })}
                  rows={8}
                  className={errors.jobDescription ? 'error' : ''}
                  placeholder="Detailed job description, responsibilities, requirements..."
                />
                {errors.jobDescription && (
                  <span className="error-message">{errors.jobDescription.message}</span>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>
                    Job Type <span className="required">*</span>
                  </label>
                  <select {...register('jobType', { required: 'Job type is required' })}>
                    <option value="full_time">Full Time</option>
                    <option value="part_time">Part Time</option>
                    <option value="internship">Internship</option>
                    <option value="freelance">Freelance</option>
                    <option value="contract">Contract</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Number of Openings</label>
                  <input
                    {...register('numberOfOpenings', { min: 1, valueAsNumber: true })}
                    type="number"
                    min={1}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Location</label>
                  <input
                    {...register('location')}
                    type="text"
                    placeholder="e.g., Mumbai, India"
                  />
                </div>

                <div className="form-group">
                  <label>
                    <input
                      {...register('isRemote')}
                      type="checkbox"
                    />
                    Remote Work Available
                  </label>
                </div>
              </div>

              {isRemote && (
                <div className="form-group">
                  <label>Remote Type</label>
                  <select {...register('remoteType')}>
                    <option value="fully_remote">Fully Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="on_site">On Site</option>
                  </select>
                </div>
              )}
            </div>

            <div className="form-section">
              <h2>Salary Information</h2>
              
              <div className="form-group">
                <label>
                  <input
                    {...register('salaryDisclosed')}
                    type="checkbox"
                  />
                  Disclose Salary
                </label>
              </div>

              {salaryDisclosed && (
                <>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Minimum Salary</label>
                      <input
                        {...register('salaryMin', { valueAsNumber: true })}
                        type="number"
                        min={0}
                      />
                    </div>

                    <div className="form-group">
                      <label>Maximum Salary</label>
                      <input
                        {...register('salaryMax', { valueAsNumber: true })}
                        type="number"
                        min={0}
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Currency</label>
                      <select {...register('salaryCurrency')}>
                        <option value="INR">INR (₹)</option>
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Salary Period</label>
                      <select {...register('salaryPeriod')}>
                        <option value="per_year">Per Year</option>
                        <option value="per_month">Per Month</option>
                        <option value="per_hour">Per Hour</option>
                        <option value="per_project">Per Project</option>
                      </select>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="form-section">
              <h2>Requirements</h2>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Minimum Experience (Years)</label>
                  <input
                    {...register('experienceMinYears', { min: 0, valueAsNumber: true })}
                    type="number"
                    min={0}
                  />
                </div>

                <div className="form-group">
                  <label>Maximum Experience (Years)</label>
                  <input
                    {...register('experienceMaxYears', { valueAsNumber: true })}
                    type="number"
                    min={0}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Required Skills (comma-separated)</label>
                <input
                  {...register('requiredSkills')}
                  type="text"
                  placeholder="e.g., React, Node.js, TypeScript"
                />
              </div>

              <div className="form-group">
                <label>Preferred Skills (comma-separated)</label>
                <input
                  {...register('preferredSkills')}
                  type="text"
                  placeholder="e.g., AWS, Docker, Kubernetes"
                />
              </div>

              <div className="form-group">
                <label>Education Required</label>
                <input
                  {...register('educationRequired')}
                  type="text"
                  placeholder="e.g., Bachelor's in Computer Science"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Industry</label>
                  <input
                    {...register('industry')}
                    type="text"
                    placeholder="e.g., Technology, Healthcare"
                  />
                </div>

                <div className="form-group">
                  <label>Department</label>
                  <input
                    {...register('department')}
                    type="text"
                    placeholder="e.g., Engineering, Sales"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Application Deadline</label>
                <input
                  {...register('applicationDeadline')}
                  type="date"
                />
              </div>
            </div>

            <div className="form-section">
              <h2>Publishing</h2>
              
              <div className="form-group">
                <label>
                  Job Status <span className="required">*</span>
                </label>
                <select {...register('jobStatus', { required: 'Job status is required' })}>
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                </select>
                <p className="form-help">Note: New jobs require admin approval before going live</p>
              </div>
            </div>

            <div className="form-actions">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(ROUTES.PROVIDER_DASHBOARD)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={saving}
                disabled={saving}
              >
                {isEditMode ? 'Update Job' : 'Post Job'}
              </Button>
            </div>
          </form>
        </div>
      </div>
      
      <Footer />
    </>
  );
};

export default JobPost;


