# Backend Integration Plan: BrilliantStartup → Scriband

## Overview
Integrate the complete patient remote diagnostics backend, schema, and dashboard functionalities from BrilliantStartup into the current Scriband project while preserving the existing web design and header templates.

## Project Analysis Summary

### BrilliantStartup Structure
**Location**: `D:\BrillientStartup`

#### Backend (NestJS + Prisma)
- **Framework**: NestJS (Node.js)
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Location**: `D:\BrillientStartup\backend`

#### Key Backend Modules:
1. **Auth** - User authentication & authorization
2. **Admin** - Admin dashboard & management
3. **Consultation** - Remote consultation requests
4. **Dashboard** - Patient & Doctor dashboard data
5. **Doctors** - Doctor management & search
6. **Records** - Medical records management
7. **Reviews** - Patient reviews & ratings
8. **Upload** - File upload (encrypted)
9. **AI** - AI pre-screening
10. **Audit** - Audit logging
11. **Notifications** - Real-time notifications
12. **Email** - Email service

#### Database Schema (Prisma)
**Key Models**:
- `User` - Base user with role-based authentication
- `UserProfile` - User personal information
- `Patient` - Patient-specific data
- `Doctor` - Doctor-specific data (license, specialization, ratings)
- `DoctorSchedule` - Doctor availability
- `Appointment` - Scheduled appointments
- `ConsultationRequest` - Remote diagnostic requests
- `ConsultationFile` - Encrypted file storage
- `ConsultationReview` - Patient reviews
- `ConsentLog` - GDPR/HIPAA consent tracking
- `AuditLog` - Complete audit trail
- `MedicalRecord` - Patient medical history
- `Prescription` - Prescriptions
- `LabResult` - Lab test results
- `Notification` - User notifications

#### Frontend (Next.js 14+)
- **Framework**: Next.js with App Router
- **UI**: Tailwind CSS + Shadcn/UI
- **Internationalization**: next-intl
- **State**: React hooks

### Current Scriband Structure
**Location**: `D:\scriband\scriband.health`

#### Framework: Astro + React Islands
- **Main**: Astro for static site
- **Dashboard**: React components (islands architecture)
- **Styling**: Tailwind CSS
- **Header**: Custom Header component with BrandLogo

#### Existing Dashboard Components:
- `DashboardLayout.tsx` - Layout with header & sidebar
- Header includes: Logo, Search, Language switcher, Notifications, Profile

## Integration Strategy

### Phase 1: Database Setup (Highest Priority)
**Goal**: Set up PostgreSQL database with Prisma schema

#### Steps:
1. **Install Prisma** in Scriband project:
   ```bash
   npm install prisma @prisma/client
   npm install -D prisma
   ```

2. **Copy Schema**:
   - Source: `D:\BrillientStartup\backend\prisma\schema.prisma`
   - Destination: `d:\scriband\scriband.health\prisma\schema.prisma`

3. **Environment Setup**:
   - Add to `.env`:
     ```
     DATABASE_URL="postgresql://user:password@localhost:5432/scriband_health"
     DIRECT_URL="postgresql://user:password@localhost:5432/scriband_health"
     ```

4. **Initialize Database**:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Seed Initial Data** (admin user, sample doctors):
   ```bash
   npx prisma db seed
   ```

### Phase 2: Backend API Routes
**Goal**: Create API routes compatible with Astro/React structure

#### Approach Options:
**Option A**: Keep NestJS backend separate (Recommended)
- Run NestJS backend on port 3001
- Frontend calls `http://localhost:3001/api/...`
- Cleaner separation of concerns
- Better for production deployment

**Option B**: Migrate to Astro API routes
- Convert NestJS controllers to Astro endpoints
- More work, tighter coupling
- All in one project

**Recommendation**: Option A - Keep NestJS backend

#### API Endpoints to Proxy:
```
/api/auth/*           - Authentication
/api/dashboard/*      - Dashboard data
/api/consultation-requests/*  - Consultations
/api/doctors/*        - Doctor management
/api/records/*        - Medical records
/api/upload/*         - File uploads
/api/notifications/*  - Notifications
```

### Phase 3: Dashboard Integration
**Goal**: Integrate patient & doctor dashboards into existing Scriband project

#### Current Dashboards in Scriband:
- `dashboard/app/[locale]/patient/*` - Patient pages
- `dashboard/app/[locale]/doctor/*` - Doctor pages
- `dashboard/app/[locale]/admin/*` - Admin pages

#### Pages to Update/Create:

**Patient Dashboard**:
1. ✅ `/patient/dashboard` - Already exists, needs data integration
2. ✅ `/patient/consultations` - Already exists
3. ✅ `/patient/consultations/new` - Already exists (needs form updates)
4. ✅ `/patient/consultations/[id]` - Already exists
5. ✅ `/patient/appointments` - Already exists
6. ✅ `/patient/doctors` - Already exists
7. ✅ `/patient/doctors/[doctorId]` - Already exists
8. ✅ `/patient/medical-records` - Already exists
9. ✅ `/patient/prescriptions` - Already exists
10. ✅ `/patient/lab-results` - Already exists
11. ✅ `/patient/settings` - Already exists
12. ✅ `/patient/profile` - Already exists

**Doctor Dashboard**:
1. ✅ `/doctor/dashboard` - Already exists, needs data integration
2. ✅ `/doctor/consultations` - Already exists
3. ✅ `/doctor/appointments` - Already exists
4. ✅ `/doctor/patients` - Already exists
5. ✅ `/doctor/diagnose` - Already exists
6. ✅ `/doctor/reviews` - Already exists
7. ✅ `/doctor/settings` - Already exists
8. `/doctor/profile` - Needs creation

**Admin Dashboard**:
1. ✅ `/admin/dashboard` - Already exists
2. ✅ `/admin/users` - Already exists
3. ✅ `/admin/doctors` - Already exists
4. ✅ `/admin/settings` - Already exists
5. `/admin/projects` - Already exists (may need removal or repurposing)

### Phase 4: API Client Library
**Goal**: Create unified API client for frontend

#### Create: `dashboard/lib/api/client.ts`
```typescript
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export async function apiRequest(endpoint: string, options = {}) {
  const token = getToken();
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }
  
  return response.json();
}
```

#### API Service Files (Already exist, need updates):
- `dashboard/lib/api/auth.ts` - Authentication
- `dashboard/lib/api/dashboard.ts` - Dashboard data
- `dashboard/lib/api/consultation.ts` - Consultation management
- `dashboard/lib/api/doctors.ts` - Doctor management

### Phase 5: Header & Navigation Preservation
**Goal**: Keep existing header design, update navigation items

#### Files to Preserve:
1. ✅ `src/components/layout/Header.tsx` - Home header (black, with nav)
2. ✅ `dashboard/components/dashboard/DashboardLayout.tsx` - Dashboard header (white, with sidebar)
3. ✅ `src/components/ui/BrandLogo.tsx` - Logo component
4. ✅ `src/components/layout/LanguageSwitcher.tsx` - Language switcher
5. ✅ `dashboard/components/dashboard/NotificationBell.tsx` - Notifications

#### Navigation Updates Needed:
**Patient Navigation** (in DashboardLayout):
```typescript
const patientNav = [
  { label: 'Care', items: [
    { label: 'Dashboard', href: '/patient/dashboard', icon: LayoutDashboard },
    { label: 'Appointments', href: '/patient/appointments', icon: Calendar },
    { label: 'Consultations', href: '/patient/consultations', icon: Video },
    { label: 'My Doctors', href: '/patient/doctors', icon: Users },
  ]},
  { label: 'Records', items: [
    { label: 'Medical Records', href: '/patient/medical-records', icon: FileText },
    { label: 'Prescriptions', href: '/patient/prescriptions', icon: Pill },
    { label: 'Lab Results', href: '/patient/lab-results', icon: FlaskConical },
    { label: 'Settings', href: '/patient/settings', icon: Settings },
  ]},
];
```

**Doctor Navigation** (in DashboardLayout):
```typescript
const doctorNav = [
  { label: 'Practice', items: [
    { label: 'Dashboard', href: '/doctor/dashboard', icon: LayoutDashboard },
    { label: 'My Patients', href: '/doctor/patients', icon: Users },
    { label: 'Appointments', href: '/doctor/appointments', icon: Calendar },
    { label: 'Consultations', href: '/doctor/consultations', icon: MessageSquare },
    { label: 'Diagnose', href: '/doctor/diagnose', icon: Stethoscope },
  ]},
  { label: 'Account', items: [
    { label: 'Reviews', href: '/doctor/reviews', icon: Star },
    { label: 'Settings', href: '/doctor/settings', icon: Settings },
  ]},
];
```

### Phase 6: File Upload & Encryption
**Goal**: Integrate encrypted file upload for medical documents

#### Components Needed:
1. **FileUpload Component** - Drag & drop uploader
2. **Encryption Service** - AES-256 encryption
3. **R2/S3 Integration** - Cloudflare R2 storage

#### Files to Create/Update:
- `dashboard/components/ui/FileUpload.tsx`
- `dashboard/lib/encryption.ts`
- `dashboard/lib/storage.ts`

### Phase 7: Real-time Features
**Goal**: Add real-time notifications and updates

#### Technologies:
- **WebSocket** or **Server-Sent Events (SSE)**
- **Notification Bell** - Already exists, needs data connection

#### Implementation:
- Backend: Socket.IO or native WebSocket
- Frontend: UseEffect hook for polling or WebSocket connection

## File Structure After Integration

```
d:\scriband\scriband.health\
├── prisma/
│   ├── schema.prisma          # ✅ Copy from BrilliantStartup
│   ├── migrations/            # Generated
│   └── seed.ts                # Create seed data
├── backend/                   # 🆕 Optional: Copy entire backend
│   ├── src/
│   ├── prisma/
│   └── package.json
├── dashboard/
│   ├── app/[locale]/
│   │   ├── patient/          # ✅ Update with data integration
│   │   ├── doctor/           # ✅ Update with data integration
│   │   └── admin/            # ✅ Update with data integration
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── DashboardLayout.tsx  # ✅ Preserve, update nav
│   │   │   ├── NotificationBell.tsx # ✅ Preserve
│   │   │   └── PlatformPolicyGate.tsx # ✅ Preserve
│   │   └── ui/
│   │       └── FileUpload.tsx       # 🆕 Create
│   └── lib/
│       ├── api/
│       │   ├── client.ts      # 🆕 Create base API client
│       │   ├── auth.ts        # ✅ Update
│       │   ├── dashboard.ts   # ✅ Update
│       │   ├── consultation.ts # ✅ Update
│       │   └── doctors.ts     # ✅ Update
│       ├── encryption.ts      # 🆕 Create
│       └── storage.ts         # 🆕 Create
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx    # ✅ Preserve (home header)
│   │   │   ├── Footer.tsx    # ✅ Preserve
│   │   │   └── LanguageSwitcher.tsx # ✅ Preserve
│   │   └── ui/
│   │       └── BrandLogo.tsx  # ✅ Preserve
│   └── styles/
│       ├── global.css         # ✅ Preserve
│       └── admin.css          # ✅ Preserve
├── .env                       # ✅ Add DATABASE_URL
├── package.json               # ✅ Update dependencies
└── astro.config.mjs           # ✅ Preserve
```

## Implementation Checklist

### Database & Backend
- [ ] Copy Prisma schema from BrilliantStartup
- [ ] Set up PostgreSQL database
- [ ] Run Prisma migrations
- [ ] Seed initial data (admin, sample doctors)
- [ ] Copy NestJS backend to `backend/` folder (Optional)
- [ ] Start backend server on port 3001
- [ ] Test API endpoints with Postman/Insomnia

### API Integration
- [ ] Create `dashboard/lib/api/client.ts` base client
- [ ] Update `dashboard/lib/api/auth.ts` to call backend
- [ ] Update `dashboard/lib/api/dashboard.ts` for patient/doctor dashboards
- [ ] Update `dashboard/lib/api/consultation.ts` for consultations
- [ ] Update `dashboard/lib/api/doctors.ts` for doctor management
- [ ] Create proxy routes in Astro if needed

### Dashboard Pages
- [ ] Update `/patient/dashboard` with real data
- [ ] Update `/patient/consultations` with real data
- [ ] Update `/patient/consultations/[id]` with real data
- [ ] Update `/doctor/dashboard` with real data
- [ ] Update `/doctor/consultations` with real data
- [ ] Update `/admin/dashboard` with real data

### Navigation & Header
- [ ] ✅ Verify Header.tsx (home) is preserved
- [ ] ✅ Verify DashboardLayout.tsx header is preserved
- [ ] ✅ Verify BrandLogo.tsx is preserved
- [ ] Update navigation items in DashboardLayout (patient, doctor, admin)
- [ ] Test mobile menu functionality
- [ ] Test language switcher
- [ ] Test notification bell with real data

### File Upload & Encryption
- [ ] Create FileUpload component
- [ ] Implement AES-256 encryption service
- [ ] Set up Cloudflare R2 or S3 storage
- [ ] Test encrypted file upload/download
- [ ] Add file management UI in consultation pages

### Authentication & Authorization
- [ ] Update login flow to use backend API
- [ ] Update register flow to use backend API
- [ ] Implement JWT token management
- [ ] Add role-based route protection
- [ ] Test patient, doctor, and admin access

### Testing
- [ ] Test patient dashboard end-to-end
- [ ] Test doctor dashboard end-to-end
- [ ] Test admin dashboard end-to-end
- [ ] Test consultation request flow
- [ ] Test file upload/download
- [ ] Test notifications
- [ ] Test mobile responsiveness
- [ ] Test cross-browser compatibility

## Environment Variables

### Add to `.env`:
```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/scriband_health"
DIRECT_URL="postgresql://user:password@localhost:5432/scriband_health"

# API
NEXT_PUBLIC_API_URL="http://localhost:3001/api"
API_PORT=3001

# JWT
JWT_SECRET="your-secret-key-here-min-32-chars"
JWT_EXPIRES_IN="7d"

# File Storage (Cloudflare R2 or AWS S3)
R2_ACCOUNT_ID="your-account-id"
R2_ACCESS_KEY_ID="your-access-key"
R2_SECRET_ACCESS_KEY="your-secret"
R2_BUCKET_NAME="scriband-files"
R2_PUBLIC_URL="https://files.scriband.health"

# Encryption
ENCRYPTION_KEY="your-aes-256-key-32-bytes-here"

# Email (for notifications)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="noreply@scriband.health"
SMTP_PASS="your-password"
SMTP_FROM="Scriband Health <noreply@scriband.health>"
```

## Dependencies to Install

```bash
# Prisma & Database
npm install prisma @prisma/client
npm install -D prisma

# API Client
npm install axios swr

# Encryption
npm install crypto-js

# File Upload
npm install react-dropzone

# Notifications
npm install socket.io-client

# Date handling
npm install date-fns
```

## Next Steps

1. **Review this plan** with the team
2. **Backup current project** before integration
3. **Set up database** and test connection
4. **Copy backend** and test API endpoints
5. **Update one dashboard** (patient) as proof of concept
6. **Iterate** and complete remaining dashboards
7. **Test thoroughly** before deployment

## Notes

- **Preserve all existing design** (header, footer, branding)
- **Keep admin template styling** (black header, teal accents)
- **Maintain responsive design** for mobile
- **Ensure GDPR/HIPAA compliance** with consent logging
- **Implement audit trail** for all critical actions
- **Add error handling** and loading states throughout

