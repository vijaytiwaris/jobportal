// Companies Listing Page - Public page to browse all companies

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { companyService } from '@/services/companyService';
import { Company } from '@/types/providers';
import { ROUTES } from '@/constants/routes';
import { API_CONFIG } from '@/constants/api';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Loading from '@/components/common/Loading';
import Button from '@/components/common/Button';
import toast from 'react-hot-toast';
import './Companies.css';

const Companies: React.FC = () => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('');
  const [companySize, setCompanySize] = useState('');

  useEffect(() => {
    fetchCompanies();
  }, [page, search, industry, companySize]);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const response = await companyService.getAllCompanies({
        page,
        limit: 12,
        search: search || undefined,
        industry: industry || undefined,
        companySize: companySize || undefined,
      });

      if (response.success && response.data) {
        setCompanies(response.data.companies);
        setTotalPages(response.data.totalPages);
        setTotal(response.data.total);
      } else {
        toast.error('Failed to load companies');
      }
    } catch (error: any) {
      toast.error('Failed to load companies');
      console.error('Error fetching companies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchCompanies();
  };

  const handleCompanyClick = (company: Company) => {
    if (company.companySlug) {
      navigate(`/companies/${company.companySlug}`);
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

  if (loading && companies.length === 0) {
    return <Loading text="Loading companies..." />;
  }

  return (
    <>
      <Helmet>
        <title>Companies - Naukari</title>
        <meta name="description" content="Browse all companies and find your dream employer" />
      </Helmet>

      <Header />

      <div className="companies-container">
        {/* Hero Section */}
        <div className="companies-hero">
          <div className="companies-hero-content">
            <h1 className="companies-title">Discover Companies</h1>
            <p className="companies-subtitle">
              Explore top companies and find your perfect career match
            </p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="companies-filters">
          <form onSubmit={handleSearch} className="companies-search-form">
            <input
              type="text"
              placeholder="Search companies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="companies-search-input"
            />
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="companies-filter-select"
            >
              <option value="">All Industries</option>
              <option value="Technology">Technology</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Finance">Finance</option>
              <option value="Education">Education</option>
              <option value="Manufacturing">Manufacturing</option>
              <option value="Retail">Retail</option>
              <option value="Consulting">Consulting</option>
            </select>
            <select
              value={companySize}
              onChange={(e) => setCompanySize(e.target.value)}
              className="companies-filter-select"
            >
              <option value="">All Sizes</option>
              <option value="startup">Startup</option>
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
              <option value="enterprise">Enterprise</option>
            </select>
            <Button type="submit" variant="primary">
              Search
            </Button>
          </form>
        </div>

        {/* Companies Grid */}
        <div className="companies-content">
          {companies.length > 0 ? (
            <>
              <div className="companies-stats">
                <p>Found {total} companies</p>
              </div>
              <div className="companies-grid">
                {companies.map((company) => (
                  <div
                    key={company.id}
                    className="company-card"
                    onClick={() => handleCompanyClick(company)}
                  >
                    {company.logoUrl && (
                      <div className="company-card-logo">
                        <img
                          src={getImageUrl(company.logoUrl)}
                          alt={company.companyName}
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                    <div className="company-card-content">
                      <h3 className="company-card-name">{company.companyName}</h3>
                      {company.shortDescription && (
                        <p className="company-card-description">{company.shortDescription}</p>
                      )}
                      <div className="company-card-details">
                        {company.industry && (
                          <span className="company-card-tag">{company.industry}</span>
                        )}
                        {company.companySize && (
                          <span className="company-card-tag">{company.companySize}</span>
                        )}
                        {company.headquartersLocation && (
                          <span className="company-card-location">📍 {company.headquartersLocation}</span>
                        )}
                      </div>
                      {company.websiteUrl && (
                        <a
                          href={company.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="company-card-website"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Visit Website →
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="companies-pagination">
                  <Button
                    variant="outline"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    Previous
                  </Button>
                  <span className="companies-pagination-info">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="companies-empty">
              <p>No companies found. Try adjusting your search filters.</p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Companies;


