// Express app configuration

import express from 'express';
import 'express-async-errors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { appConfig } from '@/config/app';
import {
  corsMiddleware,
  helmetMiddleware,
  compressionMiddleware,
  loggingMiddleware,
  requestIdMiddleware,
  errorHandler,
  notFoundHandler,
  generalSanitize,
  csrfProtectionMiddleware,
  csrfErrorHandler,
} from '@/middleware';
import { authRoutes } from '@/routes/auth';
import { userRoutes } from '@/routes/users';
import { healthRoutes } from '@/routes/health';
import usersSchemaRoutes from '@/routes/usersSchema';
import completeAuthRoutes from '@/routes/completeAuth';
import adminRoutes from '@/routes/admin';
import seekersRoutes from '@/routes/seekers';
import providersRoutes from '@/routes/providers';
import companiesRoutes from '@/routes/companies';
import jobsRoutes from '@/routes/jobs';
import applicationsRoutes from '@/routes/applications';
import interviewsRoutes from '@/routes/interviews';
import { Express } from 'express';

const app: Express = express();

// Trust proxy
app.set('trust proxy', 1);

// Middleware
app.use(requestIdMiddleware);
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(compressionMiddleware);
app.use(loggingMiddleware);

// Cookie parser (required for CSRF)
app.use(cookieParser(process.env.COOKIE_SECRET || 'your-cookie-secret-key'));

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Input sanitization (XSS Protection)
app.use(generalSanitize);

// CSRF Protection (optional - only for cookie-based auth or web forms)
// Note: JWT-based APIs don't need CSRF protection (tokens in headers, not cookies)
// Uncomment below if you have cookie-based authentication or web forms:
// app.use(csrfProtectionMiddleware);

// Serve static files (uploaded images) with CORS headers
app.use('/images', (req, res, next) => {
  // Set CORS headers for static files
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
    return;
  }
  next();
}, express.static(path.join(process.cwd(), 'images'), {
  setHeaders: (res, filePath) => {
    // Set cache headers for images
    if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg') || filePath.endsWith('.png') || filePath.endsWith('.gif') || filePath.endsWith('.webp')) {
      res.setHeader('Cache-Control', 'public, max-age=31536000');
    }
  },
}));

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/users', usersSchemaRoutes); // New users schema routes
app.use('/api/auth', completeAuthRoutes); // Complete auth routes
app.use('/api/admin', adminRoutes); // Admin routes
app.use('/api/seekers', seekersRoutes); // Seeker routes
app.use('/api/providers', providersRoutes); // Provider routes
// Company routes - register protected routes first, then public slug route
app.use('/api/companies', companiesRoutes); // Company routes (protected - includes /me, /me/strength)
// Public company route (by slug) - must be AFTER protected routes to avoid conflicts with /me
app.get('/api/companies/:slug', async (req, res, next) => {
  try {
    // Don't match if slug is "me" - that's handled by protected routes
    if (req.params.slug === 'me') {
      return next(); // Let it fall through to 404 or be handled by protected routes
    }
    const { companyController } = await import('@/controllers/companyController');
    await companyController.getBySlug(req, res);
  } catch (error) {
    next(error);
  }
});
// Public job routes - must be before protected routes to avoid conflicts
app.get('/api/jobs/search', async (req, res, next) => {
  try {
    const { jobController } = await import('@/controllers/jobController');
    await jobController.search(req, res);
  } catch (error) {
    next(error);
  }
});
app.get('/api/jobs/:id', async (req, res, next) => {
  try {
    const { jobController } = await import('@/controllers/jobController');
    await jobController.getById(req, res);
  } catch (error) {
    next(error);
  }
});
app.use('/api/jobs', jobsRoutes); // Job routes (protected)
app.use('/api/applications', applicationsRoutes); // Application routes (protected)
app.use('/api/interviews', interviewsRoutes); // Interview routes (protected)
app.use('/health', healthRoutes);
app.use('/api/health', healthRoutes);

// API documentation
if (appConfig.features.swagger) {
  try {
    const swaggerUi = require('swagger-ui-express');
    const swaggerDocument = require('../docs/swagger.json');
    
    app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  } catch (error) {
    console.warn('Swagger documentation not found, skipping...');
  }
}

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

