// Seeker Profile page component with skills management

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { AppDispatch, RootState } from '@/store';
import { getProfileAsync, updateProfileAsync, uploadProfileImageAsync } from '@/store/slices/userSlice';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { API_CONFIG } from '@/constants/api';
import { profileService } from '@/services/profileService';
import { seekerService } from '@/services/seekerService';
import { SeekerProfile as SeekerProfileType, SeekerSkill, CreateSeekerSkillData, UpdateSeekerSkillData } from '@/types/seekers';
import EducationSection from '@/components/seekers/EducationSection';
import ExperienceSection from '@/components/seekers/ExperienceSection';
import toast from 'react-hot-toast';
import '../Profile/Profile.css';

// Helper function to get full image URL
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

interface ProfileData {
  firstName: string;
  lastName: string;
  displayName?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  country?: string;
  city?: string;
  address?: string;
  bio?: string;
  websiteUrl?: string;
}

interface SeekerProfileData {
  expectedSalaryMin?: number;
  expectedSalaryMax?: number;
  currency?: string;
  currentLocation?: string;
  preferredLocations?: string[];
  willingToRelocate?: boolean;
  remotePreference?: 'no' | 'yes' | 'hybrid';
  noticePeriodDays?: number;
  linkedinUrl?: string;
  portfolioUrl?: string;
  githubUrl?: string;
  availabilityStatus?: 'available' | 'not_available' | 'actively_looking' | 'open_to_opportunities';
}

interface SkillFormData {
  skillName: string;
  skillLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  yearsOfExperience: number;
  isPrimary: boolean;
}

const SeekerProfile: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { profile: user, isLoading: loading } = useSelector((state: RootState) => state.user);
  const { user: authUser } = useSelector((state: RootState) => state.auth);
  const [editing, setEditing] = useState(false);
  const [editingSeekerProfile, setEditingSeekerProfile] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatingImage, setUpdatingImage] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [profileStrength, setProfileStrength] = useState<number>(0);
  const [loadingStrength, setLoadingStrength] = useState(false);
  const [seekerProfile, setSeekerProfile] = useState<SeekerProfileType | null>(null);
  const [loadingSeekerProfile, setLoadingSeekerProfile] = useState(false);
  const [skills, setSkills] = useState<SeekerSkill[]>([]);
  const [loadingSkills, setLoadingSkills] = useState(false);
  const [showSkillForm, setShowSkillForm] = useState(false);
  const [editingSkill, setEditingSkill] = useState<SeekerSkill | null>(null);
  const [savingSkill, setSavingSkill] = useState(false);
  const [deletingSkill, setDeletingSkill] = useState<string | null>(null);

  const { register: registerProfile, handleSubmit: handleSubmitProfile, formState: { errors: profileErrors }, reset: resetProfile } = useForm<ProfileData>();
  const { register: registerSeeker, handleSubmit: handleSubmitSeeker, formState: { errors: seekerErrors }, reset: resetSeeker } = useForm<SeekerProfileData>();
  const { register: registerSkill, handleSubmit: handleSubmitSkill, formState: { errors: skillErrors }, reset: resetSkill } = useForm<SkillFormData>();

  const [formData, setFormData] = useState<ProfileData>({
    firstName: '',
    lastName: '',
    displayName: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    country: '',
    city: '',
    address: '',
    bio: '',
    websiteUrl: '',
  });

  const [seekerFormData, setSeekerFormData] = useState<SeekerProfileData>({
    expectedSalaryMin: undefined,
    expectedSalaryMax: undefined,
    currency: 'USD',
    currentLocation: '',
    preferredLocations: [],
    willingToRelocate: false,
    remotePreference: 'no',
    noticePeriodDays: 0,
    linkedinUrl: '',
    portfolioUrl: '',
    githubUrl: '',
    availabilityStatus: 'available',
  });

  // Check if user is a seeker
  useEffect(() => {
    const accountType = authUser?.accountType || (authUser as any)?.accountInfo?.accountType;
    if (accountType && accountType !== 'seeker') {
      toast.error('This page is only for job seekers');
    }
  }, [authUser]);

  const fetchProfileStrength = async () => {
    try {
      setLoadingStrength(true);
      const response = await profileService.getSeekerProfileStrength();
      if (response.success && response.data) {
        setProfileStrength(response.data.percentage || response.data.strength || 0);
      }
    } catch (error: any) {
      console.error('Failed to fetch profile strength:', error);
    } finally {
      setLoadingStrength(false);
    }
  };

  const fetchSeekerProfile = async () => {
    try {
      setLoadingSeekerProfile(true);
      const response = await seekerService.getProfile();
      if (response.success && response.data) {
        setSeekerProfile(response.data);
        setSeekerFormData({
          expectedSalaryMin: response.data.expectedSalaryMin,
          expectedSalaryMax: response.data.expectedSalaryMax,
          currency: response.data.currency || 'USD',
          currentLocation: response.data.currentLocation || '',
          preferredLocations: response.data.preferredLocations || [],
          willingToRelocate: response.data.willingToRelocate || false,
          remotePreference: response.data.remotePreference || 'no',
          noticePeriodDays: response.data.noticePeriodDays || 0,
          linkedinUrl: response.data.linkedinUrl || '',
          portfolioUrl: response.data.portfolioUrl || '',
          githubUrl: response.data.githubUrl || '',
          availabilityStatus: response.data.availabilityStatus || 'available',
        });
        resetSeeker({
          expectedSalaryMin: response.data.expectedSalaryMin,
          expectedSalaryMax: response.data.expectedSalaryMax,
          currency: response.data.currency || 'USD',
          currentLocation: response.data.currentLocation || '',
          preferredLocations: response.data.preferredLocations || [],
          willingToRelocate: response.data.willingToRelocate || false,
          remotePreference: response.data.remotePreference || 'no',
          noticePeriodDays: response.data.noticePeriodDays || 0,
          linkedinUrl: response.data.linkedinUrl || '',
          portfolioUrl: response.data.portfolioUrl || '',
          githubUrl: response.data.githubUrl || '',
          availabilityStatus: response.data.availabilityStatus || 'available',
        });
      }
    } catch (error: any) {
      console.error('Failed to fetch seeker profile:', error);
      // Profile might not exist yet, that's okay
    } finally {
      setLoadingSeekerProfile(false);
    }
  };

  const fetchSkills = async () => {
    try {
      setLoadingSkills(true);
      const response = await seekerService.getSkills();
      if (response.success && response.data) {
        setSkills(response.data);
      }
    } catch (error: any) {
      console.error('Failed to fetch skills:', error);
    } finally {
      setLoadingSkills(false);
    }
  };

  useEffect(() => {
    dispatch(getProfileAsync());
    fetchProfileStrength();
    fetchSeekerProfile();
    fetchSkills();
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      let formattedDateOfBirth = '';
      const dateOfBirth = user.accountInfo?.dateOfBirth || user.dateOfBirth;
      if (dateOfBirth) {
        try {
          const date = new Date(dateOfBirth);
          if (!isNaN(date.getTime())) {
            formattedDateOfBirth = date.toISOString().split('T')[0];
          }
        } catch (e) {
          console.error('Error formatting date:', e);
        }
      }

      const profileData = {
        firstName: user.accountInfo?.firstName || user.firstName || '',
        lastName: user.accountInfo?.lastName || user.lastName || '',
        displayName: user.accountInfo?.displayName || user.displayName || '',
        phone: user.accountInfo?.phone || user.phone || '',
        dateOfBirth: formattedDateOfBirth,
        gender: user.accountInfo?.gender || user.gender || '',
        country: user.accountInfo?.country || user.country || '',
        city: user.accountInfo?.city || user.city || '',
        address: user.accountInfo?.address || user.address || '',
        bio: user.accountInfo?.bio || user.bio || '',
        websiteUrl: user.accountInfo?.websiteUrl || user.website || '',
      };
      
      setFormData(profileData);
      resetProfile(profileData);
    }
  }, [user, resetProfile]);

  const handleUpdate = async (data: ProfileData) => {
    try {
      setSaving(true);
      const result = await dispatch(updateProfileAsync(data));
      if (updateProfileAsync.fulfilled.match(result)) {
        setEditing(false);
        toast.success('Profile updated successfully!');
        dispatch(getProfileAsync());
        fetchProfileStrength();
      } else {
        const errorMessage = result.payload as string || 'Update failed';
        toast.error(errorMessage);
      }
    } catch (error: any) {
      toast.error(error?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleSeekerProfileUpdate = async (data: SeekerProfileData) => {
    try {
      setSaving(true);
      const response = await seekerService.updateProfile(data);
      if (response.success) {
        setEditingSeekerProfile(false);
        toast.success('Job seeker profile updated successfully!');
        fetchSeekerProfile();
        fetchProfileStrength();
      } else {
        toast.error(response.message || 'Update failed');
      }
    } catch (error: any) {
      toast.error(error?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpdate = async () => {
    if (!selectedFile) {
      toast.error('Please select an image file');
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(selectedFile.type)) {
      toast.error('Invalid file type. Only JPEG, PNG, GIF, and WEBP are allowed.');
      return;
    }

    const maxSize = 10 * 1024 * 1024;
    if (selectedFile.size > maxSize) {
      toast.error('File size too large. Maximum size is 10MB');
      return;
    }
    
    try {
      setUpdatingImage(true);
      const result = await dispatch(uploadProfileImageAsync(selectedFile));
      if (uploadProfileImageAsync.fulfilled.match(result)) {
        toast.success('Profile image updated successfully!');
        setSelectedFile(null);
        const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        dispatch(getProfileAsync());
      } else {
        const errorMessage = result.payload as string || 'Failed to upload image';
        toast.error(errorMessage);
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to upload image');
    } finally {
      setUpdatingImage(false);
    }
  };

  const handleSkillSubmit = async (data: SkillFormData) => {
    try {
      setSavingSkill(true);
      if (editingSkill) {
        // Update existing skill
        const response = await seekerService.updateSkill(editingSkill.id, data);
        if (response.success) {
          toast.success('Skill updated successfully!');
          setShowSkillForm(false);
          setEditingSkill(null);
          resetSkill();
          fetchSkills();
          fetchProfileStrength();
        } else {
          toast.error(response.message || 'Failed to update skill');
        }
      } else {
        // Add new skill
        const response = await seekerService.addSkill(data);
        if (response.success) {
          toast.success('Skill added successfully!');
          setShowSkillForm(false);
          resetSkill();
          fetchSkills();
          fetchProfileStrength();
        } else {
          toast.error(response.message || 'Failed to add skill');
        }
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to save skill');
    } finally {
      setSavingSkill(false);
    }
  };

  const handleEditSkill = (skill: SeekerSkill) => {
    setEditingSkill(skill);
    setShowSkillForm(true);
    resetSkill({
      skillName: skill.skillName,
      skillLevel: skill.skillLevel,
      yearsOfExperience: skill.yearsOfExperience,
      isPrimary: skill.isPrimary,
    });
  };

  const handleDeleteSkill = async (skillId: string) => {
    if (!window.confirm('Are you sure you want to delete this skill?')) {
      return;
    }

    try {
      setDeletingSkill(skillId);
      const response = await seekerService.deleteSkill(skillId);
      if (response.success) {
        toast.success('Skill deleted successfully!');
        fetchSkills();
        fetchProfileStrength();
      } else {
        toast.error(response.message || 'Failed to delete skill');
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to delete skill');
    } finally {
      setDeletingSkill(null);
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="profile-loading">
          <div className="profile-loading-spinner"></div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Job Seeker Profile - Naukari</title>
        <meta name="description" content="Your job seeker profile" />
      </Helmet>
      
      <Header />
      <div className="profile-container">
        <div className="profile-header" style={{ background: 'linear-gradient(to right, #2563eb, #3b82f6)' }}>
          <h1 className="profile-header-title">Job Seeker Profile</h1>
          <p className="profile-header-subtitle">
            Manage your profile and job search preferences
          </p>
          {/* Profile Completion Percentage */}
          <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
            <div style={{ 
              background: 'rgba(255, 255, 255, 0.2)', 
              borderRadius: '1rem', 
              padding: '1rem 1.5rem',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.3)'
            }}>
              <div style={{ fontSize: '0.875rem', opacity: 0.9, marginBottom: '0.5rem' }}>Profile Completion</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ 
                  width: '200px', 
                  height: '8px', 
                  background: 'rgba(255, 255, 255, 0.3)', 
                  borderRadius: '4px',
                  overflow: 'hidden'
                }}>
                  <div style={{ 
                    width: `${profileStrength}%`, 
                    height: '100%', 
                    background: '#fff',
                    transition: 'width 0.3s ease',
                    borderRadius: '4px'
                  }}></div>
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', minWidth: '3rem' }}>
                  {loadingStrength ? '...' : `${profileStrength}%`}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-content">
          <div className="profile-image-section">
            <div className="profile-image-wrapper">
              <div className="profile-image-container">
                {(() => {
                  const rawImagePath = user?.avatar || user?.accountInfo?.profileImageUrl;
                  const imageUrl = getImageUrl(rawImagePath);
                  
                  if (imageUrl) {
                    return (
                      <img
                        key={imageUrl}
                        className="profile-image"
                        src={imageUrl}
                        alt="Profile"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    );
                  } else {
                    return (
                      <div className="profile-image-placeholder">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                    );
                  }
                })()}
              </div>
              <div className="profile-image-upload-wrapper">
                <input
                  type="file"
                  id="profile-image-input"
                  accept="image/*"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="profile-image-upload-input"
                />
                <label htmlFor="profile-image-input" className="profile-image-upload-button">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {selectedFile ? 'Change Image' : 'Upload Image'}
                </label>
                {selectedFile && (
                  <div style={{ marginTop: '0.5rem', textAlign: 'center' }}>
                    <p className="profile-image-info">
                      {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                    </p>
                    <button
                      type="button"
                      className="profile-image-upload-button"
                      onClick={handleImageUpdate}
                      disabled={updatingImage}
                      style={{ marginTop: '0.5rem', width: '100%' }}
                    >
                      {updatingImage ? 'Uploading...' : 'Save Image'}
                    </button>
                  </div>
                )}
                <p className="profile-image-info">
                  Supported: JPEG, PNG, GIF, WEBP (Max 10MB)
                </p>
              </div>
            </div>
          </div>

          <div className="profile-form-section">
            {/* Basic Profile Information */}
            <div style={{ marginBottom: '2rem' }}>
              <div className="profile-section-header">
                <h2 className="profile-section-title">Profile Information</h2>
                {!editing && (
                  <button
                    type="button"
                    className="profile-edit-button"
                    onClick={() => setEditing(true)}
                  >
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit Profile
                  </button>
                )}
              </div>
              
              {editing ? (
                <form className="profile-form" onSubmit={handleSubmitProfile(handleUpdate)}>
                  <div className="profile-form-row">
                    <div className="profile-form-group">
                      <label className="profile-label">
                        First Name <span style={{ color: '#dc2626' }}>*</span>
                      </label>
                      <input
                        {...registerProfile('firstName', { required: 'First name is required' })}
                        type="text"
                        className={`profile-input ${profileErrors.firstName ? 'profile-input-error' : ''}`}
                        placeholder="First Name"
                      />
                      {profileErrors.firstName && (
                        <p style={{ color: '#dc2626', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                          {profileErrors.firstName.message}
                        </p>
                      )}
                    </div>
                    <div className="profile-form-group">
                      <label className="profile-label">
                        Last Name <span style={{ color: '#dc2626' }}>*</span>
                      </label>
                      <input
                        {...registerProfile('lastName', { required: 'Last name is required' })}
                        type="text"
                        className={`profile-input ${profileErrors.lastName ? 'profile-input-error' : ''}`}
                        placeholder="Last Name"
                      />
                      {profileErrors.lastName && (
                        <p style={{ color: '#dc2626', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                          {profileErrors.lastName.message}
                        </p>
                      )}
                    </div>
                    <div className="profile-form-group">
                      <label className="profile-label">Display Name</label>
                      <input
                        {...registerProfile('displayName')}
                        type="text"
                        className="profile-input"
                        placeholder="Display Name"
                      />
                    </div>
                    <div className="profile-form-group">
                      <label className="profile-label">Phone</label>
                      <input
                        {...registerProfile('phone')}
                        type="tel"
                        className="profile-input"
                        placeholder="Phone"
                      />
                    </div>
                    <div className="profile-form-group">
                      <label className="profile-label">Date of Birth</label>
                      <input
                        {...registerProfile('dateOfBirth')}
                        type="date"
                        max={new Date().toISOString().split('T')[0]}
                        className="profile-input"
                      />
                    </div>
                    <div className="profile-form-group">
                      <label className="profile-label">Gender</label>
                      <select
                        {...registerProfile('gender')}
                        className="profile-select"
                      >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                        <option value="prefer-not-to-say">Prefer not to say</option>
                      </select>
                    </div>
                    <div className="profile-form-group">
                      <label className="profile-label">Country</label>
                      <input
                        {...registerProfile('country')}
                        type="text"
                        className="profile-input"
                        placeholder="Country"
                      />
                    </div>
                    <div className="profile-form-group">
                      <label className="profile-label">City</label>
                      <input
                        {...registerProfile('city')}
                        type="text"
                        className="profile-input"
                        placeholder="City"
                      />
                    </div>
                  </div>
                  
                  <div className="profile-form-group">
                    <label className="profile-label">Address</label>
                    <textarea
                      {...registerProfile('address')}
                      className="profile-textarea"
                      placeholder="Address"
                      maxLength={500}
                    />
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Bio</label>
                    <textarea
                      {...registerProfile('bio')}
                      className="profile-textarea"
                      placeholder="Tell us about yourself..."
                      maxLength={1000}
                    />
                    <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#6b7280' }}>
                      {formData.bio?.length || 0}/1000 characters
                    </p>
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Website URL</label>
                    <input
                      {...registerProfile('websiteUrl')}
                      type="url"
                      className="profile-input"
                      placeholder="https://example.com"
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
                          Save Changes
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      className="profile-cancel-button"
                      onClick={() => {
                        setEditing(false);
                        if (user) {
                          let formattedDateOfBirth = '';
                          const dateOfBirth = user.accountInfo?.dateOfBirth || user.dateOfBirth;
                          if (dateOfBirth) {
                            try {
                              const date = new Date(dateOfBirth);
                              if (!isNaN(date.getTime())) {
                                formattedDateOfBirth = date.toISOString().split('T')[0];
                              }
                            } catch (e) {
                              console.error('Error formatting date:', e);
                            }
                          }
                          const profileData = {
                            firstName: user.accountInfo?.firstName || user.firstName || '',
                            lastName: user.accountInfo?.lastName || user.lastName || '',
                            displayName: user.accountInfo?.displayName || user.displayName || '',
                            phone: user.accountInfo?.phone || user.phone || '',
                            dateOfBirth: formattedDateOfBirth,
                            gender: user.accountInfo?.gender || user.gender || '',
                            country: user.accountInfo?.country || user.country || '',
                            city: user.accountInfo?.city || user.city || '',
                            address: user.accountInfo?.address || user.address || '',
                            bio: user.accountInfo?.bio || user.bio || '',
                            websiteUrl: user.accountInfo?.websiteUrl || user.website || '',
                          };
                          setFormData(profileData);
                          resetProfile(profileData);
                        }
                      }}
                      disabled={saving}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="profile-form">
                  <div className="profile-form-group">
                    <label className="profile-label">Name</label>
                    <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                      {(user?.accountInfo?.firstName || user?.firstName || '')} {(user?.accountInfo?.lastName || user?.lastName || '')}
                    </p>
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Email</label>
                    <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                      {user?.credentials?.email || user?.email || 'Not provided'}
                    </p>
                  </div>
                  {(user?.accountInfo?.displayName || user?.displayName || formData.displayName) && (
                    <div className="profile-form-group">
                      <label className="profile-label">Display Name</label>
                      <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                        {user?.accountInfo?.displayName || user?.displayName || formData.displayName}
                      </p>
                    </div>
                  )}
                  {(user?.accountInfo?.phone || user?.phone || formData.phone) && (
                    <div className="profile-form-group">
                      <label className="profile-label">Phone</label>
                      <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                        {user?.accountInfo?.phone || user?.phone || formData.phone}
                      </p>
                    </div>
                  )}
                  {(user?.accountInfo?.dateOfBirth || user?.dateOfBirth || formData.dateOfBirth) && (
                    <div className="profile-form-group">
                      <label className="profile-label">Date of Birth</label>
                      <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                        {(() => {
                          const dob = user?.accountInfo?.dateOfBirth || user?.dateOfBirth || formData.dateOfBirth;
                          if (dob) {
                            try {
                              const date = new Date(dob);
                              if (!isNaN(date.getTime())) {
                                return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
                              }
                            } catch (e) {
                              return dob;
                            }
                          }
                          return 'Not specified';
                        })()}
                      </p>
                    </div>
                  )}
                  {(user?.accountInfo?.gender || user?.gender || formData.gender) && (
                    <div className="profile-form-group">
                      <label className="profile-label">Gender</label>
                      <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500', textTransform: 'capitalize' }}>
                        {user?.accountInfo?.gender || user?.gender || formData.gender}
                      </p>
                    </div>
                  )}
                  {((user?.accountInfo?.country || user?.country || formData.country) || (user?.accountInfo?.city || user?.city || formData.city)) && (
                    <div className="profile-form-group">
                      <label className="profile-label">Location</label>
                      <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                        {(() => {
                          const city = user?.accountInfo?.city || user?.city || formData.city;
                          const country = user?.accountInfo?.country || user?.country || formData.country;
                          const location = [city, country].filter(Boolean).join(', ');
                          return location || 'Not specified';
                        })()}
                      </p>
                    </div>
                  )}
                  {(user?.accountInfo?.address || user?.address || formData.address) && (
                    <div className="profile-form-group">
                      <label className="profile-label">Address</label>
                      <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                        {user?.accountInfo?.address || user?.address || formData.address}
                      </p>
                    </div>
                  )}
                  {(user?.accountInfo?.bio || user?.bio || formData.bio) && (
                    <div className="profile-form-group">
                      <label className="profile-label">Bio</label>
                      <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500', lineHeight: '1.6' }}>
                        {user?.accountInfo?.bio || user?.bio || formData.bio}
                      </p>
                    </div>
                  )}
                  {(user?.accountInfo?.websiteUrl || user?.website || formData.websiteUrl) && (
                    <div className="profile-form-group">
                      <label className="profile-label">Website</label>
                      <a 
                        href={user?.accountInfo?.websiteUrl || user?.website || formData.websiteUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={{ 
                          marginTop: '0.25rem', 
                          fontSize: '1rem', 
                          color: '#2563eb', 
                          textDecoration: 'none',
                          display: 'inline-block'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                        onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
                      >
                        {user?.accountInfo?.websiteUrl || user?.website || formData.websiteUrl}
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>

          {/* Job Seeker Specific Profile */}
          <div style={{ marginBottom: '2rem' }}>
            <div className="profile-section-header">
              <h2 className="profile-section-title">Job Preferences</h2>
              {!editingSeekerProfile && (
                <button
                  type="button"
                  className="profile-edit-button"
                  onClick={() => setEditingSeekerProfile(true)}
                >
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  {seekerProfile ? 'Edit Preferences' : 'Add Preferences'}
                </button>
              )}
            </div>

            {editingSeekerProfile ? (
              <form className="profile-form" onSubmit={handleSubmitSeeker(handleSeekerProfileUpdate)}>
                <div className="profile-form-row">
                  <div className="profile-form-group">
                    <label className="profile-label">Expected Salary (Min)</label>
                    <input
                      {...registerSeeker('expectedSalaryMin', { valueAsNumber: true })}
                      type="number"
                      className="profile-input"
                      placeholder="Min Salary"
                      min="0"
                    />
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Expected Salary (Max)</label>
                    <input
                      {...registerSeeker('expectedSalaryMax', { valueAsNumber: true })}
                      type="number"
                      className="profile-input"
                      placeholder="Max Salary"
                      min="0"
                    />
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Currency</label>
                    <select
                      {...registerSeeker('currency')}
                      className="profile-select"
                    >
                      <option value="USD">USD</option>
                      <option value="INR">INR</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                    </select>
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Current Location</label>
                    <input
                      {...registerSeeker('currentLocation')}
                      type="text"
                      className="profile-input"
                      placeholder="Current Location"
                    />
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Remote Preference</label>
                    <select
                      {...registerSeeker('remotePreference')}
                      className="profile-select"
                    >
                      <option value="no">No Remote</option>
                      <option value="yes">Fully Remote</option>
                      <option value="hybrid">Hybrid</option>
                    </select>
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Notice Period (Days)</label>
                    <input
                      {...registerSeeker('noticePeriodDays', { valueAsNumber: true })}
                      type="number"
                      className="profile-input"
                      placeholder="Notice Period"
                      min="0"
                    />
                  </div>
                </div>

                <div className="profile-form-group">
                  <label className="profile-label">
                    <input
                      {...registerSeeker('willingToRelocate')}
                      type="checkbox"
                      style={{ marginRight: '0.5rem' }}
                    />
                    Willing to Relocate
                  </label>
                </div>

                <div className="profile-form-group">
                  <label className="profile-label">Availability Status</label>
                  <select
                    {...registerSeeker('availabilityStatus')}
                    className="profile-select"
                  >
                    <option value="available">Available</option>
                    <option value="not_available">Not Available</option>
                    <option value="actively_looking">Actively Looking</option>
                    <option value="open_to_opportunities">Open to Opportunities</option>
                  </select>
                </div>

                <div className="profile-form-row">
                  <div className="profile-form-group">
                    <label className="profile-label">LinkedIn URL</label>
                    <input
                      {...registerSeeker('linkedinUrl')}
                      type="url"
                      className="profile-input"
                      placeholder="https://linkedin.com/in/yourprofile"
                    />
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Portfolio URL</label>
                    <input
                      {...registerSeeker('portfolioUrl')}
                      type="url"
                      className="profile-input"
                      placeholder="https://yourportfolio.com"
                    />
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">GitHub URL</label>
                    <input
                      {...registerSeeker('githubUrl')}
                      type="url"
                      className="profile-input"
                      placeholder="https://github.com/yourusername"
                    />
                  </div>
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
                        Save Changes
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="profile-cancel-button"
                    onClick={() => {
                      setEditingSeekerProfile(false);
                      if (seekerProfile) {
                        setSeekerFormData({
                          expectedSalaryMin: seekerProfile.expectedSalaryMin,
                          expectedSalaryMax: seekerProfile.expectedSalaryMax,
                          currency: seekerProfile.currency || 'USD',
                          currentLocation: seekerProfile.currentLocation || '',
                          preferredLocations: seekerProfile.preferredLocations || [],
                          willingToRelocate: seekerProfile.willingToRelocate || false,
                          remotePreference: seekerProfile.remotePreference || 'no',
                          noticePeriodDays: seekerProfile.noticePeriodDays || 0,
                          linkedinUrl: seekerProfile.linkedinUrl || '',
                          portfolioUrl: seekerProfile.portfolioUrl || '',
                          githubUrl: seekerProfile.githubUrl || '',
                          availabilityStatus: seekerProfile.availabilityStatus || 'available',
                        });
                        resetSeeker({
                          expectedSalaryMin: seekerProfile.expectedSalaryMin,
                          expectedSalaryMax: seekerProfile.expectedSalaryMax,
                          currency: seekerProfile.currency || 'USD',
                          currentLocation: seekerProfile.currentLocation || '',
                          preferredLocations: seekerProfile.preferredLocations || [],
                          willingToRelocate: seekerProfile.willingToRelocate || false,
                          remotePreference: seekerProfile.remotePreference || 'no',
                          noticePeriodDays: seekerProfile.noticePeriodDays || 0,
                          linkedinUrl: seekerProfile.linkedinUrl || '',
                          portfolioUrl: seekerProfile.portfolioUrl || '',
                          githubUrl: seekerProfile.githubUrl || '',
                          availabilityStatus: seekerProfile.availabilityStatus || 'available',
                        });
                      }
                    }}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="profile-form">
                {seekerProfile ? (
                  <>
                    {seekerProfile.expectedSalaryMin || seekerProfile.expectedSalaryMax ? (
                      <div className="profile-form-group">
                        <label className="profile-label">Expected Salary</label>
                        <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                          {seekerProfile.expectedSalaryMin && seekerProfile.expectedSalaryMax
                            ? `${seekerProfile.currency || 'USD'} ${seekerProfile.expectedSalaryMin.toLocaleString()} - ${seekerProfile.expectedSalaryMax.toLocaleString()}`
                            : seekerProfile.expectedSalaryMin
                            ? `${seekerProfile.currency || 'USD'} ${seekerProfile.expectedSalaryMin.toLocaleString()}+`
                            : `Up to ${seekerProfile.currency || 'USD'} ${seekerProfile.expectedSalaryMax?.toLocaleString()}`}
                        </p>
                      </div>
                    ) : null}
                    {seekerProfile.currentLocation && (
                      <div className="profile-form-group">
                        <label className="profile-label">Current Location</label>
                        <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                          {seekerProfile.currentLocation}
                        </p>
                      </div>
                    )}
                    <div className="profile-form-group">
                      <label className="profile-label">Remote Preference</label>
                      <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500', textTransform: 'capitalize' }}>
                        {seekerProfile.remotePreference === 'yes' ? 'Fully Remote' : seekerProfile.remotePreference === 'hybrid' ? 'Hybrid' : 'No Remote'}
                      </p>
                    </div>
                    {seekerProfile.noticePeriodDays !== undefined && seekerProfile.noticePeriodDays > 0 && (
                      <div className="profile-form-group">
                        <label className="profile-label">Notice Period</label>
                        <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                          {seekerProfile.noticePeriodDays} days
                        </p>
                      </div>
                    )}
                    <div className="profile-form-group">
                      <label className="profile-label">Willing to Relocate</label>
                      <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                        {seekerProfile.willingToRelocate ? 'Yes' : 'No'}
                      </p>
                    </div>
                    <div className="profile-form-group">
                      <label className="profile-label">Availability Status</label>
                      <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500', textTransform: 'capitalize' }}>
                        {seekerProfile.availabilityStatus?.replace('_', ' ')}
                      </p>
                    </div>
                    {seekerProfile.linkedinUrl && (
                      <div className="profile-form-group">
                        <label className="profile-label">LinkedIn</label>
                        <a 
                          href={seekerProfile.linkedinUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          style={{ 
                            marginTop: '0.25rem', 
                            fontSize: '1rem', 
                            color: '#2563eb', 
                            textDecoration: 'none',
                            display: 'inline-block'
                          }}
                        >
                          {seekerProfile.linkedinUrl}
                        </a>
                      </div>
                    )}
                    {seekerProfile.portfolioUrl && (
                      <div className="profile-form-group">
                        <label className="profile-label">Portfolio</label>
                        <a 
                          href={seekerProfile.portfolioUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          style={{ 
                            marginTop: '0.25rem', 
                            fontSize: '1rem', 
                            color: '#2563eb', 
                            textDecoration: 'none',
                            display: 'inline-block'
                          }}
                        >
                          {seekerProfile.portfolioUrl}
                        </a>
                      </div>
                    )}
                    {seekerProfile.githubUrl && (
                      <div className="profile-form-group">
                        <label className="profile-label">GitHub</label>
                        <a 
                          href={seekerProfile.githubUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          style={{ 
                            marginTop: '0.25rem', 
                            fontSize: '1rem', 
                            color: '#2563eb', 
                            textDecoration: 'none',
                            display: 'inline-block'
                          }}
                        >
                          {seekerProfile.githubUrl}
                        </a>
                      </div>
                    )}
                  </>
                ) : (
                  <p style={{ color: '#6b7280', fontStyle: 'italic' }}>No job preferences set yet. Click "Add Preferences" to get started.</p>
                )}
              </div>
            )}
          </div>

          {/* Skills Section */}
          <div style={{ marginBottom: '2rem' }}>
            <div className="profile-section-header">
              <h2 className="profile-section-title">Skills</h2>
              {!showSkillForm && (
                <button
                  type="button"
                  className="profile-edit-button"
                  onClick={() => {
                    setShowSkillForm(true);
                    setEditingSkill(null);
                    resetSkill({
                      skillName: '',
                      skillLevel: 'intermediate',
                      yearsOfExperience: 0,
                      isPrimary: false,
                    });
                  }}
                >
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add Skill
                </button>
              )}
            </div>

            {showSkillForm ? (
              <form className="profile-form" onSubmit={handleSubmitSkill(handleSkillSubmit)}>
                <div className="profile-form-row">
                  <div className="profile-form-group">
                    <label className="profile-label">
                      Skill Name <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <input
                      {...registerSkill('skillName', { required: 'Skill name is required' })}
                      type="text"
                      className={`profile-input ${skillErrors.skillName ? 'profile-input-error' : ''}`}
                      placeholder="e.g., JavaScript, Python, React"
                    />
                    {skillErrors.skillName && (
                      <p style={{ color: '#dc2626', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                        {skillErrors.skillName.message}
                      </p>
                    )}
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Skill Level</label>
                    <select
                      {...registerSkill('skillLevel')}
                      className="profile-select"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                      <option value="expert">Expert</option>
                    </select>
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Years of Experience</label>
                    <input
                      {...registerSkill('yearsOfExperience', { valueAsNumber: true, min: 0 })}
                      type="number"
                      className="profile-input"
                      placeholder="0"
                      min="0"
                      step="0.1"
                    />
                  </div>
                </div>

                <div className="profile-form-group">
                  <label className="profile-label">
                    <input
                      {...registerSkill('isPrimary')}
                      type="checkbox"
                      style={{ marginRight: '0.5rem' }}
                    />
                    Primary Skill
                  </label>
                </div>

                <div className="profile-form-actions">
                  <button
                    type="submit"
                    className="profile-save-button"
                    disabled={savingSkill}
                  >
                    {savingSkill ? (
                      <>
                        <div className="profile-loading-spinner" style={{ width: '1rem', height: '1rem', borderWidth: '2px' }}></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: '1rem', height: '1rem' }}>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {editingSkill ? 'Update Skill' : 'Add Skill'}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="profile-cancel-button"
                    onClick={() => {
                      setShowSkillForm(false);
                      setEditingSkill(null);
                      resetSkill();
                    }}
                    disabled={savingSkill}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="profile-form">
                {loadingSkills ? (
                  <div style={{ textAlign: 'center', padding: '2rem' }}>
                    <div className="profile-loading-spinner"></div>
                  </div>
                ) : skills.length > 0 ? (
                  <div style={{ display: 'grid', gap: '1rem' }}>
                    {skills.map((skill) => (
                      <div
                        key={skill.id}
                        style={{
                          padding: '1rem',
                          border: '1px solid #e5e7eb',
                          borderRadius: '0.5rem',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          background: skill.isPrimary ? '#eff6ff' : '#fff',
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                            <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#111827' }}>
                              {skill.skillName}
                              {skill.isPrimary && (
                                <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', color: '#2563eb', fontWeight: '500' }}>
                                  (Primary)
                                </span>
                              )}
                            </h3>
                          </div>
                          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem', color: '#6b7280' }}>
                            <span style={{ textTransform: 'capitalize' }}>{skill.skillLevel}</span>
                            {skill.yearsOfExperience > 0 && (
                              <span>{skill.yearsOfExperience} {skill.yearsOfExperience === 1 ? 'year' : 'years'} experience</span>
                            )}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            type="button"
                            onClick={() => handleEditSkill(skill)}
                            style={{
                              padding: '0.5rem',
                              border: '1px solid #d1d5db',
                              borderRadius: '0.375rem',
                              background: '#fff',
                              cursor: 'pointer',
                              color: '#374151',
                            }}
                            title="Edit skill"
                          >
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: '1rem', height: '1rem' }}>
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSkill(skill.id)}
                            disabled={deletingSkill === skill.id}
                            style={{
                              padding: '0.5rem',
                              border: '1px solid #fca5a5',
                              borderRadius: '0.375rem',
                              background: '#fff',
                              cursor: deletingSkill === skill.id ? 'not-allowed' : 'pointer',
                              color: '#dc2626',
                              opacity: deletingSkill === skill.id ? 0.5 : 1,
                            }}
                            title="Delete skill"
                          >
                            {deletingSkill === skill.id ? (
                              <div className="profile-loading-spinner" style={{ width: '1rem', height: '1rem', borderWidth: '2px', borderColor: '#dc2626' }}></div>
                            ) : (
                              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: '1rem', height: '1rem' }}>
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: '#6b7280', fontStyle: 'italic' }}>No skills added yet. Click "Add Skill" to get started.</p>
                )}
              </div>
            )}
          </div>

          {/* Education Section */}
          <EducationSection onUpdate={fetchProfileStrength} />

          {/* Experience Section */}
          <ExperienceSection onUpdate={fetchProfileStrength} />
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default SeekerProfile;
