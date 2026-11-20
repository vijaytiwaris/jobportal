// Home page component - Modern Job Portal Landing Page 2026

import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import './Home.css';

const QUICK_TAGS = [
  { label: 'Remote Jobs', query: 'remote' },
  { label: 'Software Engineer', query: 'software engineer' },
  { label: 'Product Manager', query: 'product manager' },
  { label: 'Data Science', query: 'data scientist' },
  { label: 'Fresher', query: 'fresher' },
  { label: 'MNC Hiring', query: 'mnc' },
];

const FEATURES = [
  {
    iconBg: '#EEF2FF',
    icon: (
      <svg fill="none" stroke="#4F46E5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    title: 'Verified Companies',
    desc: 'Sirf verified aur trusted companies apply kar sakti hain. No spam, no fake jobs.',
  },
  {
    iconBg: '#ECFEFF',
    icon: (
      <svg fill="none" stroke="#0891B2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    title: 'One-Click Apply',
    desc: 'Saved profile se ek click mein apply karo. Cover letter auto-generate hoga.',
  },
  {
    iconBg: '#ECFDF5',
    icon: (
      <svg fill="none" stroke="#059669" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
    ),
    title: 'Smart Job Alerts',
    desc: 'Aapke profile ke basis par daily job alerts. Kabhi koi opportunity miss mat karo.',
  },
];

const CheckIcon = () => (
  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
  </svg>
);

const ArrowRight = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
  </svg>
);

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');

  const handleRoleSelection = (role: 'seeker' | 'provider') => {
    if (role === 'seeker') {
      navigate(ROUTES.SEEKER_LOGIN);
    } else {
      navigate(ROUTES.PROVIDER_LOGIN);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (searchLocation) params.set('location', searchLocation);
    navigate(`${ROUTES.JOB_SEARCH}?${params.toString()}`);
  };

  const handleQuickTag = (query: string) => {
    navigate(`${ROUTES.JOB_SEARCH}?search=${encodeURIComponent(query)}`);
  };

  return (
    <>
      <Helmet>
        <title>Naukari — India's #1 Job Portal | Find Your Dream Job</title>
        <meta name="description" content="India's leading job portal. Search from lakhs of jobs, build your profile, and get hired by top companies." />
      </Helmet>

      <Header />

      <div className="home-container">

        {/* ===== HERO ===== */}
        <section className="home-hero">
          <div className="home-hero-glow" />
          <div className="home-hero-container">
            <div className="home-hero-eyebrow">
              <span className="home-hero-eyebrow-dot" />
              🇮🇳 India's Most Trusted Job Portal
            </div>

            <h1 className="home-hero-title">
              Apni{' '}
              <span className="home-hero-title-highlight">Dream Job</span>{' '}
              Dhundho.<br />Aaj Hi.
            </h1>
            <p className="home-hero-subtitle">
              5 lakh+ active jobs · 50,000+ verified companies · Real-time alerts
            </p>

            <form onSubmit={handleSearch}>
              <div className="home-search-wrapper">
                <div className="home-search-field">
                  <svg className="home-search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    className="home-search-input"
                    placeholder="Job title, skills, keywords..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="home-search-field">
                  <svg className="home-search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  </svg>
                  <input
                    type="text"
                    className="home-search-input"
                    placeholder="City, State, or Remote"
                    value={searchLocation}
                    onChange={e => setSearchLocation(e.target.value)}
                  />
                </div>
                <button type="submit" className="home-search-btn">
                  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Search Jobs
                </button>
              </div>
            </form>

            <div className="home-quick-tags">
              <span className="home-quick-tags-label">Popular:</span>
              {QUICK_TAGS.map(tag => (
                <button key={tag.query} className="home-quick-tag" onClick={() => handleQuickTag(tag.query)}>
                  {tag.label}
                </button>
              ))}
            </div>

            <div className="home-stats">
              {[
                { number: '5L+', label: 'Active Jobs' },
                { number: '50K+', label: 'Companies' },
                { number: '2Cr+', label: 'Job Seekers' },
                { number: '10L+', label: 'Hires Made' },
              ].map(stat => (
                <div key={stat.label} className="home-stat-item">
                  <span className="home-stat-number">{stat.number}</span>
                  <span className="home-stat-label">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== ROLE SELECTION ===== */}
        <section className="home-roles-section">
          <div className="home-roles-container">
            <p className="home-section-eyebrow">Get Started</p>
            <h2 className="home-section-title">Aap Kaun Hain?</h2>
            <p className="home-section-desc">Apna role choose karo aur start karo</p>

            <div className="home-role-grid">
              {/* JOB SEEKER */}
              <div className="home-role-card" onClick={() => handleRoleSelection('seeker')}>
                <div className="home-role-icon-box">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h3 className="home-role-card-title">Job Seeker</h3>
                <p className="home-role-card-desc">
                  Apna dream job dhundho. Top companies mein apply karo aur career grow karo.
                </p>
                <ul className="home-role-features">
                  {['Lakhs of verified jobs', 'AI-powered job matching', 'Profile strength tracker', 'Instant job alerts'].map(f => (
                    <li key={f} className="home-role-feature-item">
                      <span className="home-role-feature-check"><CheckIcon /></span>
                      {f}
                    </li>
                  ))}
                </ul>
                <button className="home-role-btn" onClick={e => { e.stopPropagation(); handleRoleSelection('seeker'); }}>
                  Job Dhundho <ArrowRight />
                </button>
              </div>

              {/* EMPLOYER */}
              <div className="home-role-card home-role-card-provider" onClick={() => handleRoleSelection('provider')}>
                <div className="home-role-icon-box home-role-icon-box-provider">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <h3 className="home-role-card-title">Employer / Recruiter</h3>
                <p className="home-role-card-desc">
                  Top talent hire karo. Post jobs, candidates search karo, aur apni team grow karo.
                </p>
                <ul className="home-role-features">
                  {['Post unlimited jobs', 'Smart candidate matching', 'ATS dashboard', 'Interview scheduling'].map(f => (
                    <li key={f} className="home-role-feature-item">
                      <span className="home-role-feature-check"><CheckIcon /></span>
                      {f}
                    </li>
                  ))}
                </ul>
                <button className="home-role-btn home-role-btn-provider" onClick={e => { e.stopPropagation(); handleRoleSelection('provider'); }}>
                  Hire Now <ArrowRight />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ===== FEATURES ===== */}
        <section className="home-features-section">
          <div className="home-features-container">
            <p className="home-section-eyebrow">Why Naukari</p>
            <h2 className="home-section-title">Kyun Choose Karein Humein?</h2>
            <p className="home-section-desc">India ke sabse modern aur reliable job portal ka experience karo</p>

            <div className="home-features-grid">
              {FEATURES.map(feature => (
                <div key={feature.title} className="home-feature-card">
                  <div className="home-feature-icon-wrap" style={{ background: feature.iconBg }}>
                    {feature.icon}
                  </div>
                  <h3 className="home-feature-title">{feature.title}</h3>
                  <p className="home-feature-desc">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

      </div>

      <Footer />
    </>
  );
};

export default Home;
