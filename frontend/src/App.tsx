// Main App component

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';
import { ROUTES } from '@/constants/routes';

// Pages
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import SeekerLogin from '@/pages/SeekerLogin';
import ProviderLogin from '@/pages/ProviderLogin';
import AdminLogin from '@/pages/AdminLogin';
import Register from '@/pages/Register';
import VerifyEmail from '@/pages/VerifyEmail';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import SeekerDashboard from '@/pages/SeekerDashboard';
import ProviderDashboard from '@/pages/ProviderDashboard';
import AdminDashboard from '@/pages/Admin/Dashboard';
import JobModeration from '@/pages/Admin/JobModeration';
import Profile from '@/pages/Profile';
import SeekerProfile from '@/pages/SeekerProfile/SeekerProfile';
import ProviderProfile from '@/pages/ProviderProfile/ProviderProfile';
import CompanyProfile from '@/pages/CompanyProfile';
import Companies from '@/pages/Companies';
import CompanyView from '@/pages/CompanyView';
import JobPost from '@/pages/JobPost';
import JobList from '@/pages/JobList';
import JobApplications from '@/pages/JobApplications';
import JobSearch from '@/pages/JobSearch';
import JobDetails from '@/pages/JobDetails';
import MyApplications from '@/pages/MyApplications';
import ApplicationDetails from '@/pages/ApplicationDetails';
import SavedJobs from '@/pages/SavedJobs';
import JobAlerts from '@/pages/JobAlerts';
import Resources from '@/pages/Resources';
import AboutUs from '@/pages/AboutUs';
import Contact from '@/pages/Contact';
import PrivacyPolicy from '@/pages/PrivacyPolicy';
import TermsOfService from '@/pages/TermsOfService';
import NotFound from '@/pages/NotFound';

// Components
import Layout from '@/components/layout/Layout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import RoleProtectedRoute from '@/components/common/RoleProtectedRoute';
import InstallPrompt from '@/components/common/InstallPrompt';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <Router>
          <div className="App">
              <Routes>
                {/* Public routes */}
                <Route path={ROUTES.HOME} element={<Home />} />
                {/* Redirect old /login route to home */}
                <Route path={ROUTES.LOGIN} element={<Navigate to={ROUTES.HOME} replace />} />
                <Route path={ROUTES.SEEKER_LOGIN} element={<SeekerLogin />} />
                <Route path={ROUTES.PROVIDER_LOGIN} element={<ProviderLogin />} />
                <Route path={ROUTES.ADMIN_LOGIN} element={<AdminLogin />} />
                <Route path={ROUTES.REGISTER} element={<Register />} />
                <Route path={ROUTES.SEEKER_REGISTER} element={<Register />} />
                <Route path={ROUTES.PROVIDER_REGISTER} element={<Register />} />
                <Route path={ROUTES.VERIFY_EMAIL} element={<VerifyEmail />} />
                <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
                <Route path={ROUTES.RESET_PASSWORD} element={<ResetPassword />} />
                
                {/* Public information pages */}
                <Route path={ROUTES.RESOURCES} element={<Resources />} />
                <Route path={ROUTES.ABOUT_US} element={<AboutUs />} />
                <Route path={ROUTES.CONTACT} element={<Contact />} />
                <Route path={ROUTES.PRIVACY_POLICY} element={<PrivacyPolicy />} />
                <Route path={ROUTES.TERMS_OF_SERVICE} element={<TermsOfService />} />
                
                {/* Public Company Routes */}
                <Route path={ROUTES.COMPANIES} element={<Companies />} />
                <Route path={ROUTES.COMPANY_VIEW} element={<CompanyView />} />
                
                {/* Public Job Routes */}
                <Route path={ROUTES.JOB_SEARCH} element={<JobSearch />} />
                <Route path={ROUTES.JOB_DETAILS} element={<JobDetails />} />
                
                {/* Protected routes */}
                <Route
                  path={ROUTES.SEEKER_DASHBOARD}
                  element={
                    <ProtectedRoute>
                      <RoleProtectedRoute requiredAccountType="seeker">
                        <SeekerDashboard />
                      </RoleProtectedRoute>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.MY_APPLICATIONS}
                  element={
                    <ProtectedRoute>
                      <RoleProtectedRoute requiredAccountType="seeker">
                        <MyApplications />
                      </RoleProtectedRoute>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.APPLICATION_DETAILS}
                  element={
                    <ProtectedRoute>
                      <ApplicationDetails />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.SAVED_JOBS}
                  element={
                    <ProtectedRoute>
                      <RoleProtectedRoute requiredAccountType="seeker">
                        <SavedJobs />
                      </RoleProtectedRoute>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.JOB_ALERTS}
                  element={
                    <ProtectedRoute>
                      <RoleProtectedRoute requiredAccountType="seeker">
                        <JobAlerts />
                      </RoleProtectedRoute>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.PROVIDER_DASHBOARD}
                  element={
                    <ProtectedRoute>
                      <RoleProtectedRoute requiredAccountType="provider">
                        <ProviderDashboard />
                      </RoleProtectedRoute>
                    </ProtectedRoute>
                  }
                />
                {/* Admin Routes */}
                <Route
                  path={ROUTES.ADMIN_DASHBOARD}
                  element={
                    <ProtectedRoute>
                      <RoleProtectedRoute requiredAccountType="admin">
                        <AdminDashboard />
                      </RoleProtectedRoute>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.ADMIN_JOB_MODERATION}
                  element={
                    <ProtectedRoute>
                      <RoleProtectedRoute requiredAccountType="admin">
                        <JobModeration />
                      </RoleProtectedRoute>
                    </ProtectedRoute>
                  }
                />
                {/* Redirect old /profile route to appropriate profile based on account type */}
                <Route
                  path={ROUTES.PROFILE}
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.SEEKER_PROFILE}
                  element={
                    <ProtectedRoute>
                      <RoleProtectedRoute requiredAccountType="seeker">
                        <SeekerProfile />
                      </RoleProtectedRoute>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.PROVIDER_PROFILE}
                  element={
                    <ProtectedRoute>
                      <RoleProtectedRoute requiredAccountType="provider">
                        <ProviderProfile />
                      </RoleProtectedRoute>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.COMPANY_PROFILE}
                  element={
                    <ProtectedRoute>
                      <RoleProtectedRoute requiredAccountType="provider">
                        <CompanyProfile />
                      </RoleProtectedRoute>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.JOB_POST}
                  element={
                    <ProtectedRoute>
                      <RoleProtectedRoute requiredAccountType="provider">
                        <JobPost />
                      </RoleProtectedRoute>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.JOB_EDIT}
                  element={
                    <ProtectedRoute>
                      <RoleProtectedRoute requiredAccountType="provider">
                        <JobPost />
                      </RoleProtectedRoute>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.JOB_LIST}
                  element={
                    <ProtectedRoute>
                      <RoleProtectedRoute requiredAccountType="provider">
                        <JobList />
                      </RoleProtectedRoute>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.JOB_APPLICATIONS}
                  element={
                    <ProtectedRoute>
                      <RoleProtectedRoute requiredAccountType="provider">
                        <JobApplications />
                      </RoleProtectedRoute>
                    </ProtectedRoute>
                  }
                />
                
                {/* 404 route */}
                <Route path="*" element={<NotFound />} />
              </Routes>
              
              {/* Global toast notifications */}
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: '#363636',
                    color: '#fff',
                  },
                }}
              />
              
              {/* PWA Install Prompt */}
              <InstallPrompt />
            </div>
          </Router>
        </HelmetProvider>
      </QueryClientProvider>
  );
};

export default App;

