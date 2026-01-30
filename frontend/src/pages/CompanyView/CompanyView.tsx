// Company View Page - Public page to view company profile by slug

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Link } from 'react-router-dom';
import { companyService } from '@/services/companyService';
import { Company } from '@/types/providers';
import { ROUTES } from '@/constants/routes';
import { API_CONFIG } from '@/constants/api';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Loading from '@/components/common/Loading';
import toast from 'react-hot-toast';
import './CompanyView.css';

const CompanyView: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      fetchCompany();
    }
  }, [slug]);

  const fetchCompany = async () => {
    try {
      setLoading(true);
      if (!slug) return;

      const response = await companyService.getCompanyBySlug(slug);
      if (response.success && response.data) {
        setCompany(response.data);
      } else {
        toast.error('Company not found');
      }
    } catch (error: any) {
      toast.error('Failed to load company profile');
      console.error('Error fetching company:', error);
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

  if (loading) {
    return <Loading text="Loading company profile..." />;
  }

  if (!company) {
    return (
      <>
        <Header />
        <div className="company-view-container">
          <div className="company-view-empty">
            <h2>Company Not Found</h2>
            <p>The company you're looking for doesn't exist or has been removed.</p>
            <Link to={ROUTES.COMPANIES} className="company-view-back-link">
              ← Back to Companies
            </Link>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>{company.companyName} - Naukari</title>
        <meta name="description" content={company.shortDescription || company.description || `View ${company.companyName} profile`} />
      </Helmet>

      <Header />

      <div className="company-view-container">
        {/* Company Header */}
        <div className="company-view-header">
          {company.coverImageUrl && (
            <div className="company-view-cover">
              <img src={getImageUrl(company.coverImageUrl)} alt={`${company.companyName} cover`} />
            </div>
          )}
          <div className="company-view-header-content">
            <div className="company-view-logo-section">
              <div className="company-view-logo">
                {company.logoUrl ? (
                  <img 
                    src={getImageUrl(company.logoUrl)} 
                    alt={company.companyName}
                    onError={(e) => {
                      // If image fails to load, show placeholder
                      e.currentTarget.style.display = 'none';
                      const placeholder = e.currentTarget.parentElement?.querySelector('.logo-placeholder') as HTMLElement;
                      if (placeholder) {
                        placeholder.style.display = 'flex';
                      }
                    }}
                  />
                ) : null}
                {(!company.logoUrl || (company.logoUrl && !getImageUrl(company.logoUrl))) && (
                  <div className="logo-placeholder" style={{ 
                    display: company.logoUrl ? 'none' : 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    width: '100%',
                    height: '100%',
                    color: '#9ca3af',
                    backgroundColor: '#f3f4f6'
                  }}>
                    <svg width="64" height="64" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                )}
              </div>
              <div className="company-view-title-section">
                <h1 className="company-view-name">{company.companyName}</h1>
                {company.shortDescription && (
                  <p className="company-view-tagline">{company.shortDescription}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Company Content */}
        <div className="company-view-content">
          <div className="company-view-main">
            {/* About Section */}
            {company.description && (
              <section className="company-view-section">
                <h2>About Us</h2>
                <p className="company-view-description">{company.description}</p>
              </section>
            )}

            {/* Office Locations */}
            {company.officeLocations && company.officeLocations.length > 0 && (
              <section className="company-view-section">
                <h2>Office Locations</h2>
                <ul className="company-view-locations">
                  {company.officeLocations.map((location, index) => (
                    <li key={index}>📍 {location}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <div className="company-view-sidebar">
            <div className="company-view-info-card">
              <h3>Company Information</h3>
              <div className="company-view-info-list">
                {company.industry && (
                  <div className="company-view-info-item">
                    <strong>Industry:</strong>
                    <span>{company.industry}</span>
                  </div>
                )}
                {company.companySize && (
                  <div className="company-view-info-item">
                    <strong>Company Size:</strong>
                    <span>{company.companySize}</span>
                  </div>
                )}
                {company.teamSizeMin && company.teamSizeMax && (
                  <div className="company-view-info-item">
                    <strong>Team Size:</strong>
                    <span>{company.teamSizeMin} - {company.teamSizeMax}</span>
                  </div>
                )}
                {company.foundedYear && (
                  <div className="company-view-info-item">
                    <strong>Founded:</strong>
                    <span>{company.foundedYear}</span>
                  </div>
                )}
                {company.headquartersLocation && (
                  <div className="company-view-info-item">
                    <strong>Headquarters:</strong>
                    <span>{company.headquartersLocation}</span>
                  </div>
                )}
                {company.websiteUrl && (
                  <div className="company-view-info-item">
                    <strong>Website:</strong>
                    <a href={company.websiteUrl} target="_blank" rel="noopener noreferrer">
                      Visit Website →
                    </a>
                  </div>
                )}
                {company.isVerified && (
                  <div className="company-view-verified">
                    <span className="company-view-verified-badge">✓ Verified Company</span>
                  </div>
                )}
              </div>
            </div>

            {company.totalJobsPosted > 0 && (
              <div className="company-view-stats-card">
                <h3>Company Stats</h3>
                <div className="company-view-stats">
                  <div className="company-view-stat-item">
                    <span className="company-view-stat-number">{company.totalJobsPosted}</span>
                    <span className="company-view-stat-label">Jobs Posted</span>
                  </div>
                  <div className="company-view-stat-item">
                    <span className="company-view-stat-number">{company.totalApplicationsReceived}</span>
                    <span className="company-view-stat-label">Applications</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default CompanyView;

