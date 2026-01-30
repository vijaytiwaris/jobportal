// Seeker Login page component

import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store';
import { ROUTES } from '@/constants/routes';
import { MESSAGES } from '@/constants/messages';
import { loginAsync } from '@/store/slices/authSlice';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import Header from '@/components/layout/Header';
import toast from 'react-hot-toast';
import './SeekerLogin.css';

interface LoginFormData {
  identifier: string; // username or email
  password: string;
  rememberMe: boolean;
}

const SeekerLogin: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error: authError } = useSelector((state: RootState) => state.auth);
  const [error, setError] = useState('');
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  const onSubmit = async (data: LoginFormData) => {
    setError('');
    
    try {
      const result = await dispatch(loginAsync({
        identifier: data.identifier,
        password: data.password,
      }));

      if (loginAsync.fulfilled.match(result)) {
        const user = result.payload.user;
        const isEmailVerified = user.emailVerified !== undefined 
          ? user.emailVerified 
          : user.isEmailVerified !== undefined 
            ? user.isEmailVerified 
            : true;

        if (!isEmailVerified) {
          toast.error('Please verify your email address before logging in.');
          navigate(`${ROUTES.VERIFY_EMAIL}?email=${encodeURIComponent(user.email || data.identifier)}`);
          return;
        }

        // Check if user is a seeker
        const accountType = user.accountType || (user as any).accountInfo?.accountType;
        if (accountType !== 'seeker') {
          toast.error('This login page is only for job seekers. Please use the job provider login page.');
          setError('Invalid account type. This account is not a job seeker account.');
          return;
        }

        toast.success('Login successful!');
        // Redirect to seeker dashboard
        navigate(ROUTES.SEEKER_DASHBOARD);
      } else {
        const errorMessage = result.payload as string || 'Login failed';
        setError(errorMessage);
        toast.error(errorMessage);
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Login failed';
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  if (isLoading) {
    return <Loading text="Logging in..." />;
  }

  return (
    <>
      <Helmet>
        <title>Job Seeker Login - Naukari</title>
        <meta name="description" content="Login to your job seeker account" />
      </Helmet>
      
      <Header />
      
      <div className="seeker-login-container">
        {/* Animated Background */}
        <div className="seeker-login-background">
          <div className="seeker-login-blob seeker-login-blob-1"></div>
          <div className="seeker-login-blob seeker-login-blob-2"></div>
        </div>

        <div className="seeker-login-card">
          <div className="seeker-login-form-wrapper">
            <div className="seeker-login-header">
              <div className="seeker-login-icon-wrapper">
                <svg className="seeker-login-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="seeker-login-title">
                Job Seeker Login
              </h2>
              <p className="seeker-login-subtitle">
                Sign in to find your dream job
              </p>
            </div>

            <form className="seeker-login-form" onSubmit={handleSubmit(onSubmit)}>
              {(error || authError) && (
                <div className="seeker-login-error">
                  {error || authError}
                </div>
              )}

              <div className="seeker-login-form-group">
                <label htmlFor="identifier" className="seeker-login-label">
                  Username or Email
                </label>
                <input
                  {...register('identifier', {
                    required: MESSAGES.VALIDATION.REQUIRED,
                  })}
                  type="text"
                  id="identifier"
                  className="seeker-login-input"
                  placeholder="Enter your username or email"
                />
                {errors.identifier && (
                  <p className="text-sm text-red-600 mt-1">{errors.identifier.message}</p>
                )}
              </div>

              <div className="seeker-login-form-group">
                <label htmlFor="password" className="seeker-login-label">
                  Password
                </label>
                <input
                  {...register('password', {
                    required: MESSAGES.VALIDATION.REQUIRED,
                  })}
                  type="password"
                  id="password"
                  className="seeker-login-input"
                  placeholder="Enter your password"
                />
                {errors.password && (
                  <p className="text-sm text-red-600 mt-1">{errors.password.message}</p>
                )}
              </div>

              <div className="seeker-login-options">
                <div className="seeker-login-checkbox-wrapper">
                  <input
                    {...register('rememberMe')}
                    type="checkbox"
                    id="rememberMe"
                    className="seeker-login-checkbox"
                  />
                  <label htmlFor="rememberMe" className="seeker-login-checkbox-label">
                    Remember me
                  </label>
                </div>
                <Link to={ROUTES.FORGOT_PASSWORD} className="seeker-login-forgot">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                className="seeker-login-submit"
                disabled={isLoading}
              >
                {isLoading ? 'Signing in...' : 'Sign in as Job Seeker'}
              </button>

              <div className="seeker-login-signup">
                Don't have an account?{' '}
                <Link to={ROUTES.SEEKER_REGISTER} className="seeker-login-signup-link">
                  Create job seeker account
                </Link>
              </div>

              <div className="text-center mt-4">
                <Link to={ROUTES.HOME} className="text-sm text-gray-600 hover:text-gray-900">
                  ← Back to Home
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default SeekerLogin;

