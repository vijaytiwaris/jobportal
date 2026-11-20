// Header component

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { logout } from '@/store/slices/authSlice';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import './Header.css';

const Header: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
  };

  const handleWelcomeClick = () => {
    if (!user) return;
    
    const accountType = user.accountType || (user as any).accountInfo?.accountType;
    
    if (accountType === 'seeker') {
      navigate(ROUTES.SEEKER_DASHBOARD);
    } else if (accountType === 'provider') {
      navigate(ROUTES.PROVIDER_DASHBOARD);
    } else if (accountType === 'admin') {
      navigate(ROUTES.ADMIN_DASHBOARD);
    } else {
      // Fallback to home if account type is not recognized
      navigate(ROUTES.HOME);
    }
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-content">
          <Link to={ROUTES.HOME} className="header-logo">
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="30" height="30" rx="8" fill="url(#logoGrad)"/>
              <defs>
                <linearGradient id="logoGrad" x1="0" y1="0" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#4F46E5"/>
                  <stop offset="1" stopColor="#7C3AED"/>
                </linearGradient>
              </defs>
              <path d="M9 22V11l6-4 6 4v11" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 22v-7h6v7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="header-logo-text">Naukari</span>
          </Link>
          
          <nav className="header-nav">
            {isAuthenticated ? (
              <>
                <span 
                  className="header-welcome header-welcome-clickable"
                  onClick={handleWelcomeClick}
                  title="Go to Dashboard"
                >
                  Welcome, {user?.firstName}!
                </span>
                <Link 
                  to={
                    (user?.accountType || (user as any)?.accountInfo?.accountType) === 'provider' 
                      ? ROUTES.PROVIDER_PROFILE 
                      : ROUTES.SEEKER_PROFILE
                  } 
                  className="header-link"
                >
                  Profile
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to={ROUTES.JOB_SEARCH} className="header-link">
                  Browse Jobs
                </Link>
                <Link to={ROUTES.COMPANIES} className="header-link">
                  Companies
                </Link>
                <Link to={ROUTES.SEEKER_LOGIN} className="header-link">
                  For Job Seekers
                </Link>
                <Link to={ROUTES.PROVIDER_LOGIN} className="header-link">
                  For Employers
                </Link>
                <Link to={ROUTES.REGISTER}>
                  <Button variant="primary" size="sm">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
