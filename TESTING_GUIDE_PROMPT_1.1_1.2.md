# 🧪 Testing Guide - Prompt 1.1 & 1.2

## ✅ Kya Complete Hua Hai

### Prompt 1.1: Backend Repository & Model
1. ✅ `server/src/types/seekers.ts` - TypeScript interfaces
2. ✅ `server/src/models/SeekerProfile.ts` - Database transformation layer
3. ✅ `server/src/repositories/seekerProfileRepository.ts` - Database operations

### Prompt 1.2: Backend Service & Controller
1. ✅ `server/src/services/seekerProfileService.ts` - Business logic with profile strength calculation
2. ✅ `server/src/controllers/seekerProfileController.ts` - API endpoints
3. ✅ `server/src/routes/seekers.ts` - Route definitions
4. ✅ `server/src/app.ts` - Route registration

---

## 🚀 Kaise Test Karein

### Step 1: Database Setup (Pehle se karna hai)

```bash
# PostgreSQL me schema create karein (agar nahi kiya hai)
psql -U postgres -d postgres -f server/scripts/database/create-job-seekers-providers-schema.sql
```

### Step 2: Backend Server Start Karein

```bash
cd server
npm run dev
```

**Expected Output:**
```
Server running on port 3000
Database connected successfully
```

### Step 3: Postman/API Testing

#### 3.1: Pehle Login Karein (Token chahiye)

**Request:**
```
POST http://localhost:3000/api/users/login
Content-Type: application/json

{
  "identifier": "your_username_or_email",
  "password": "your_password"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGci...",
    "refreshToken": "eyJhbGci..."
  },
  "message": "Login successful"
}
```

**Important:** `accessToken` ko save karein - isko next requests mein use karenge!

---

#### 3.2: Seeker Profile Create Karein

**Request:**
```
POST http://localhost:3000/api/seekers/profile
Authorization: Bearer YOUR_ACCESS_TOKEN_HERE
Content-Type: application/json

{
  "expectedSalaryMin": 50000,
  "expectedSalaryMax": 80000,
  "currency": "INR",
  "currentLocation": "Mumbai",
  "preferredLocations": ["Mumbai", "Pune", "Bangalore"],
  "willingToRelocate": true,
  "remotePreference": "hybrid",
  "noticePeriodDays": 30,
  "linkedinUrl": "https://linkedin.com/in/yourprofile",
  "portfolioUrl": "https://yourportfolio.com",
  "githubUrl": "https://github.com/yourusername",
  "availabilityStatus": "actively_looking"
}
```

**Expected Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-here",
    "userId": "user-uuid",
    "expectedSalaryMin": 50000,
    "expectedSalaryMax": 80000,
    "currency": "INR",
    "currentLocation": "Mumbai",
    "preferredLocations": ["Mumbai", "Pune", "Bangalore"],
    "willingToRelocate": true,
    "remotePreference": "hybrid",
    "noticePeriodDays": 30,
    "profileStrength": 30,
    "linkedinUrl": "https://linkedin.com/in/yourprofile",
    "portfolioUrl": "https://yourportfolio.com",
    "githubUrl": "https://github.com/yourusername",
    "availabilityStatus": "actively_looking",
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-15T10:00:00.000Z"
  },
  "message": "Seeker profile created successfully"
}
```

**Check:**
- ✅ Status code: 201
- ✅ `profileStrength` field present (0-100)
- ✅ All fields saved correctly

---

#### 3.3: Seeker Profile Get Karein

**Request:**
```
GET http://localhost:3000/api/seekers/profile
Authorization: Bearer YOUR_ACCESS_TOKEN_HERE
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-here",
    "userId": "user-uuid",
    "expectedSalaryMin": 50000,
    "expectedSalaryMax": 80000,
    "currency": "INR",
    "currentLocation": "Mumbai",
    "preferredLocations": ["Mumbai", "Pune", "Bangalore"],
    "willingToRelocate": true,
    "remotePreference": "hybrid",
    "noticePeriodDays": 30,
    "profileStrength": 30,
    "linkedinUrl": "https://linkedin.com/in/yourprofile",
    "portfolioUrl": "https://yourportfolio.com",
    "githubUrl": "https://github.com/yourusername",
    "availabilityStatus": "actively_looking",
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-15T10:00:00.000Z"
  },
  "message": "Profile retrieved successfully"
}
```

**Check:**
- ✅ Status code: 200
- ✅ Profile data mil raha hai
- ✅ Profile strength calculated hai

---

#### 3.4: Seeker Profile Update Karein

**Request:**
```
PUT http://localhost:3000/api/seekers/profile
Authorization: Bearer YOUR_ACCESS_TOKEN_HERE
Content-Type: application/json

{
  "expectedSalaryMin": 60000,
  "expectedSalaryMax": 90000,
  "currentLocation": "Delhi",
  "remotePreference": "yes"
}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-here",
    "userId": "user-uuid",
    "expectedSalaryMin": 60000,
    "expectedSalaryMax": 90000,
    "currentLocation": "Delhi",
    "remotePreference": "yes",
    "profileStrength": 30,
    ...
  },
  "message": "Profile updated successfully"
}
```

**Check:**
- ✅ Status code: 200
- ✅ Updated fields reflect ho rahe hain
- ✅ Profile strength recalculate ho raha hai (agar relevant fields update hue)

---

#### 3.5: Error Cases Test Karein

**Test 1: Duplicate Profile Create (Should Fail)**
```
POST http://localhost:3000/api/seekers/profile
Authorization: Bearer YOUR_ACCESS_TOKEN_HERE
Content-Type: application/json

{
  "expectedSalaryMin": 50000
}
```

**Expected Response (409 Conflict):**
```json
{
  "success": false,
  "data": null,
  "message": "Seeker profile already exists"
}
```

**Test 2: Profile Get Without Creating (Should Fail)**
```
# New user se login karein (jiska profile nahi hai)
GET http://localhost:3000/api/seekers/profile
Authorization: Bearer NEW_USER_TOKEN
```

**Expected Response (404 Not Found):**
```json
{
  "success": false,
  "data": null,
  "message": "Seeker profile not found"
}
```

**Test 3: Without Authentication (Should Fail)**
```
GET http://localhost:3000/api/seekers/profile
# No Authorization header
```

**Expected Response (401 Unauthorized):**
```json
{
  "success": false,
  "data": null,
  "message": "Access token is required"
}
```

---

## 📊 Profile Strength Calculation Test

Profile strength automatically calculate hota hai based on:

| Feature | Points | Max |
|---------|--------|-----|
| Resume uploaded | +20 | 20 |
| Skills (per skill) | +5 | 15 (max 3 skills) |
| Education (at least 1) | +15 | 15 |
| Experience (at least 1) | +20 | 20 |
| Expected salary set | +10 | 10 |
| Location set | +10 | 10 |
| LinkedIn/Portfolio/Github (any one) | +10 | 10 |
| **Total** | | **100** |

**Test Steps:**
1. Create profile with only location → Strength should be 10
2. Add expected salary → Strength should be 20
3. Add LinkedIn URL → Strength should be 30
4. (Later) Add skills → Strength will increase

---

## 🗄️ Database Verification

### PostgreSQL me directly check karein:

```sql
-- Connect to database
psql -U postgres -d postgres

-- Check if profile created
SELECT * FROM seekers.seekers_profile WHERE user_id = 'your-user-uuid';

-- Check profile strength
SELECT user_id, profile_strength, current_location, expected_salary_min 
FROM seekers.seekers_profile;

-- Check all fields
SELECT 
  id,
  user_id,
  expected_salary_min,
  expected_salary_max,
  current_location,
  preferred_locations,
  remote_preference,
  profile_strength,
  created_at,
  updated_at
FROM seekers.seekers_profile;
```

---

## 🐛 Common Issues & Solutions

### Issue 1: "Seeker profile not found"
**Solution:** Pehle profile create karein using POST /api/seekers/profile

### Issue 2: "User not authenticated"
**Solution:** 
- Login karein aur accessToken lein
- Authorization header mein add karein: `Bearer <token>`

### Issue 3: "Seeker profile already exists"
**Solution:** Profile already hai, use GET /api/seekers/profile se fetch karein ya PUT se update karein

### Issue 4: Database connection error
**Solution:**
- PostgreSQL running hai check karein
- `.env` file mein DATABASE_URL correct hai check karein
- Schema create kiya hai verify karein

### Issue 5: 500 Internal Server Error
**Solution:**
- Server logs check karein: `server/logs/error.log`
- Database schema verify karein
- TypeScript compile errors check karein: `npm run build`

---

## ✅ Success Checklist

- [ ] Backend server start ho raha hai
- [ ] Login successful (token mil raha hai)
- [ ] Profile create ho raha hai (201 status)
- [ ] Profile get ho raha hai (200 status)
- [ ] Profile update ho raha hai (200 status)
- [ ] Profile strength calculate ho raha hai
- [ ] Error cases properly handle ho rahe hain
- [ ] Database mein data save ho raha hai

---

## 📝 Next Steps

Jab sab test pass ho jaye, tab **Prompt 1.3** (Skills Management) par move karein!

**Happy Testing! 🚀**




