// Experience Section Component for Seeker Profile

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { seekerService } from '@/services/seekerService';
import { SeekerExperience, CreateSeekerExperienceData, UpdateSeekerExperienceData } from '@/types/seekers';
import toast from 'react-hot-toast';

interface ExperienceFormData {
  jobTitle: string;
  companyName: string;
  companyLocation?: string;
  employmentType: 'full_time' | 'part_time' | 'contract' | 'internship' | 'freelance';
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  description?: string;
  achievements?: string;
  skillsUsed?: string;
}

interface ExperienceSectionProps {
  onUpdate?: () => void;
}

const ExperienceSection: React.FC<ExperienceSectionProps> = ({ onUpdate }) => {
  const [experiences, setExperiences] = useState<SeekerExperience[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingExperience, setEditingExperience] = useState<SeekerExperience | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<ExperienceFormData>();

  const isCurrent = watch('isCurrent');

  useEffect(() => {
    fetchExperiences();
  }, []);

  const fetchExperiences = async () => {
    try {
      setLoading(true);
      const response = await seekerService.getExperience();
      if (response.success && response.data) {
        setExperiences(response.data);
      }
    } catch (error: any) {
      console.error('Failed to fetch experience:', error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: ExperienceFormData) => {
    try {
      setSaving(true);

      const processedData = {
        jobTitle: data.jobTitle,
        companyName: data.companyName,
        companyLocation: data.companyLocation || undefined,
        employmentType: data.employmentType,
        startDate: data.startDate,
        endDate: data.isCurrent ? undefined : (data.endDate || undefined),
        isCurrent: data.isCurrent,
        description: data.description || undefined,
        achievements: data.achievements ? data.achievements.split('\n').filter(Boolean) : undefined,
        skillsUsed: data.skillsUsed ? data.skillsUsed.split(',').map(s => s.trim()).filter(Boolean) : undefined,
      };

      if (editingExperience) {
        const experienceData: UpdateSeekerExperienceData = processedData;
        const response = await seekerService.updateExperience(editingExperience.id, experienceData);
        if (response.success) {
          toast.success('Experience updated successfully!');
          setShowForm(false);
          setEditingExperience(null);
          reset();
          fetchExperiences();
          if (onUpdate) onUpdate();
        } else {
          toast.error(response.message || 'Failed to update experience');
        }
      } else {
        const experienceData: CreateSeekerExperienceData = processedData;
        const response = await seekerService.addExperience(experienceData);
        if (response.success) {
          toast.success('Experience added successfully!');
          setShowForm(false);
          reset();
          fetchExperiences();
          if (onUpdate) onUpdate();
        } else {
          toast.error(response.message || 'Failed to add experience');
        }
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to save experience');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (experience: SeekerExperience) => {
    setEditingExperience(experience);
    setShowForm(true);
    reset({
      jobTitle: experience.jobTitle,
      companyName: experience.companyName,
      companyLocation: experience.companyLocation || '',
      employmentType: experience.employmentType,
      startDate: experience.startDate ? experience.startDate.split('T')[0] : '',
      endDate: experience.endDate ? experience.endDate.split('T')[0] : '',
      isCurrent: experience.isCurrent,
      description: experience.description || '',
      achievements: experience.achievements?.join('\n') || '',
      skillsUsed: experience.skillsUsed?.join(', ') || '',
    });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this experience entry?')) {
      return;
    }

    try {
      setDeleting(id);
      const response = await seekerService.deleteExperience(id);
      if (response.success) {
        toast.success('Experience deleted successfully!');
        fetchExperiences();
        if (onUpdate) onUpdate();
      } else {
        toast.error(response.message || 'Failed to delete experience');
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to delete experience');
    } finally {
      setDeleting(null);
    }
  };

  const formatDate = (dateString?: string): string => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    } catch {
      return dateString;
    }
  };

  const formatEmploymentType = (type: string): string => {
    return type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <div style={{ marginBottom: '2rem' }}>
      <div className="profile-section-header">
        <h2 className="profile-section-title">Work Experience</h2>
        {!showForm && (
          <button
            type="button"
            className="profile-edit-button"
            onClick={() => {
              setShowForm(true);
              setEditingExperience(null);
              reset({
                jobTitle: '',
                companyName: '',
                companyLocation: '',
                employmentType: 'full_time',
                startDate: '',
                endDate: '',
                isCurrent: false,
                description: '',
                achievements: '',
                skillsUsed: '',
              });
            }}
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Experience
          </button>
        )}
      </div>

      {showForm ? (
        <form className="profile-form" onSubmit={handleSubmit(onSubmit)}>
          <div className="profile-form-row">
            <div className="profile-form-group">
              <label className="profile-label">
                Job Title <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                {...register('jobTitle', { required: 'Job title is required' })}
                type="text"
                className={`profile-input ${errors.jobTitle ? 'profile-input-error' : ''}`}
                placeholder="e.g., Software Engineer"
              />
              {errors.jobTitle && (
                <p style={{ color: '#dc2626', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                  {errors.jobTitle.message}
                </p>
              )}
            </div>
            <div className="profile-form-group">
              <label className="profile-label">
                Company Name <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                {...register('companyName', { required: 'Company name is required' })}
                type="text"
                className={`profile-input ${errors.companyName ? 'profile-input-error' : ''}`}
                placeholder="Company Name"
              />
              {errors.companyName && (
                <p style={{ color: '#dc2626', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                  {errors.companyName.message}
                </p>
              )}
            </div>
            <div className="profile-form-group">
              <label className="profile-label">Company Location</label>
              <input
                {...register('companyLocation')}
                type="text"
                className="profile-input"
                placeholder="City, Country"
              />
            </div>
            <div className="profile-form-group">
              <label className="profile-label">Employment Type</label>
              <select
                {...register('employmentType')}
                className="profile-select"
              >
                <option value="full_time">Full Time</option>
                <option value="part_time">Part Time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
                <option value="freelance">Freelance</option>
              </select>
            </div>
            <div className="profile-form-group">
              <label className="profile-label">
                Start Date <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                {...register('startDate', { required: 'Start date is required' })}
                type="date"
                className={`profile-input ${errors.startDate ? 'profile-input-error' : ''}`}
                max={new Date().toISOString().split('T')[0]}
              />
              {errors.startDate && (
                <p style={{ color: '#dc2626', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                  {errors.startDate.message}
                </p>
              )}
            </div>
            <div className="profile-form-group">
              <label className="profile-label">End Date</label>
              <input
                {...register('endDate')}
                type="date"
                className="profile-input"
                disabled={isCurrent}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>

          <div className="profile-form-group">
            <label className="profile-label">
              <input
                {...register('isCurrent')}
                type="checkbox"
                style={{ marginRight: '0.5rem' }}
              />
              Current Job
            </label>
          </div>

          <div className="profile-form-group">
            <label className="profile-label">Description</label>
            <textarea
              {...register('description')}
              className="profile-textarea"
              placeholder="Describe your role and responsibilities..."
              maxLength={2000}
              rows={4}
            />
          </div>

          <div className="profile-form-group">
            <label className="profile-label">Achievements (one per line)</label>
            <textarea
              {...register('achievements')}
              className="profile-textarea"
              placeholder="Enter achievements, one per line..."
              rows={3}
            />
          </div>

          <div className="profile-form-group">
            <label className="profile-label">Skills Used (comma-separated)</label>
            <input
              {...register('skillsUsed')}
              type="text"
              className="profile-input"
              placeholder="e.g., JavaScript, React, Node.js"
            />
          </div>

          <div className="profile-form-actions">
            <button
              type="submit"
              className="profile-save-button"
              disabled={saving}
            >
              {saving ? (
                <>
                  <div className="profile-loading-spinner" style={{ width: '1rem', height: '1rem', borderWidth: '2px' }}></div>
                  Saving...
                </>
              ) : (
                <>
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: '1rem', height: '1rem' }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {editingExperience ? 'Update Experience' : 'Add Experience'}
                </>
              )}
            </button>
            <button
              type="button"
              className="profile-cancel-button"
              onClick={() => {
                setShowForm(false);
                setEditingExperience(null);
                reset();
              }}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="profile-form">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <div className="profile-loading-spinner"></div>
            </div>
          ) : experiences.length > 0 ? (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {experiences.map((experience) => (
                <div
                  key={experience.id}
                  style={{
                    padding: '1.5rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    background: experience.isCurrent ? '#eff6ff' : '#fff',
                    position: 'relative',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', marginBottom: '0.25rem' }}>
                        {experience.jobTitle}
                        {experience.isCurrent && (
                          <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', color: '#2563eb', fontWeight: '500' }}>
                            (Current)
                          </span>
                        )}
                      </h3>
                      <p style={{ fontSize: '1rem', color: '#374151', marginBottom: '0.25rem' }}>
                        {experience.companyName}
                        {experience.companyLocation && `, ${experience.companyLocation}`}
                      </p>
                      <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                        <span>{formatEmploymentType(experience.employmentType)}</span>
                        <span>
                          {formatDate(experience.startDate)} - {experience.isCurrent ? 'Present' : experience.endDate ? formatDate(experience.endDate) : 'Present'}
                        </span>
                      </div>
                      {experience.description && (
                        <p style={{ marginTop: '0.75rem', fontSize: '0.875rem', color: '#6b7280', lineHeight: '1.6' }}>
                          {experience.description}
                        </p>
                      )}
                      {experience.achievements && experience.achievements.length > 0 && (
                        <div style={{ marginTop: '0.75rem' }}>
                          <p style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.25rem' }}>Achievements:</p>
                          <ul style={{ fontSize: '0.875rem', color: '#6b7280', paddingLeft: '1.5rem', lineHeight: '1.6' }}>
                            {experience.achievements.map((achievement, idx) => (
                              <li key={idx}>{achievement}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {experience.skillsUsed && experience.skillsUsed.length > 0 && (
                        <div style={{ marginTop: '0.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                          {experience.skillsUsed.map((skill, idx) => (
                            <span
                              key={idx}
                              style={{
                                padding: '0.25rem 0.75rem',
                                background: '#f3f4f6',
                                borderRadius: '0.375rem',
                                fontSize: '0.75rem',
                                color: '#374151',
                              }}
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => handleEdit(experience)}
                        style={{
                          padding: '0.5rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '0.375rem',
                          background: '#fff',
                          cursor: 'pointer',
                          color: '#374151',
                        }}
                        title="Edit experience"
                      >
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: '1rem', height: '1rem' }}>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(experience.id)}
                        disabled={deleting === experience.id}
                        style={{
                          padding: '0.5rem',
                          border: '1px solid #fca5a5',
                          borderRadius: '0.375rem',
                          background: '#fff',
                          cursor: deleting === experience.id ? 'not-allowed' : 'pointer',
                          color: '#dc2626',
                          opacity: deleting === experience.id ? 0.5 : 1,
                        }}
                        title="Delete experience"
                      >
                        {deleting === experience.id ? (
                          <div className="profile-loading-spinner" style={{ width: '1rem', height: '1rem', borderWidth: '2px', borderColor: '#dc2626' }}></div>
                        ) : (
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: '1rem', height: '1rem' }}>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#6b7280', fontStyle: 'italic' }}>No work experience entries yet. Click "Add Experience" to get started.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default ExperienceSection;

