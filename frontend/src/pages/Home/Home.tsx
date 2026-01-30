// Home page component - Job Portal Landing Page

import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import './Home.css';

const Home: React.FC = () => {
  const navigate = useNavigate();

  const handleRoleSelection = (role: 'seeker' | 'provider') => {
    if (role === 'seeker') {
      navigate(ROUTES.SEEKER_LOGIN);
    } else {
      navigate(ROUTES.PROVIDER_LOGIN);
    }
  };

  return (
    <>
      <Helmet>
        <title>Naukari - Find Your Dream Job or Hire Top Talent</title>
        <meta name="description" content="India's leading job portal - Find jobs or post jobs. Connect job seekers with employers." />
      </Helmet>
      
      <Header />
      
      <div className="home-container">
        {/* Animated Background Elements */}
        <div className="home-background">
          <div className="home-blob home-blob-1"></div>
          <div className="home-blob home-blob-2"></div>
          <div className="home-blob home-blob-3"></div>
        </div>

        {/* Hero Section */}
        <div className="home-hero">
          <div className="home-hero-content">
            {/* Logo/Title */}
            <h1 className="home-title">
              <span className="home-title-gradient">
                Naukari
              </span>
            </h1>
            <p className="home-subtitle">
              Find Your Dream Job or Hire Top Talent
            </p>
            <p className="home-description">
              India's most trusted job portal connecting job seekers with employers
            </p>

            {/* Role Selection Cards */}
            <div className="home-role-section">
              <p className="home-role-prompt">
                I am a...
              </p>
              <div className="home-role-grid">
                {/* Job Seeker Card */}
                <div 
                  onClick={() => handleRoleSelection('seeker')}
                  className="home-role-card-wrapper"
                >
                  {/* Gradient Border Wrapper */}
                  <div className="home-role-card-border home-role-card-border-seeker"></div>
                  <div className="home-role-card">
                    <div className="home-role-card-content">
                      <div className="home-role-icon-container">
                        <svg className="home-role-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <h3 className="home-role-title">Job Seeker</h3>
                      <p className="home-role-description">
                        Find your dream job. Browse thousands of opportunities from top companies.
                      </p>
                      <ul className="home-role-features">
                        <li className="home-role-feature-item">
                          <div className="home-role-feature-icon">
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <span className="home-role-feature-text">Search & Apply to Jobs</span>
                        </li>
                        <li className="home-role-feature-item">
                          <div className="home-role-feature-icon">
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <span className="home-role-feature-text">Build Your Profile</span>
                        </li>
                        <li className="home-role-feature-item">
                          <div className="home-role-feature-icon">
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <span className="home-role-feature-text">Get Job Alerts</span>
                        </li>
                      </ul>
                      <Button 
                        variant="primary" 
                        size="lg" 
                        fullWidth
                        className="home-role-button home-role-button-seeker"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRoleSelection('seeker');
                        }}
                      >
                        Get Started as Job Seeker
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Job Provider Card */}
                <div 
                  onClick={() => handleRoleSelection('provider')}
                  className="home-role-card-wrapper"
                >
                  {/* Gradient Border Wrapper */}
                  <div className="home-role-card-border home-role-card-border-provider"></div>
                  <div className="home-role-card">
                    <div className="home-role-card-content">
                      <div className="home-role-icon-container">
                        <svg className="home-role-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <h3 className="home-role-title home-role-title-provider">Job Provider</h3>
                      <p className="home-role-description">
                        Post jobs and find the perfect candidates for your company.
                      </p>
                      <ul className="home-role-features">
                        <li className="home-role-feature-item">
                          <div className="home-role-feature-icon">
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <span className="home-role-feature-text">Post Job Listings</span>
                        </li>
                        <li className="home-role-feature-item">
                          <div className="home-role-feature-icon">
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <span className="home-role-feature-text">Manage Applications</span>
                        </li>
                        <li className="home-role-feature-item">
                          <div className="home-role-feature-icon">
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <span className="home-role-feature-text">Find Best Talent</span>
                        </li>
                      </ul>
                      <Button 
                        variant="primary" 
                        size="lg" 
                        fullWidth
                        className="home-role-button home-role-button-provider"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRoleSelection('provider');
                        }}
                      >
                        Get Started as Job Provider
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Features Section */}
            <div className="home-features">
              <div className="home-features-header">
                <h2 className="home-features-title">
                  Why Choose <span className="home-features-title-gradient">Naukari</span>?
                </h2>
                <p className="home-features-subtitle">
                  Experience the best job portal with cutting-edge features and seamless user experience
                </p>
              </div>
              <div className="home-features-grid">
                {/* Feature 1: Verified Profiles */}
                <div 
                  className="home-feature-card-wrapper"
                  onClick={() => navigate(ROUTES.COMPANIES)}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Gradient Border on Hover */}
                  <div className="home-feature-card-border home-feature-card-border-1"></div>
                  <div className="home-feature-card">
                    <div className="home-feature-content">
                      <div className="home-feature-icon-wrapper">
                        <div className="home-feature-icon-glow home-feature-icon-glow-1"></div>
                        <div className="home-feature-icon-container">
                          <svg className="home-feature-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                          </svg>
                        </div>
                      </div>
                      <h3 className="home-feature-title home-feature-title-1">
                        Verified Profiles
                      </h3>
                      <p className="home-feature-description">
                        All profiles and companies are verified for authenticity and credibility
                      </p>
                    </div>
                  </div>
                </div>

                {/* Feature 2: Fast & Easy */}
                <div className="home-feature-card-wrapper">
                  {/* Gradient Border on Hover */}
                  <div className="home-feature-card-border home-feature-card-border-2"></div>
                  <div className="home-feature-card">
                    <div className="home-feature-content">
                      <div className="home-feature-icon-wrapper">
                        <div className="home-feature-icon-glow home-feature-icon-glow-2"></div>
                        <div className="home-feature-icon-container home-feature-icon-container-2">
                          <svg className="home-feature-icon home-feature-icon-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                        </div>
                      </div>
                      <h3 className="home-feature-title home-feature-title-2">
                        Fast & Easy
                      </h3>
                      <p className="home-feature-description">
                        Quick registration and easy job search process with intuitive interface
                      </p>
                    </div>
                  </div>
                </div>

                {/* Feature 3: Large Network */}
                <div className="home-feature-card-wrapper">
                  {/* Gradient Border on Hover */}
                  <div className="home-feature-card-border home-feature-card-border-3"></div>
                  <div className="home-feature-card">
                    <div className="home-feature-content">
                      <div className="home-feature-icon-wrapper">
                        <div className="home-feature-icon-glow home-feature-icon-glow-3"></div>
                        <div className="home-feature-icon-container home-feature-icon-container-3">
                          <svg className="home-feature-icon home-feature-icon-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 010 8z" />
                          </svg>
                        </div>
                      </div>
                      <h3 className="home-feature-title home-feature-title-3">
                        Large Network
                      </h3>
                      <p className="home-feature-description">
                        Connect with thousands of job seekers and employers across industries
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </>
  );
};

export default Home;

