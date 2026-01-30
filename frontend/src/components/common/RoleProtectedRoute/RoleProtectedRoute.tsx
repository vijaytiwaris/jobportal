// Role-based Protected Route Component
// Ensures user has the correct account type to access the route

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { ROUTES } from '@/constants/routes';

interface RoleProtectedRouteProps {
  children: React.ReactNode;
  requiredAccountType: 'seeker' | 'provider' | 'admin';
}

const RoleProtectedRoute: React.FC<RoleProtectedRouteProps> = ({ 
  children, 
  requiredAccountType 
}) => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  // If not authenticated, redirect to login
  if (!isAuthenticated || !user) {
    if (requiredAccountType === 'seeker') {
      return <Navigate to={ROUTES.SEEKER_LOGIN} replace />;
    } else if (requiredAccountType === 'provider') {
      return <Navigate to={ROUTES.PROVIDER_LOGIN} replace />;
    } else if (requiredAccountType === 'admin') {
      return <Navigate to={ROUTES.ADMIN_LOGIN} replace />;
    }
    return <Navigate to={ROUTES.HOME} replace />;
  }

  // Get account type from user
  const accountType = user.accountType || (user as any).accountInfo?.accountType;

  // If account type doesn't match, redirect to appropriate dashboard
  if (accountType !== requiredAccountType) {
    if (accountType === 'seeker') {
      return <Navigate to={ROUTES.SEEKER_DASHBOARD} replace />;
    } else if (accountType === 'provider') {
      return <Navigate to={ROUTES.PROVIDER_DASHBOARD} replace />;
    } else if (accountType === 'admin') {
      return <Navigate to={ROUTES.ADMIN_DASHBOARD} replace />;
    } else {
      // Unknown account type, redirect to home
      return <Navigate to={ROUTES.HOME} replace />;
    }
  }

  // User has correct account type, allow access
  return <>{children}</>;
};

export default RoleProtectedRoute;






