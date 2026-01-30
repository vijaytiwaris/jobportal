# 🚀 Naukari Job Portal - Complete Development Guide

## 📋 Overview

Yeh guide aapko step-by-step batayega ki kaise **Cursor AI Editor** use karke Naukari job portal ko develop karein. Har step ko small chunks mein divide kiya gaya hai taaki aap test karte jayein.

---

## 🎯 Prerequisites (Human Setup Required)

### 1. Database Setup ✅
```bash
# PostgreSQL me schema create karein
psql -U postgres -d postgres -f server/scripts/database/create-job-seekers-providers-schema.sql

# Verify schema
psql -U postgres -d postgres -f server/scripts/database/verify-seekers-providers-schema.sql
```

### 2. Environment Variables
**Backend (.env):**
```env
# Already configured - check server/env.example
DATABASE_URL=postgresql://user:password@localhost:5432/postgres
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
```

**Frontend (.env):**
```env
# Already configured - check frontend/env.example
REACT_APP_API_URL=http://localhost:3000
```

### 3. Dependencies Install
```bash
# Backend
cd server
npm install

# Frontend
cd frontend
npm install
```

---

## 📦 Development Phases

### **PHASE 1: Job Seeker Profile Management** (Week 1)

#### Step 1.1: Backend - Seeker Profile Repository & Model

**Human Setup:**
- ✅ Database schema already created
- ✅ Verify `seekers.seekers_profile` table exists

**Cursor AI Prompt:**
```
Create TypeScript repository and model for job seeker profile management:

1. Create `server/src/types/seekers.ts` with interfaces:
   - SeekerProfile (from seekers.seekers_profile table)
   - CreateSeekerProfileData
   - UpdateSeekerProfileData
   - Use snake_case to camelCase transformation pattern like existing User model

2. Create `server/src/models/SeekerProfile.ts`:
   - Transform database rows (snake_case) to application objects (camelCase)
   - Transform application objects to database format
   - Follow existing User model pattern from server/src/models/User.ts

3. Create `server/src/repositories/seekerProfileRepository.ts`:
   - getByUserId(userId: string): Promise<SeekerProfile | null>
   - create(data: CreateSeekerProfileData): Promise<SeekerProfile>
   - update(userId: string, data: UpdateSeekerProfileData): Promise<SeekerProfile>
   - Use parameterized queries (SQL injection protection)
   - Follow existing repository pattern from server/src/repositories/userRepository.ts
   - Handle database errors properly

4. All code should follow existing project patterns and TypeScript strict mode
```

**Test:**
```bash
# Run backend
cd server
npm run dev

# Test in Postman or create test script
# GET /api/seekers/profile (should return 404 initially)
```

---

#### Step 1.2: Backend - Seeker Profile Service & Controller

**Cursor AI Prompt:**
```
Create service and controller for seeker profile:

1. Create `server/src/services/seekerProfileService.ts`:
   - getProfile(userId: string): Promise<SeekerProfile>
   - createProfile(userId: string, data: CreateSeekerProfileData): Promise<SeekerProfile>
   - updateProfile(userId: string, data: UpdateSeekerProfileData): Promise<SeekerProfile>
   - Calculate profile strength (0-100) based on:
     * Resume uploaded: +20
     * Skills added: +15 (max 3 skills)
     * Education added: +15 (at least 1)
     * Experience added: +20 (at least 1)
     * Expected salary set: +10
     * Location set: +10
     * LinkedIn/Portfolio/Github: +10 (any one)
   - Follow existing service pattern from server/src/services/userService.ts

2. Create `server/src/controllers/seekerProfileController.ts`:
   - GET /api/seekers/profile - Get current user's seeker profile
   - POST /api/seekers/profile - Create seeker profile
   - PUT /api/seekers/profile - Update seeker profile
   - Use authenticateToken middleware
   - Use existing response format (success, data, message)
   - Handle errors with proper status codes

3. Create `server/src/routes/seekers.ts`:
   - Mount seeker profile routes
   - Apply authenticateToken middleware
   - Follow existing route pattern from server/src/routes/users.ts

4. Register route in `server/src/app.ts`:
   - Add `/api/seekers` route
```

**Test:**
```bash
# Test endpoints
POST /api/seekers/profile
{
  "expectedSalaryMin": 50000,
  "expectedSalaryMax": 80000,
  "currentLocation": "Mumbai",
  "preferredLocations": ["Mumbai", "Pune"],
  "remotePreference": "hybrid"
}

GET /api/seekers/profile
PUT /api/seekers/profile
```

---

#### Step 1.3: Backend - Seeker Skills Management

**Cursor AI Prompt:**
```
Create skills management for seekers:

1. Add to `server/src/types/seekers.ts`:
   - SeekerSkill interface
   - CreateSeekerSkillData
   - UpdateSeekerSkillData

2. Create `server/src/repositories/seekerSkillsRepository.ts`:
   - getByProfileId(profileId: string): Promise<SeekerSkill[]>
   - create(data: CreateSeekerSkillData): Promise<SeekerSkill>
   - update(id: string, data: UpdateSeekerSkillData): Promise<SeekerSkill>
   - delete(id: string): Promise<void>
   - Use parameterized queries

3. Add to `server/src/services/seekerProfileService.ts`:
   - getSkills(userId: string): Promise<SeekerSkill[]>
   - addSkill(userId: string, skillData: CreateSeekerSkillData): Promise<SeekerSkill>
   - updateSkill(userId: string, skillId: string, data: UpdateSeekerSkillData): Promise<SeekerSkill>
   - deleteSkill(userId: string, skillId: string): Promise<void>
   - Update profile strength when skills added/removed

4. Add to `server/src/controllers/seekerProfileController.ts`:
   - GET /api/seekers/skills
   - POST /api/seekers/skills
   - PUT /api/seekers/skills/:id
   - DELETE /api/seekers/skills/:id

5. Add routes to `server/src/routes/seekers.ts`
```

**Test:**
```bash
POST /api/seekers/skills
{
  "skillName": "JavaScript",
  "skillLevel": "advanced",
  "yearsOfExperience": 5,
  "isPrimary": true
}
```

---

#### Step 1.4: Frontend - Seeker Profile Page

**Human Setup:**
- ✅ React app already running
- ✅ Login working

**Cursor AI Prompt:**
```
Create React components for seeker profile management:

1. Create `frontend/src/types/seekers.ts`:
   - SeekerProfile interface (matching backend)
   - SeekerSkill interface
   - CreateSeekerProfileData, UpdateSeekerProfileData

2. Create `frontend/src/services/seekerService.ts`:
   - getProfile(): Promise<ApiResponse<SeekerProfile>>
   - createProfile(data: CreateSeekerProfileData): Promise<ApiResponse<SeekerProfile>>
   - updateProfile(data: UpdateSeekerProfileData): Promise<ApiResponse<SeekerProfile>>
   - getSkills(): Promise<ApiResponse<SeekerSkill[]>>
   - addSkill(data: CreateSeekerSkillData): Promise<ApiResponse<SeekerSkill>>
   - updateSkill(id: string, data: UpdateSeekerSkillData): Promise<ApiResponse<SeekerSkill>>
   - deleteSkill(id: string): Promise<ApiResponse<void>>
   - Use existing apiService from frontend/src/services/api.ts
   - Add proper error handling

3. Create `frontend/src/pages/SeekerProfile/SeekerProfile.tsx`:
   - Display profile information
   - Edit profile form (expected salary, location, remote preference)
   - Profile strength meter (0-100%)
   - Skills section with add/edit/delete
   - Use React Hook Form for forms
   - Use existing Button, Loading components
   - Show toast notifications for success/error
   - Follow existing Profile page pattern from frontend/src/pages/Profile/Profile.tsx

4. Add route in `frontend/src/App.tsx`:
   - Add `/seeker/profile` route
   - Use ProtectedRoute wrapper
```

**Test:**
```bash
# Start frontend
cd frontend
npm start

# Navigate to /seeker/profile
# Test create/update profile
# Test add/edit/delete skills
```

---

#### Step 1.5: Frontend - Education & Experience Management

**Cursor AI Prompt:**
```
Add education and experience management to frontend:

1. Add to `frontend/src/types/seekers.ts`:
   - SeekerEducation, SeekerExperience interfaces

2. Add to `frontend/src/services/seekerService.ts`:
   - getEducation(): Promise<ApiResponse<SeekerEducation[]>>
   - addEducation(data: CreateSeekerEducationData): Promise<ApiResponse<SeekerEducation>>
   - updateEducation(id: string, data: UpdateSeekerEducationData): Promise<ApiResponse<SeekerEducation>>
   - deleteEducation(id: string): Promise<ApiResponse<void>>
   - Similar methods for Experience

3. Create `frontend/src/components/seekers/EducationSection.tsx`:
   - List education entries
   - Add/Edit/Delete education
   - Form with: degree, fieldOfStudy, institutionName, startDate, endDate, gradeCgpa
   - Use React Hook Form

4. Create `frontend/src/components/seekers/ExperienceSection.tsx`:
   - List experience entries
   - Add/Edit/Delete experience
   - Form with: jobTitle, companyName, employmentType, startDate, endDate, description
   - Mark current job checkbox

5. Add to `frontend/src/pages/SeekerProfile/SeekerProfile.tsx`:
   - Include EducationSection and ExperienceSection components
   - Update profile strength when education/experience added
```

**Test:**
- Add education entry
- Add experience entry
- Verify profile strength updates
- Test edit/delete operations

---

### **PHASE 2: Job Posting & Management** (Week 2)

#### Step 2.1: Backend - Company Profile

**Cursor AI Prompt:**
```
Create company profile management:

1. Create `server/src/types/providers.ts`:
   - Company interface (from providers.companies table)
   - CreateCompanyData, UpdateCompanyData
   - CompanyEmployee interface

2. Create `server/src/models/Company.ts`:
   - Transform snake_case to camelCase
   - Follow existing model pattern

3. Create `server/src/repositories/companyRepository.ts`:
   - getByUserId(userId: string): Promise<Company | null>
   - getById(companyId: string): Promise<Company | null>
   - create(data: CreateCompanyData): Promise<Company>
   - update(companyId: string, data: UpdateCompanyData): Promise<Company>
   - getBySlug(slug: string): Promise<Company | null>
   - Use parameterized queries

4. Create `server/src/services/companyService.ts`:
   - createCompany(userId: string, data: CreateCompanyData): Promise<Company>
   - updateCompany(userId: string, companyId: string, data: UpdateCompanyData): Promise<Company>
   - getCompany(userId: string): Promise<Company>
   - Generate company slug from company name (URL-friendly)
   - Validate company data

5. Create `server/src/controllers/companyController.ts`:
   - POST /api/companies - Create company
   - GET /api/companies/me - Get current user's company
   - PUT /api/companies/:id - Update company
   - GET /api/companies/:slug - Get company by slug (public)

6. Create `server/src/routes/companies.ts` and register in app.ts
```

**Test:**
```bash
POST /api/companies
{
  "companyName": "Tech Solutions Inc",
  "description": "Leading tech company",
  "industry": "Technology",
  "companySize": "medium",
  "teamSizeMin": 50,
  "teamSizeMax": 200,
  "websiteUrl": "https://techsolutions.com"
}
```

---

#### Step 2.2: Backend - Job Posting

**Cursor AI Prompt:**
```
Create job posting management:

1. Add to `server/src/types/providers.ts`:
   - Job interface (from providers.jobs table)
   - CreateJobData, UpdateJobData
   - JobStatus, JobType enums

2. Create `server/src/repositories/jobRepository.ts`:
   - create(data: CreateJobData): Promise<Job>
   - getById(jobId: string): Promise<Job | null>
   - getByCompanyId(companyId: string, filters?: JobFilters): Promise<Job[]>
   - update(jobId: string, data: UpdateJobData): Promise<Job>
   - delete(jobId: string): Promise<void>
   - searchJobs(filters: JobSearchFilters): Promise<Job[]>
   - Use parameterized queries
   - Support pagination

3. Create `server/src/services/jobService.ts`:
   - createJob(userId: string, companyId: string, data: CreateJobData): Promise<Job>
   - updateJob(userId: string, jobId: string, data: UpdateJobData): Promise<Job>
   - getJob(jobId: string): Promise<Job>
   - getCompanyJobs(companyId: string, filters?: JobFilters): Promise<Job[]>
   - searchJobs(filters: JobSearchFilters): Promise<Job[]>
   - Validate user owns company
   - Generate job slug
   - Set admin_status to 'pending' for new jobs

4. Create `server/src/controllers/jobController.ts`:
   - POST /api/jobs - Create job (requires company)
   - GET /api/jobs/search - Search jobs (public)
   - GET /api/jobs/:id - Get job details (public)
   - GET /api/jobs/company/:companyId - Get company jobs
   - PUT /api/jobs/:id - Update job
   - DELETE /api/jobs/:id - Delete job

5. Create `server/src/routes/jobs.ts` and register in app.ts
```

**Test:**
```bash
POST /api/jobs
{
  "companyId": "company-uuid",
  "jobTitle": "Senior Software Engineer",
  "jobDescription": "We are looking for...",
  "jobType": "full_time",
  "location": "Mumbai",
  "isRemote": false,
  "salaryMin": 80000,
  "salaryMax": 120000,
  "requiredSkills": ["JavaScript", "React", "Node.js"],
  "experienceMinYears": 3
}
```

---

#### Step 2.3: Frontend - Company Profile Page

**Cursor AI Prompt:**
```
Create company profile page in React:

1. Create `frontend/src/types/providers.ts`:
   - Company, Job interfaces (matching backend)

2. Create `frontend/src/services/companyService.ts`:
   - createCompany(data: CreateCompanyData): Promise<ApiResponse<Company>>
   - updateCompany(id: string, data: UpdateCompanyData): Promise<ApiResponse<Company>>
   - getCompany(): Promise<ApiResponse<Company>>
   - getCompanyBySlug(slug: string): Promise<ApiResponse<Company>>

3. Create `frontend/src/pages/CompanyProfile/CompanyProfile.tsx`:
   - Company profile form
   - Fields: companyName, description, industry, companySize, teamSize, websiteUrl
   - Logo upload (use existing profile image upload pattern)
   - Verified badge display
   - Subscription plan display
   - Use React Hook Form

4. Add route `/company/profile` in App.tsx
```

**Test:**
- Create company profile
- Update company details
- Upload logo

---

#### Step 2.4: Frontend - Job Posting Page

**Cursor AI Prompt:**
```
Create job posting page:

1. Add to `frontend/src/services/jobService.ts`:
   - createJob(data: CreateJobData): Promise<ApiResponse<Job>>
   - updateJob(id: string, data: UpdateJobData): Promise<ApiResponse<Job>>
   - getJob(id: string): Promise<ApiResponse<Job>>
   - searchJobs(filters: JobSearchFilters): Promise<ApiResponse<Job[]>>
   - getCompanyJobs(companyId: string): Promise<ApiResponse<Job[]>>

2. Create `frontend/src/pages/PostJob/PostJob.tsx`:
   - Job posting form
   - Fields: jobTitle, jobDescription, jobType, location, isRemote, salaryMin/Max, requiredSkills, experienceMinYears
   - Skills input (multi-select or tags)
   - Rich text editor for job description (optional: use react-quill)
   - Draft/Save/Publish buttons
   - Use React Hook Form with validation

3. Create `frontend/src/pages/JobList/JobList.tsx`:
   - List company's jobs
   - Filter by status (draft, active, closed)
   - Edit/Delete actions
   - View applications count

4. Add routes in App.tsx
```

**Test:**
- Create job post
- Edit job
- View job list
- Test job status changes

---

### **PHASE 3: Job Application System** (Week 3)

#### Step 3.1: Backend - Application Management

**Cursor AI Prompt:**
```
Create job application system:

1. Add to `server/src/types/seekers.ts`:
   - SeekerJobApplication interface
   - CreateApplicationData

2. Create `server/src/repositories/applicationRepository.ts`:
   - create(data: CreateApplicationData): Promise<SeekerJobApplication>
   - getBySeekerId(seekerId: string): Promise<SeekerJobApplication[]>
   - getByJobId(jobId: string): Promise<SeekerJobApplication[]>
   - getById(applicationId: string): Promise<SeekerJobApplication | null>
   - updateStatus(applicationId: string, status: string, metadata?: any): Promise<SeekerJobApplication>
   - Check duplicate applications (same seeker + job)

3. Create `server/src/services/applicationService.ts`:
   - applyToJob(userId: string, jobId: string, data: CreateApplicationData): Promise<SeekerJobApplication>
   - getMyApplications(userId: string): Promise<SeekerJobApplication[]>
   - getJobApplications(jobId: string, userId: string): Promise<SeekerJobApplication[]> (company owner only)
   - updateApplicationStatus(applicationId: string, status: string, userId: string): Promise<SeekerJobApplication>
   - Validate seeker profile exists
   - Validate job is active
   - Prevent duplicate applications

4. Create `server/src/controllers/applicationController.ts`:
   - POST /api/applications - Apply to job
   - GET /api/applications/me - Get my applications
   - GET /api/applications/job/:jobId - Get job applications (company owner)
   - PUT /api/applications/:id/status - Update application status

5. Create routes and register
```

**Test:**
```bash
POST /api/applications
{
  "jobId": "job-uuid",
  "coverLetter": "I am interested in this position..."
}
```

---

#### Step 3.2: Frontend - Job Search & Application

**Cursor AI Prompt:**
```
Create job search and application UI:

1. Create `frontend/src/pages/JobSearch/JobSearch.tsx`:
   - Job search page with filters
   - Filters: keywords, location, jobType, salaryRange, remote, industry
   - Job cards with details
   - Pagination
   - Use React Query for data fetching and caching

2. Create `frontend/src/pages/JobDetails/JobDetails.tsx`:
   - Job details page
   - Apply button (check if already applied)
   - Save job button
   - Company info
   - Similar jobs section

3. Create `frontend/src/pages/MyApplications/MyApplications.tsx`:
   - List user's applications
   - Filter by status (applied, viewed, shortlisted, rejected)
   - Application status badges
   - View application details

4. Add to `frontend/src/services/jobService.ts`:
   - applyToJob(jobId: string, data: CreateApplicationData): Promise<ApiResponse<SeekerJobApplication>>
   - saveJob(jobId: string): Promise<ApiResponse<void>>
   - getSavedJobs(): Promise<ApiResponse<Job[]>>

5. Add routes in App.tsx
```

**Test:**
- Search jobs with filters
- View job details
- Apply to job
- View my applications
- Test application status updates

---

### **PHASE 4: Advanced Features** (Week 4)

#### Step 4.1: Backend - Job Alerts

**Cursor AI Prompt:**
```
Create job alert system:

1. Add to `server/src/types/seekers.ts`:
   - JobAlert interface

2. Create `server/src/repositories/jobAlertRepository.ts`:
   - create(data: CreateJobAlertData): Promise<JobAlert>
   - getBySeekerId(seekerId: string): Promise<JobAlert[]>
   - getActiveAlerts(): Promise<JobAlert[]>
   - update(id: string, data: UpdateJobAlertData): Promise<JobAlert>
   - delete(id: string): Promise<void>

3. Create `server/src/services/jobAlertService.ts`:
   - createAlert(userId: string, data: CreateJobAlertData): Promise<JobAlert>
   - getAlerts(userId: string): Promise<JobAlert[]>
   - processAlerts(): Promise<void> (background job)
   - Match jobs to alerts based on criteria
   - Send email notifications

4. Create `server/src/controllers/jobAlertController.ts`:
   - POST /api/seekers/alerts
   - GET /api/seekers/alerts
   - PUT /api/seekers/alerts/:id
   - DELETE /api/seekers/alerts/:id

5. Create background job in `server/src/jobs/jobAlertJob.ts`:
   - Run daily to process alerts
   - Match jobs to alerts
   - Send email notifications
```

---

#### Step 4.2: Backend - Interview Scheduling

**Cursor AI Prompt:**
```
Create interview scheduling:

1. Add to `server/src/types/providers.ts`:
   - Interview interface

2. Create `server/src/repositories/interviewRepository.ts`:
   - create(data: CreateInterviewData): Promise<Interview>
   - getByApplicationId(applicationId: string): Promise<Interview[]>
   - getById(interviewId: string): Promise<Interview | null>
   - update(interviewId: string, data: UpdateInterviewData): Promise<Interview>
   - cancel(interviewId: string): Promise<void>

3. Create `server/src/services/interviewService.ts`:
   - scheduleInterview(applicationId: string, data: CreateInterviewData, userId: string): Promise<Interview>
   - getInterviews(applicationId: string): Promise<Interview[]>
   - updateInterview(interviewId: string, data: UpdateInterviewData, userId: string): Promise<Interview>
   - Generate Google Meet/Zoom links (or use placeholder)
   - Send calendar invites (optional)

4. Create `server/src/controllers/interviewController.ts`:
   - POST /api/interviews
   - GET /api/interviews/application/:applicationId
   - PUT /api/interviews/:id
   - DELETE /api/interviews/:id
```

---

#### Step 4.3: Frontend - Interview Management

**Cursor AI Prompt:**
```
Create interview management UI:

1. Add to `frontend/src/services/interviewService.ts`:
   - scheduleInterview(applicationId: string, data: CreateInterviewData): Promise<ApiResponse<Interview>>
   - getInterviews(applicationId: string): Promise<ApiResponse<Interview[]>>
   - updateInterview(id: string, data: UpdateInterviewData): Promise<ApiResponse<Interview>>

2. Create `frontend/src/components/interviews/InterviewScheduler.tsx`:
   - Schedule interview form
   - Date/time picker
   - Interview type (video, phone, in-person)
   - Meeting link input
   - Interviewer selection

3. Add to application details page:
   - Interview section
   - Schedule interview button (for company)
   - Interview list with status
   - Join meeting link (for seeker)
```

---

### **PHASE 5: Admin Panel** (Week 5)

#### Step 5.1: Backend - Job Moderation

**Cursor AI Prompt:**
```
Create admin job moderation:

1. Create `server/src/middleware/requireAdmin.ts`:
   - Check user role is 'admin'
   - Use existing role check pattern

2. Add to `server/src/services/jobService.ts`:
   - approveJob(jobId: string, adminId: string): Promise<Job>
   - rejectJob(jobId: string, adminId: string, reason: string): Promise<Job>
   - getPendingJobs(filters?: AdminJobFilters): Promise<Job[]>

3. Add to `server/src/controllers/jobController.ts`:
   - GET /api/admin/jobs/pending - Get pending jobs
   - PUT /api/admin/jobs/:id/approve - Approve job
   - PUT /api/admin/jobs/:id/reject - Reject job

4. Add admin routes with requireAdmin middleware
```

---

#### Step 5.2: Frontend - Admin Dashboard

**Cursor AI Prompt:**
```
Create admin dashboard:

1. Create `frontend/src/pages/Admin/Dashboard.tsx`:
   - Statistics cards (total users, jobs, applications, revenue)
   - Charts (use recharts or chart.js)
   - Recent activity

2. Create `frontend/src/pages/Admin/JobModeration.tsx`:
   - List pending jobs
   - Approve/Reject actions
   - Job preview

3. Add admin routes with role check
```

---

## 🧪 Testing Strategy

### After Each Step:

1. **Backend Testing:**
   ```bash
   cd server
   npm run dev
   # Test in Postman
   ```

2. **Frontend Testing:**
   ```bash
   cd frontend
   npm start
   # Test in browser
   ```

3. **Database Check:**
   ```sql
   -- Verify data inserted correctly
   SELECT * FROM seekers.seekers_profile;
   SELECT * FROM providers.jobs;
   ```

### Integration Testing:

After completing each phase:
- Test complete user flow
- Test error scenarios
- Test edge cases
- Verify data consistency

---

## 📝 Important Notes

### Backend Patterns:
- ✅ Use existing repository pattern
- ✅ Use existing service pattern
- ✅ Use existing controller pattern
- ✅ Use existing error handling
- ✅ Use existing validation (Joi)
- ✅ Use existing authentication middleware

### Frontend Patterns:
- ✅ Use existing API service pattern
- ✅ Use existing Redux slices (if needed)
- ✅ Use existing component patterns
- ✅ Use React Hook Form for forms
- ✅ Use existing toast notifications
- ✅ Use existing ProtectedRoute

### Database:
- ✅ Always use parameterized queries
- ✅ Handle foreign key constraints
- ✅ Use transactions for multiple operations
- ✅ Update timestamps (created_at, updated_at)

---

## 🚨 Common Issues & Solutions

### Issue 1: CORS Error
**Solution:** Check `server/src/middleware/cors.ts` - ensure frontend URL is whitelisted

### Issue 2: 401 Unauthorized
**Solution:** 
- Check token in localStorage
- Verify token format (Bearer TOKEN)
- Check token expiry

### Issue 3: Database Connection
**Solution:**
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Test connection: `psql -U postgres -d postgres`

### Issue 4: TypeScript Errors
**Solution:**
- Check type definitions match backend
- Use `any` temporarily for quick testing
- Run `npm run type-check`

---

## ✅ Completion Checklist

### Phase 1: Seeker Profile
- [ ] Backend repository & model
- [ ] Backend service & controller
- [ ] Skills management
- [ ] Frontend profile page
- [ ] Education & Experience

### Phase 2: Job Posting
- [ ] Company profile backend
- [ ] Job posting backend
- [ ] Company profile frontend
- [ ] Job posting frontend

### Phase 3: Applications
- [ ] Application backend
- [ ] Job search frontend
- [ ] Application frontend

### Phase 4: Advanced
- [ ] Job alerts
- [ ] Interview scheduling
- [ ] Analytics

### Phase 5: Admin
- [ ] Job moderation
- [ ] Admin dashboard

---

## 🎯 Next Steps After Completion

1. **File Upload:** Resume upload functionality
2. **Email Notifications:** Send job alerts via email
3. **Payment Integration:** Razorpay/Stripe for subscriptions
4. **Real-time Updates:** WebSocket for notifications
5. **Advanced Search:** Elasticsearch for better job search
6. **Analytics Dashboard:** Detailed analytics for companies

---

**Happy Coding! 🚀**

Is guide ko follow karke aap step-by-step complete portal bana sakte ho. Har step ko test karte jayein taaki problems early catch ho jayein.




