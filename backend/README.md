# Gym App Backend (Node.js + Express + PostgreSQL/Prisma)

Production-ready backend for a Gym app with JWT auth, profile management, dashboard, workouts, referral code support, and analytics.

## 1) Quick Start

```bash
cd backend
npm install
cp .env.example .env
```

Update `.env` values, then run:

```bash
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

Server starts at: `http://localhost:5000`

Health check: `GET /health`

---

## 2) Tech Stack

- Node.js + Express
- PostgreSQL + Prisma ORM
- JWT authentication
- dotenv for environment management
- MVC-style modular structure

---

## 3) Project Structure

```text
backend/
  prisma/
    schema.prisma
  src/
    app.js
    server.js
    config/
      db.js
    controllers/
      authController.js
      userController.js
      workoutController.js
    middleware/
      authMiddleware.js
      errorMiddleware.js
    models/
    routes/
      authRoutes.js
      userRoutes.js
      workoutRoutes.js
    services/
      authService.js
      dashboardService.js
    utils/
      appError.js
      generateToken.js
      generateReferralCode.js
  .env.example
  package.json
```

---

## 4) Environment Variables

Use `.env.example` as reference:

- `PORT`
- `NODE_ENV`
- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`

---

## 5) API Routes

### Auth
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`

### User
- `GET /api/user/profile` (protected)
- `PUT /api/user/profile` (protected)
- `GET /api/user/dashboard` (protected)

### Workouts
- `POST /api/workouts` (protected)
- `GET /api/workouts` (protected)
- `PUT /api/workouts/:id` (protected)
- `DELETE /api/workouts/:id` (protected)

---

## 6) Postman Testing Examples

### Signup
`POST /api/auth/signup`

```json
{
  "email": "john@example.com",
  "password": "Pass@12345",
  "referralCode": "ABCDE-123456"
}
```

### Login
`POST /api/auth/login`

```json
{
  "email": "john@example.com",
  "password": "Pass@12345"
}
```

### Create/Update Profile
`PUT /api/user/profile` (Authorization: `Bearer <token>`)

```json
{
  "name": "John Doe",
  "age": 29,
  "weight": 76.5,
  "height": 178,
  "fitness_goal": "Build muscle"
}
```

### Create Workout
`POST /api/workouts` (Authorization: `Bearer <token>`)

```json
{
  "type": "Running",
  "duration": 45,
  "calories": 400,
  "date": "2026-03-30T08:00:00.000Z"
}
```

### Get Dashboard
`GET /api/user/dashboard` (Authorization: `Bearer <token>`)

Returns profile + recent workouts + analytics (`totalWorkouts`, `totalCalories`, `totalMinutes`).

### Forgot Password
`POST /api/auth/forgot-password`

```json
{
  "email": "john@example.com"
}
```

### Reset Password
`POST /api/auth/reset-password`

```json
{
  "token": "<token-from-forgot-password>",
  "newPassword": "NewPass@12345"
}
```

---

## 7) Flutter Integration Notes

- Base URL for emulator/device can be configured in Flutter API service.
- Send `Authorization: Bearer <JWT>` for protected endpoints.
- JSON responses are consistent: `status`, `message` (when applicable), `data`.
