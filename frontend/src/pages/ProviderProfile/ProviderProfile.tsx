// Provider Profile page component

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
import { companyService } from '@/services/companyService';
import { Company, UpdateCompanyData } from '@/types/providers';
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

interface CompanyFormData {
  companyName: string;
  description?: string;
  shortDescription?: string;
  industry?: string;
  companySize?: 'startup' | 'small' | 'medium' | 'large' | 'enterprise';
  teamSizeMin?: number;
  teamSizeMax?: number;
  websiteUrl?: string;
  foundedYear?: number;
  headquartersLocation?: string;
  officeLocations?: string;
}

const ProviderProfile: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { profile: user, isLoading: loading } = useSelector((state: RootState) => state.user);
  const { user: authUser } = useSelector((state: RootState) => state.auth);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatingImage, setUpdatingImage] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedCoverFile, setSelectedCoverFile] = useState<File | null>(null);
  const [updatingCoverImage, setUpdatingCoverImage] = useState(false);
  const [profileStrength, setProfileStrength] = useState<number>(0);
  const [loadingStrength, setLoadingStrength] = useState(false);
  const [company, setCompany] = useState<Company | null>(null);
  const [companyLoading, setCompanyLoading] = useState(true);
  const [companyEditing, setCompanyEditing] = useState(false);
  const [companySaving, setCompanySaving] = useState(false);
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

  const {
    register: registerCompany,
    handleSubmit: handleCompanySubmit,
    formState: { errors: companyErrors },
    reset: resetCompany,
    watch: watchCompany,
  } = useForm<CompanyFormData>();

  // Check if user is a provider
  useEffect(() => {
    const accountType = authUser?.accountType || (authUser as any)?.accountInfo?.accountType;
    if (accountType && accountType !== 'provider') {
      toast.error('This page is only for job providers');
      // Redirect will be handled by RoleProtectedRoute
    }
  }, [authUser]);

  const fetchProfileStrength = async () => {
    try {
      setLoadingStrength(true);
      const response = await profileService.getProviderProfileStrength();
      if (response.success && response.data) {
        setProfileStrength(response.data.percentage || response.data.strength || 0);
      }
    } catch (error: any) {
      console.error('Failed to fetch profile strength:', error);
    } finally {
      setLoadingStrength(false);
    }
  };

  useEffect(() => {
    dispatch(getProfileAsync());
    fetchProfileStrength();
    fetchCompany();
  }, [dispatch]);

  const fetchCompany = async () => {
    try {
      setCompanyLoading(true);
      const response = await companyService.getMyCompany();
      if (response.success && response.data) {
        setCompany(response.data);
        resetCompany({
          companyName: response.data.companyName || '',
          description: response.data.description || '',
          shortDescription: response.data.shortDescription || '',
          industry: response.data.industry || '',
          companySize: response.data.companySize,
          teamSizeMin: response.data.teamSizeMin,
          teamSizeMax: response.data.teamSizeMax,
          websiteUrl: response.data.websiteUrl || '',
          foundedYear: response.data.foundedYear,
          headquartersLocation: response.data.headquartersLocation || '',
          officeLocations: response.data.officeLocations?.join(', ') || '',
        });
      }
    } catch (error: any) {
      console.error('Error fetching company:', error);
    } finally {
      setCompanyLoading(false);
    }
  };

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

      setFormData({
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
      });
    }
  }, [user]);

  const handleUpdate = async () => {
    try {
      setSaving(true);
      const result = await dispatch(updateProfileAsync(formData));
      if (updateProfileAsync.fulfilled.match(result)) {
        setEditing(false);
        toast.success('Profile updated successfully!');
        dispatch(getProfileAsync());
        fetchProfileStrength(); // Refresh profile strength after update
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
        toast.success('Profile image updated successfully! This will also update your company logo.');
        setSelectedFile(null);
        const fileInput = document.querySelector('#profile-image-input') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        dispatch(getProfileAsync());
        // Update company logo URL to match profile image
        if (company) {
          const profileImageUrl = (result.payload as any)?.user?.profileImageUrl || user?.accountInfo?.profileImageUrl;
          if (profileImageUrl) {
            await companyService.updateCompany(company.id, { logoUrl: profileImageUrl });
            fetchCompany();
          }
        }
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

  const handleCoverImageUpdate = async () => {
    if (!selectedCoverFile || !company) {
      toast.error('Please select a cover image file');
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(selectedCoverFile.type)) {
      toast.error('Invalid file type. Only JPEG, PNG, GIF, and WEBP are allowed.');
      return;
    }

    const maxSize = 10 * 1024 * 1024;
    if (selectedCoverFile.size > maxSize) {
      toast.error('File size too large. Maximum size is 10MB');
      return;
    }
    
    try {
      setUpdatingCoverImage(true);
      // Upload cover image using FormData
      const formData = new FormData();
      formData.append('coverImage', selectedCoverFile);
      
      const token = localStorage.getItem('accessToken');
      const API_URL = API_CONFIG.BASE_URL;
      const response = await fetch(`${API_URL}/api/companies/${company.id}/cover-image`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();
      
      if (result.success) {
        toast.success('Cover image updated successfully!');
        setSelectedCoverFile(null);
        const fileInput = document.querySelector('#cover-image-input') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        fetchCompany();
      } else {
        toast.error(result.message || 'Failed to upload cover image');
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to upload cover image');
    } finally {
      setUpdatingCoverImage(false);
    }
  };

  const onCompanySubmit = async (data: CompanyFormData) => {
    if (!company) return;

    try {
      setCompanySaving(true);
      const updateData: UpdateCompanyData = {
        companyName: data.companyName,
        description: data.description,
        shortDescription: data.shortDescription,
        industry: data.industry,
        companySize: data.companySize,
        teamSizeMin: data.teamSizeMin,
        teamSizeMax: data.teamSizeMax,
        websiteUrl: data.websiteUrl,
        foundedYear: data.foundedYear,
        headquartersLocation: data.headquartersLocation,
        officeLocations: data.officeLocations ? data.officeLocations.split(',').map(loc => loc.trim()).filter(Boolean) : undefined,
      };

      const response = await companyService.updateCompany(company.id, updateData);
      if (response.success) {
        toast.success('Company profile updated successfully!');
        setCompanyEditing(false);
        fetchCompany();
        fetchProfileStrength();
      } else {
        toast.error(response.message || 'Failed to update company profile');
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to update company profile');
    } finally {
      setCompanySaving(false);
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
        <title>Job Provider Profile - Naukari</title>
        <meta name="description" content="Your job provider profile" />
      </Helmet>
      
      <Header />
      <div className="profile-container">
        <div className="profile-header" style={{ background: 'linear-gradient(to right, #7c3aed, #8b5cf6)' }}>
          <h1 className="profile-header-title">Job Provider Profile</h1>
          <p className="profile-header-subtitle">
            Manage your company profile and hiring preferences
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
              <form className="profile-form" onSubmit={(e) => { e.preventDefault(); handleUpdate(); }}>
                <div className="profile-form-row">
                  <div className="profile-form-group">
                    <label className="profile-label">
                      First Name <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      className="profile-input"
                      placeholder="First Name"
                      required
                    />
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">
                      Last Name <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      className="profile-input"
                      placeholder="Last Name"
                      required
                    />
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Display Name</label>
                    <input
                      type="text"
                      value={formData.displayName || ''}
                      onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                      className="profile-input"
                      placeholder="Display Name"
                    />
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Phone</label>
                    <input
                      type="tel"
                      value={formData.phone || ''}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="profile-input"
                      placeholder="Phone"
                    />
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Date of Birth</label>
                    <input
                      type="date"
                      value={formData.dateOfBirth || ''}
                      onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                      max={new Date().toISOString().split('T')[0]}
                      className="profile-input"
                    />
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Gender</label>
                    <select
                      value={formData.gender || ''}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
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
                      type="text"
                      value={formData.country || ''}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      className="profile-input"
                      placeholder="Country"
                    />
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">City</label>
                    <input
                      type="text"
                      value={formData.city || ''}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="profile-input"
                      placeholder="City"
                    />
                  </div>
                </div>
                
                <div className="profile-form-group">
                  <label className="profile-label">Address</label>
                  <textarea
                    value={formData.address || ''}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="profile-textarea"
                    placeholder="Address"
                    maxLength={500}
                  />
                </div>
                <div className="profile-form-group">
                  <label className="profile-label">Bio</label>
                  <textarea
                    value={formData.bio || ''}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    className="profile-textarea"
                    placeholder="Tell us about yourself..."
                    maxLength={1000}
                  />
                  <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#6b7280' }}>
                    {(formData.bio || '').length}/1000 characters
                  </p>
                </div>
                <div className="profile-form-group">
                  <label className="profile-label">Website URL</label>
                  <input
                    type="url"
                    value={formData.websiteUrl || ''}
                    onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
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
                        setFormData({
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

          {/* Company Profile Section */}
          {company && (
            <div className="profile-form-section" style={{ marginTop: '2rem' }}>
              <div className="profile-section-header">
                <h2 className="profile-section-title">Company Profile</h2>
                {!companyEditing && (
                  <button
                    type="button"
                    className="profile-edit-button"
                    onClick={() => setCompanyEditing(true)}
                  >
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit Company Profile
                  </button>
                )}
              </div>

              {/* Cover Image Section */}
              <div style={{ marginBottom: '2rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Cover Photo</label>
                <div style={{ 
                  position: 'relative', 
                  width: '100%', 
                  height: '200px', 
                  borderRadius: '0.5rem',
                  overflow: 'hidden',
                  backgroundColor: '#f3f4f6',
                  border: '2px dashed #d1d5db'
                }}>
                  {company.coverImageUrl ? (
                    <img 
                      src={getImageUrl(company.coverImageUrl)} 
                      alt="Cover" 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      height: '100%',
                      color: '#6b7280'
                    }}>
                      <span>No cover photo</span>
                    </div>
                  )}
                  <div style={{
                    position: 'absolute',
                    bottom: '1rem',
                    right: '1rem'
                  }}>
                    <input
                      type="file"
                      id="cover-image-input"
                      accept="image/*"
                      onChange={(e) => setSelectedCoverFile(e.target.files?.[0] || null)}
                      style={{ display: 'none' }}
                    />
                    <label
                      htmlFor="cover-image-input"
                      style={{
                        display: 'inline-block',
                        padding: '0.5rem 1rem',
                        backgroundColor: 'rgba(255, 255, 255, 0.9)',
                        borderRadius: '0.375rem',
                        cursor: 'pointer',
                        fontSize: '0.875rem',
                        fontWeight: '500',
                        border: '1px solid #d1d5db'
                      }}
                    >
                      {selectedCoverFile ? 'Change Cover' : 'Upload Cover Photo'}
                    </label>
                    {selectedCoverFile && (
                      <button
                        type="button"
                        onClick={handleCoverImageUpdate}
                        disabled={updatingCoverImage}
                        style={{
                          marginLeft: '0.5rem',
                          padding: '0.5rem 1rem',
                          backgroundColor: '#7c3aed',
                          color: 'white',
                          borderRadius: '0.375rem',
                          border: 'none',
                          cursor: updatingCoverImage ? 'not-allowed' : 'pointer',
                          fontSize: '0.875rem',
                          fontWeight: '500'
                        }}
                      >
                        {updatingCoverImage ? 'Uploading...' : 'Save'}
                      </button>
                    )}
                  </div>
                </div>
                <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#6b7280' }}>
                  Upload a cover photo for your company profile (Max 10MB)
                </p>
              </div>

              {/* Company Logo - Uses Provider Profile Image */}
              <div style={{ marginBottom: '2rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Company Logo</label>
                <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                  Your company logo is automatically set from your profile image above.
                </p>
                <div style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '0.5rem',
                  overflow: 'hidden',
                  backgroundColor: '#f3f4f6',
                  border: '2px solid #e5e7eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {(() => {
                    const logoUrl = company.logoUrl || user?.avatar || user?.accountInfo?.profileImageUrl;
                    const imageUrl = getImageUrl(logoUrl);
                    if (imageUrl) {
                      return (
                        <img 
                          src={imageUrl} 
                          alt="Company Logo" 
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      );
                    }
                    return (
                      <div style={{ color: '#9ca3af' }}>
                        <svg width="48" height="48" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {companyEditing ? (
                <form className="profile-form" onSubmit={handleCompanySubmit(onCompanySubmit)}>
                  <div className="profile-form-group">
                    <label className="profile-label">
                      Company Name <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <input
                      {...registerCompany('companyName', { required: 'Company name is required' })}
                      type="text"
                      className="profile-input"
                      placeholder="Company Name"
                    />
                    {companyErrors.companyName && (
                      <span style={{ color: '#dc2626', fontSize: '0.875rem' }}>{companyErrors.companyName.message}</span>
                    )}
                  </div>

                  <div className="profile-form-group">
                    <label className="profile-label">Short Description</label>
                    <input
                      {...registerCompany('shortDescription')}
                      type="text"
                      className="profile-input"
                      placeholder="Brief description (max 500 characters)"
                      maxLength={500}
                    />
                  </div>

                  <div className="profile-form-group">
                    <label className="profile-label">Description</label>
                    <textarea
                      {...registerCompany('description')}
                      className="profile-textarea"
                      rows={5}
                      placeholder="Detailed company description"
                    />
                  </div>

                  <div className="profile-form-row">
                    <div className="profile-form-group">
                      <label className="profile-label">Industry</label>
                      <select {...registerCompany('industry')} className="profile-select">
                        <option value="">Select industry</option>
                        <option value="Technology">Technology</option>
                        <option value="Healthcare">Healthcare</option>
                        <option value="Finance">Finance</option>
                        <option value="Education">Education</option>
                        <option value="Manufacturing">Manufacturing</option>
                        <option value="Retail">Retail</option>
                        <option value="Real Estate">Real Estate</option>
                        <option value="Hospitality">Hospitality</option>
                        <option value="Transportation">Transportation</option>
                        <option value="Energy">Energy</option>
                        <option value="Media & Entertainment">Media & Entertainment</option>
                        <option value="Telecommunications">Telecommunications</option>
                        <option value="Consulting">Consulting</option>
                        <option value="Legal">Legal</option>
                        <option value="Agriculture">Agriculture</option>
                        <option value="Construction">Construction</option>
                        <option value="Food & Beverage">Food & Beverage</option>
                        <option value="Fashion & Apparel">Fashion & Apparel</option>
                        <option value="Automotive">Automotive</option>
                        <option value="Pharmaceuticals">Pharmaceuticals</option>
                        <option value="E-commerce">E-commerce</option>
                        <option value="Non-profit">Non-profit</option>
                        <option value="Government">Government</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="profile-form-group">
                      <label className="profile-label">Company Size</label>
                      <select {...registerCompany('companySize')} className="profile-select">
                        <option value="">Select size</option>
                        <option value="startup">Startup (1-10)</option>
                        <option value="small">Small (11-50)</option>
                        <option value="medium">Medium (51-200)</option>
                        <option value="large">Large (201-1000)</option>
                        <option value="enterprise">Enterprise (1000+)</option>
                      </select>
                    </div>
                  </div>

                  <div className="profile-form-row">
                    <div className="profile-form-group">
                      <label className="profile-label">Team Size (Min)</label>
                      <input
                        {...registerCompany('teamSizeMin', {
                          valueAsNumber: true,
                          validate: (value) => {
                            const maxValue = watchCompany('teamSizeMax');
                            if (maxValue && value && value > maxValue) {
                              return 'Minimum team size cannot be greater than maximum';
                            }
                            return true;
                          }
                        })}
                        type="number"
                        min="1"
                        className="profile-input"
                        placeholder="Minimum team size"
                      />
                      {companyErrors.teamSizeMin && (
                        <span style={{ color: '#dc2626', fontSize: '0.875rem' }}>{companyErrors.teamSizeMin.message}</span>
                      )}
                    </div>

                    <div className="profile-form-group">
                      <label className="profile-label">Team Size (Max)</label>
                      <input
                        {...registerCompany('teamSizeMax', {
                          valueAsNumber: true,
                          validate: (value) => {
                            const minValue = watchCompany('teamSizeMin');
                            if (minValue && value && value < minValue) {
                              return 'Maximum team size cannot be less than minimum';
                            }
                            return true;
                          }
                        })}
                        type="number"
                        min="1"
                        className="profile-input"
                        placeholder="Maximum team size"
                      />
                      {companyErrors.teamSizeMax && (
                        <span style={{ color: '#dc2626', fontSize: '0.875rem' }}>{companyErrors.teamSizeMax.message}</span>
                      )}
                    </div>
                  </div>

                  <div className="profile-form-group">
                    <label className="profile-label">Website URL</label>
                    <input
                      {...registerCompany('websiteUrl')}
                      type="url"
                      className="profile-input"
                      placeholder="https://example.com"
                    />
                  </div>

                  <div className="profile-form-row">
                    <div className="profile-form-group">
                      <label className="profile-label">Founded Year</label>
                      <input
                        {...registerCompany('foundedYear', { valueAsNumber: true })}
                        type="number"
                        min="1800"
                        max={new Date().getFullYear()}
                        className="profile-input"
                        placeholder="Year"
                      />
                    </div>

                    <div className="profile-form-group">
                      <label className="profile-label">Headquarters Location</label>
                      <input
                        {...registerCompany('headquartersLocation')}
                        type="text"
                        className="profile-input"
                        placeholder="City, Country"
                      />
                    </div>
                  </div>

                  <div className="profile-form-group">
                    <label className="profile-label">Office Locations</label>
                    <input
                      {...registerCompany('officeLocations')}
                      type="text"
                      className="profile-input"
                      placeholder="Comma-separated locations (e.g., New York, London, Tokyo)"
                    />
                    <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#6b7280' }}>
                      Separate multiple locations with commas
                    </p>
                  </div>

                  <div className="profile-form-actions">
                    <button
                      type="submit"
                      className="profile-save-button"
                      disabled={companySaving}
                    >
                      {companySaving ? (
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
                        setCompanyEditing(false);
                        if (company) {
                          resetCompany({
                            companyName: company.companyName || '',
                            description: company.description || '',
                            shortDescription: company.shortDescription || '',
                            industry: company.industry || '',
                            companySize: company.companySize,
                            teamSizeMin: company.teamSizeMin,
                            teamSizeMax: company.teamSizeMax,
                            websiteUrl: company.websiteUrl || '',
                            foundedYear: company.foundedYear,
                            headquartersLocation: company.headquartersLocation || '',
                            officeLocations: company.officeLocations?.join(', ') || '',
                          });
                        }
                      }}
                      disabled={companySaving}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="profile-form">
                  <div className="profile-form-group">
                    <label className="profile-label">Company Name</label>
                    <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                      {company.companyName}
                    </p>
                  </div>
                  {company.shortDescription && (
                    <div className="profile-form-group">
                      <label className="profile-label">Short Description</label>
                      <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                        {company.shortDescription}
                      </p>
                    </div>
                  )}
                  {company.description && (
                    <div className="profile-form-group">
                      <label className="profile-label">Description</label>
                      <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500', lineHeight: '1.6' }}>
                        {company.description}
                      </p>
                    </div>
                  )}
                  {company.industry && (
                    <div className="profile-form-group">
                      <label className="profile-label">Industry</label>
                      <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                        {company.industry}
                      </p>
                    </div>
                  )}
                  {company.companySize && (
                    <div className="profile-form-group">
                      <label className="profile-label">Company Size</label>
                      <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500', textTransform: 'capitalize' }}>
                        {company.companySize}
                      </p>
                    </div>
                  )}
                  {(company.teamSizeMin || company.teamSizeMax) && (
                    <div className="profile-form-group">
                      <label className="profile-label">Team Size</label>
                      <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                        {company.teamSizeMin && company.teamSizeMax 
                          ? `${company.teamSizeMin} - ${company.teamSizeMax} employees`
                          : company.teamSizeMin 
                            ? `${company.teamSizeMin}+ employees`
                            : `${company.teamSizeMax} employees`}
                      </p>
                    </div>
                  )}
                  {company.websiteUrl && (
                    <div className="profile-form-group">
                      <label className="profile-label">Website</label>
                      <a 
                        href={company.websiteUrl} 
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
                        {company.websiteUrl}
                      </a>
                    </div>
                  )}
                  {company.foundedYear && (
                    <div className="profile-form-group">
                      <label className="profile-label">Founded Year</label>
                      <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                        {company.foundedYear}
                      </p>
                    </div>
                  )}
                  {company.headquartersLocation && (
                    <div className="profile-form-group">
                      <label className="profile-label">Headquarters</label>
                      <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                        {company.headquartersLocation}
                      </p>
                    </div>
                  )}
                  {company.officeLocations && company.officeLocations.length > 0 && (
                    <div className="profile-form-group">
                      <label className="profile-label">Office Locations</label>
                      <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                        {company.officeLocations.join(', ')}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ProviderProfile;

