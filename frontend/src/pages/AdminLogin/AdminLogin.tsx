// Admin Login page - Only for admin account type

import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store';
import { ROUTES } from '@/constants/routes';
import { loginAsync } from '@/store/slices/authSlice';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import toast from 'react-hot-toast';
import './AdminLogin.css';

interface LoginFormData {
  identifier: string; // username or email
  password: string;
  rememberMe: boolean;
}

const AdminLogin: React.FC = () => {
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

        // Check if user is an admin
        const accountType = user.accountType || (user as any).accountInfo?.accountType;
        if (accountType !== 'admin') {
          toast.error('This login page is only for administrators. Access denied.');
          setError('Invalid account type. This account is not an admin account.');
          return;
        }

        toast.success('Admin login successful!');
        // Redirect to admin dashboard
        navigate(ROUTES.ADMIN_DASHBOARD);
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
        <title>Admin Login - Naukari</title>
        <meta name="description" content="Admin login page" />
      </Helmet>

      <div className="admin-login-container">
        <div className="admin-login-card">
          <div className="admin-login-header">
            <h1 className="admin-login-title">Admin Login</h1>
            <p className="admin-login-subtitle">Administrator Access Only</p>
          </div>

          {error && (
            <div className="admin-login-error">
              {error}
            </div>
          )}

          {authError && (
            <div className="admin-login-error">
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="admin-login-form">
            <div className="admin-login-form-group">
              <label htmlFor="identifier">Email or Username</label>
              <input
                id="identifier"
                type="text"
                {...register('identifier', {
                  required: 'Email or username is required',
                })}
                placeholder="Enter your email or username"
                className={errors.identifier ? 'error' : ''}
              />
              {errors.identifier && (
                <span className="admin-login-error-text">{errors.identifier.message}</span>
              )}
            </div>

            <div className="admin-login-form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                {...register('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters',
                  },
                })}
                placeholder="Enter your password"
                className={errors.password ? 'error' : ''}
              />
              {errors.password && (
                <span className="admin-login-error-text">{errors.password.message}</span>
              )}
            </div>

            <div className="admin-login-form-group">
              <label className="admin-login-checkbox-label">
                <input
                  type="checkbox"
                  {...register('rememberMe')}
                />
                <span>Remember me</span>
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="admin-login-submit"
              disabled={isLoading}
            >
              {isLoading ? 'Logging in...' : 'Login as Admin'}
            </Button>
          </form>

          <div className="admin-login-footer">
            <Link to={ROUTES.FORGOT_PASSWORD} className="admin-login-link">
              Forgot Password?
            </Link>
          </div>

          <div className="admin-login-note">
            <p>⚠️ This page is restricted to administrators only.</p>
            <p>Unauthorized access attempts will be logged.</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminLogin;


