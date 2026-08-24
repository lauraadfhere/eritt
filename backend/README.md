# BILLIANT Healthcare Backend API

NestJS-based backend for the BILLIANT Healthcare Platform.

## Technology Stack

- **Framework**: NestJS
- **Database**: PostgreSQL with Prisma ORM
- **Caching**: Redis (ioredis)
- **Authentication**: JWT with Passport
- **API Documentation**: Swagger/OpenAPI
- **File Storage**: AWS SDK (configured for Cloudflare R2)

## Setup Instructions

### 1. Install Dependencies

```bash
yarn install
```

### 2. Configure Environment

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and configure:
- Database connection (PostgreSQL)
- Redis connection
- JWT secret
- Cloudflare R2 credentials
- Frontend URL for CORS

### 3. Database Setup

Run Prisma migrations:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 4. Start Development Server

```bash
yarn start:dev
```

The API will be available at `http://localhost:3001`

API Documentation: `http://localhost:3001/api/docs`

## Database Schema

The Prisma schema includes:

- **Users & Authentication**: User accounts with role-based access
- **Patients**: Patient profiles, medical history, allergies
- **Doctors**: Doctor profiles, qualifications, schedules, ratings
- **Appointments**: Booking system with video/voice/chat/in-person options
- **Medical Records**: Diagnoses, treatments, attachments
- **Prescriptions**: Digital prescriptions with medication details
- **Laboratory**: Lab test results and reports

## API Endpoints (Planned)

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - User login
- `POST /auth/refresh` - Refresh access token

### Patients
- `GET /patients/profile` - Get patient profile
- `PUT /patients/profile` - Update patient profile
- `GET /patients/medical-records` - Get medical history

### Doctors
- `GET /doctors` - List all verified doctors
- `GET /doctors/:id` - Get doctor details
- `GET /doctors/:id/schedule` - Get doctor's schedule
- `POST /doctors/register` - Register as doctor

### Appointments
- `POST /appointments` - Book appointment
- `GET /appointments` - List user appointments
- `PUT /appointments/:id` - Update appointment
- `DELETE /appointments/:id` - Cancel appointment

### Prescriptions
- `GET /prescriptions` - List prescriptions
- `POST /prescriptions` - Create prescription (doctors only)

### Lab Results
- `GET /lab-results` - List lab results
- `POST /lab-results` - Upload lab results

## Development Commands

```bash
# Development
yarn start:dev

# Production build
yarn build
yarn start:prod

# Linting
yarn lint

# Testing
yarn test
yarn test:e2e

# Prisma
npx prisma studio          # Open Prisma Studio
npx prisma migrate dev     # Create and apply migration
npx prisma generate        # Generate Prisma Client
```

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Request throttling/rate limiting
- CORS configuration
- Input validation with class-validator
- SQL injection prevention (Prisma ORM)

## Next Steps

1. Implement authentication module
2. Create patient and doctor modules
3. Build appointment booking system
4. Add file upload for medical documents (R2)
5. Implement real-time features (WebSocket)
6. Add email notifications
7. Integrate payment gateway
