// Company Profile page component

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { companyService } from '@/services/companyService';
import { Company, UpdateCompanyData } from '@/types/providers';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import { ROUTES } from '@/constants/routes';
import { API_CONFIG } from '@/constants/api';
import toast from 'react-hot-toast';
import './CompanyProfile.css';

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

const CompanyProfile: React.FC = () => {
  const navigate = useNavigate();
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [profileStrength, setProfileStrength] = useState<number>(0);
  const [loadingStrength, setLoadingStrength] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<CompanyFormData>();

  useEffect(() => {
    fetchCompany();
    fetchProfileStrength();
  }, []);

  useEffect(() => {
    if (company) {
      reset({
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
  }, [company, reset]);

  const fetchCompany = async () => {
    try {
      setLoading(true);
      const response = await companyService.getMyCompany();
      
      console.log('Company profile API response:', {
        success: response.success,
        hasData: !!response.data,
        message: response.message,
        data: response.data,
      });
      
      if (response.success && response.data) {
        setCompany(response.data);
        setEditing(false); // Always show view mode first
        console.log('Company profile loaded successfully:', response.data);
      } else {
        // Response was not successful
        console.error('Company profile response failed:', response);
        if (response.message) {
          toast.error(response.message);
        } else {
          toast.error('Failed to load company profile');
        }
      }
    } catch (error: any) {
      console.error('Error fetching company profile:', error);
      console.error('Error details:', {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
      });
      
      // Log the error but don't show blocking error - company should exist in DB
      if (error.response?.status === 404) {
        toast.error('Company profile not found. Please refresh the page or contact support if the issue persists.');
      } else if (error.response?.status === 401) {
        toast.error('Please login again to access your company profile.');
        navigate(ROUTES.PROVIDER_LOGIN);
      } else {
        toast.error(error?.response?.data?.message || error?.message || 'Failed to load company profile. Please try refreshing the page.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchProfileStrength = async () => {
    try {
      setLoadingStrength(true);
      const response = await companyService.getProfileStrength();
      if (response.success && response.data) {
        setProfileStrength(response.data.percentage || response.data.strength || 0);
      }
    } catch (error: any) {
      console.error('Failed to fetch profile strength:', error);
    } finally {
      setLoadingStrength(false);
    }
  };

  const onSubmit = async (data: CompanyFormData) => {
    try {
      setSaving(true);

      const officeLocationsArray = data.officeLocations
        ? data.officeLocations.split(',').map((loc) => loc.trim()).filter(Boolean)
        : undefined;

      // Company profile always exists (created during registration), so always update
      if (!company) {
        toast.error('Company profile not found. Please contact support.');
        return;
      }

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
        officeLocations: officeLocationsArray,
      };
      const response = await companyService.updateCompany(company.id, updateData);

      if (response.success && response.data) {
        setCompany(response.data);
        setEditing(false);
        toast.success('Company profile updated successfully!');
        fetchProfileStrength(); // Refresh profile strength
      } else {
        toast.error(response.message || 'Failed to update company profile');
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to save company profile');
    } finally {
      setSaving(false);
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

  if (loading) {
    return (
      <>
        <Header />
        <div className="company-profile-container">
          <Loading text="Loading company profile..." />
        </div>
        <Footer />
      </>
    );
  }

  // Show error state if company not found after loading
  if (!company && !loading) {
    return (
      <>
        <Header />
        <div className="company-profile-container">
          <div className="company-profile-content">
            <div className="company-profile-error">
              <h2>Company Profile Not Found</h2>
              <p>Your company profile could not be loaded. Please try refreshing the page.</p>
              <Button
                variant="primary"
                onClick={() => {
                  fetchCompany();
                }}
              >
                Retry
              </Button>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Company Profile - Naukari</title>
        <meta name="description" content="Manage your company profile" />
      </Helmet>

      <Header />

      <div className="company-profile-container">
        <div className="company-profile-content">
          <div className="company-profile-header">
            <h1>Company Profile</h1>
            {company && !editing && (
              <Button variant="primary" onClick={() => setEditing(true)}>
                Update Profile
              </Button>
            )}
          </div>

          {/* Profile Strength Indicator */}
          {company && (
            <div className="profile-strength-card">
              <div className="profile-strength-header">
                <h3>Profile Strength</h3>
                <span className="profile-strength-percentage">{profileStrength}%</span>
              </div>
              <div className="profile-strength-bar">
                <div
                  className="profile-strength-fill"
                  style={{ width: `${profileStrength}%` }}
                />
              </div>
              <p className="profile-strength-text">
                Complete your profile to increase visibility and attract more candidates
              </p>
            </div>
          )}

          {editing ? (
            <form className="company-profile-form" onSubmit={handleSubmit(onSubmit)}>
              <div className="form-section">
                <h2>Basic Information</h2>
                <div className="form-group">
                  <label>
                    Company Name <span className="required">*</span>
                  </label>
                  <input
                    {...register('companyName', { required: 'Company name is required' })}
                    type="text"
                    className={errors.companyName ? 'error' : ''}
                    placeholder="Enter company name"
                  />
                  {errors.companyName && (
                    <span className="error-message">{errors.companyName.message}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>Short Description</label>
                  <input
                    {...register('shortDescription')}
                    type="text"
                    placeholder="Brief description (max 500 characters)"
                    maxLength={500}
                  />
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    {...register('description')}
                    rows={5}
                    placeholder="Detailed company description"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Industry</label>
                    <select {...register('industry')}>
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

                  <div className="form-group">
                    <label>Company Size</label>
                    <select {...register('companySize')}>
                      <option value="">Select size</option>
                      <option value="startup">Startup (1-10)</option>
                      <option value="small">Small (11-50)</option>
                      <option value="medium">Medium (51-200)</option>
                      <option value="large">Large (201-1000)</option>
                      <option value="enterprise">Enterprise (1000+)</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Team Size (Min)</label>
                    <input
                      {...register('teamSizeMin', { 
                        valueAsNumber: true,
                        validate: (value) => {
                          const maxValue = watch('teamSizeMax');
                          if (maxValue && value && value > maxValue) {
                            return 'Minimum team size cannot be greater than maximum';
                          }
                          return true;
                        }
                      })}
                      type="number"
                      min="1"
                      placeholder="Minimum team size"
                    />
                    {errors.teamSizeMin && (
                      <span className="error-message">{errors.teamSizeMin.message}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label>Team Size (Max)</label>
                    <input
                      {...register('teamSizeMax', { 
                        valueAsNumber: true,
                        validate: (value) => {
                          const minValue = watch('teamSizeMin');
                          if (minValue && value && value < minValue) {
                            return 'Maximum team size cannot be less than minimum';
                          }
                          return true;
                        }
                      })}
                      type="number"
                      min="1"
                      placeholder="Maximum team size"
                    />
                    {errors.teamSizeMax && (
                      <span className="error-message">{errors.teamSizeMax.message}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h2>Contact & Location</h2>
                <div className="form-group">
                  <label>Website URL</label>
                  <input
                    {...register('websiteUrl')}
                    type="url"
                    placeholder="https://www.example.com"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Founded Year</label>
                    <input
                      {...register('foundedYear', { valueAsNumber: true })}
                      type="number"
                      min="1800"
                      max={new Date().getFullYear()}
                      placeholder="e.g., 2020"
                    />
                  </div>

                  <div className="form-group">
                    <label>Headquarters Location</label>
                    <input
                      {...register('headquartersLocation')}
                      type="text"
                      placeholder="City, Country"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Office Locations</label>
                  <input
                    {...register('officeLocations')}
                    type="text"
                    placeholder="Comma-separated list of office locations"
                  />
                  <small>Separate multiple locations with commas</small>
                </div>
              </div>

              <div className="form-actions">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setEditing(false);
                    // Reset form to current company data
                    if (company) {
                      reset({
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
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" loading={saving}>
                  Update Profile
                </Button>
              </div>
            </form>
          ) : (
            company && (
              <div className="company-profile-view">
                <div className="company-info-card">
                  <h2>{company.companyName}</h2>
                  {company.shortDescription && (
                    <p className="company-short-description">{company.shortDescription}</p>
                  )}
                  {company.description && (
                    <div className="company-description">
                      <h3>About Us</h3>
                      <p>{company.description}</p>
                    </div>
                  )}

                  <div className="company-details-grid">
                    {company.industry && (
                      <div className="detail-item">
                        <strong>Industry:</strong> {company.industry}
                      </div>
                    )}
                    {company.companySize && (
                      <div className="detail-item">
                        <strong>Company Size:</strong> {company.companySize}
                      </div>
                    )}
                    {company.teamSizeMin && company.teamSizeMax && (
                      <div className="detail-item">
                        <strong>Team Size:</strong> {company.teamSizeMin} - {company.teamSizeMax}
                      </div>
                    )}
                    {company.foundedYear && (
                      <div className="detail-item">
                        <strong>Founded:</strong> {company.foundedYear}
                      </div>
                    )}
                    {company.headquartersLocation && (
                      <div className="detail-item">
                        <strong>Headquarters:</strong> {company.headquartersLocation}
                      </div>
                    )}
                    {company.websiteUrl && (
                      <div className="detail-item">
                        <strong>Website:</strong>{' '}
                        <a href={company.websiteUrl} target="_blank" rel="noopener noreferrer">
                          {company.websiteUrl}
                        </a>
                      </div>
                    )}
                    {company.officeLocations && company.officeLocations.length > 0 && (
                      <div className="detail-item">
                        <strong>Office Locations:</strong>{' '}
                        {company.officeLocations.join(', ')}
                      </div>
                    )}
                  </div>

                  {company.companySlug && (
                    <div className="company-slug">
                      <strong>Profile URL:</strong>{' '}
                      <a
                        href={`${window.location.origin}/companies/${company.companySlug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {window.location.origin}/companies/{company.companySlug}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )
          )}
        </div>
      </div>

      <Footer />
    </>
  );
};

export default CompanyProfile;

