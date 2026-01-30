// Education Section Component for Seeker Profile

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { seekerService } from '@/services/seekerService';
import { SeekerEducation, CreateSeekerEducationData, UpdateSeekerEducationData } from '@/types/seekers';
import toast from 'react-hot-toast';

interface EducationFormData {
  degree: string;
  fieldOfStudy?: string;
  institutionName: string;
  institutionLocation?: string;
  startDate?: string;
  endDate?: string;
  isCurrent: boolean;
  gradeCgpa?: string;
  description?: string;
}

interface EducationSectionProps {
  onUpdate?: () => void;
}

const EducationSection: React.FC<EducationSectionProps> = ({ onUpdate }) => {
  const [educations, setEducations] = useState<SeekerEducation[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingEducation, setEditingEducation] = useState<SeekerEducation | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<EducationFormData>();

  const isCurrent = watch('isCurrent');

  useEffect(() => {
    fetchEducations();
  }, []);

  const fetchEducations = async () => {
    try {
      setLoading(true);
      const response = await seekerService.getEducation();
      if (response.success && response.data) {
        setEducations(response.data);
      }
    } catch (error: any) {
      console.error('Failed to fetch education:', error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: EducationFormData) => {
    try {
      setSaving(true);

      if (editingEducation) {
        const educationData: UpdateSeekerEducationData = {
          degree: data.degree,
          fieldOfStudy: data.fieldOfStudy || undefined,
          institutionName: data.institutionName,
          institutionLocation: data.institutionLocation || undefined,
          startDate: data.startDate || undefined,
          endDate: data.isCurrent ? undefined : (data.endDate || undefined),
          isCurrent: data.isCurrent,
          gradeCgpa: data.gradeCgpa || undefined,
          description: data.description || undefined,
        };
        const response = await seekerService.updateEducation(editingEducation.id, educationData);
        if (response.success) {
          toast.success('Education updated successfully!');
          setShowForm(false);
          setEditingEducation(null);
          reset();
          fetchEducations();
          if (onUpdate) onUpdate();
        } else {
          toast.error(response.message || 'Failed to update education');
        }
      } else {
        const educationData: CreateSeekerEducationData = {
          degree: data.degree,
          fieldOfStudy: data.fieldOfStudy || undefined,
          institutionName: data.institutionName,
          institutionLocation: data.institutionLocation || undefined,
          startDate: data.startDate || undefined,
          endDate: data.isCurrent ? undefined : (data.endDate || undefined),
          isCurrent: data.isCurrent,
          gradeCgpa: data.gradeCgpa || undefined,
          description: data.description || undefined,
        };
        const response = await seekerService.addEducation(educationData);
        if (response.success) {
          toast.success('Education added successfully!');
          setShowForm(false);
          reset();
          fetchEducations();
          if (onUpdate) onUpdate();
        } else {
          toast.error(response.message || 'Failed to add education');
        }
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to save education');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (education: SeekerEducation) => {
    setEditingEducation(education);
    setShowForm(true);
    reset({
      degree: education.degree,
      fieldOfStudy: education.fieldOfStudy || '',
      institutionName: education.institutionName,
      institutionLocation: education.institutionLocation || '',
      startDate: education.startDate ? education.startDate.split('T')[0] : '',
      endDate: education.endDate ? education.endDate.split('T')[0] : '',
      isCurrent: education.isCurrent,
      gradeCgpa: education.gradeCgpa || '',
      description: education.description || '',
    });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this education entry?')) {
      return;
    }

    try {
      setDeleting(id);
      const response = await seekerService.deleteEducation(id);
      if (response.success) {
        toast.success('Education deleted successfully!');
        fetchEducations();
        if (onUpdate) onUpdate();
      } else {
        toast.error(response.message || 'Failed to delete education');
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to delete education');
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

  return (
    <div style={{ marginBottom: '2rem' }}>
      <div className="profile-section-header">
        <h2 className="profile-section-title">Education</h2>
        {!showForm && (
          <button
            type="button"
            className="profile-edit-button"
            onClick={() => {
              setShowForm(true);
              setEditingEducation(null);
              reset({
                degree: '',
                fieldOfStudy: '',
                institutionName: '',
                institutionLocation: '',
                startDate: '',
                endDate: '',
                isCurrent: false,
                gradeCgpa: '',
                description: '',
              });
            }}
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Education
          </button>
        )}
      </div>

      {showForm ? (
        <form className="profile-form" onSubmit={handleSubmit(onSubmit)}>
          <div className="profile-form-row">
            <div className="profile-form-group">
              <label className="profile-label">
                Degree <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                {...register('degree', { required: 'Degree is required' })}
                type="text"
                className={`profile-input ${errors.degree ? 'profile-input-error' : ''}`}
                placeholder="e.g., Bachelor of Technology"
              />
              {errors.degree && (
                <p style={{ color: '#dc2626', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                  {errors.degree.message}
                </p>
              )}
            </div>
            <div className="profile-form-group">
              <label className="profile-label">Field of Study</label>
              <input
                {...register('fieldOfStudy')}
                type="text"
                className="profile-input"
                placeholder="e.g., Computer Science"
              />
            </div>
            <div className="profile-form-group">
              <label className="profile-label">
                Institution Name <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                {...register('institutionName', { required: 'Institution name is required' })}
                type="text"
                className={`profile-input ${errors.institutionName ? 'profile-input-error' : ''}`}
                placeholder="University/College Name"
              />
              {errors.institutionName && (
                <p style={{ color: '#dc2626', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                  {errors.institutionName.message}
                </p>
              )}
            </div>
            <div className="profile-form-group">
              <label className="profile-label">Institution Location</label>
              <input
                {...register('institutionLocation')}
                type="text"
                className="profile-input"
                placeholder="City, Country"
              />
            </div>
            <div className="profile-form-group">
              <label className="profile-label">Start Date</label>
              <input
                {...register('startDate')}
                type="date"
                className="profile-input"
                max={new Date().toISOString().split('T')[0]}
              />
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
              Currently Studying
            </label>
          </div>

          <div className="profile-form-row">
            <div className="profile-form-group">
              <label className="profile-label">Grade/CGPA</label>
              <input
                {...register('gradeCgpa')}
                type="text"
                className="profile-input"
                placeholder="e.g., 8.5/10 or 3.5/4.0"
              />
            </div>
          </div>

          <div className="profile-form-group">
            <label className="profile-label">Description</label>
            <textarea
              {...register('description')}
              className="profile-textarea"
              placeholder="Additional details about your education..."
              maxLength={1000}
              rows={4}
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
                  {editingEducation ? 'Update Education' : 'Add Education'}
                </>
              )}
            </button>
            <button
              type="button"
              className="profile-cancel-button"
              onClick={() => {
                setShowForm(false);
                setEditingEducation(null);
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
          ) : educations.length > 0 ? (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {educations.map((education) => (
                <div
                  key={education.id}
                  style={{
                    padding: '1.5rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    background: '#fff',
                    position: 'relative',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', marginBottom: '0.25rem' }}>
                        {education.degree}
                        {education.fieldOfStudy && ` - ${education.fieldOfStudy}`}
                      </h3>
                      <p style={{ fontSize: '1rem', color: '#374151', marginBottom: '0.25rem' }}>
                        {education.institutionName}
                        {education.institutionLocation && `, ${education.institutionLocation}`}
                      </p>
                      <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
                        {education.startDate && (
                          <span>
                            {formatDate(education.startDate)} - {education.isCurrent ? 'Present' : education.endDate ? formatDate(education.endDate) : 'Present'}
                          </span>
                        )}
                        {education.gradeCgpa && (
                          <span>Grade: {education.gradeCgpa}</span>
                        )}
                        {education.isCurrent && (
                          <span style={{ color: '#2563eb', fontWeight: '500' }}>Current</span>
                        )}
                      </div>
                      {education.description && (
                        <p style={{ marginTop: '0.75rem', fontSize: '0.875rem', color: '#6b7280', lineHeight: '1.6' }}>
                          {education.description}
                        </p>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => handleEdit(education)}
                        style={{
                          padding: '0.5rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '0.375rem',
                          background: '#fff',
                          cursor: 'pointer',
                          color: '#374151',
                        }}
                        title="Edit education"
                      >
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: '1rem', height: '1rem' }}>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(education.id)}
                        disabled={deleting === education.id}
                        style={{
                          padding: '0.5rem',
                          border: '1px solid #fca5a5',
                          borderRadius: '0.375rem',
                          background: '#fff',
                          cursor: deleting === education.id ? 'not-allowed' : 'pointer',
                          color: '#dc2626',
                          opacity: deleting === education.id ? 0.5 : 1,
                        }}
                        title="Delete education"
                      >
                        {deleting === education.id ? (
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
            <p style={{ color: '#6b7280', fontStyle: 'italic' }}>No education entries yet. Click "Add Education" to get started.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default EducationSection;

