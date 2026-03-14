# TutorConnect - Tutoring Marketplace Platform

## Overview

A full-stack tutoring marketplace platform connecting parents with verified tutors. Built as a pnpm workspace monorepo using TypeScript with React frontend and Express backend.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/tutorconnect)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Auth**: JWT (jsonwebtoken), SHA-256 password hashing
- **Build**: esbuild (CJS bundle for server), Vite (frontend)

## User Roles

- **Admin**: admin@tutorconnect.com / admin123
- **Parent**: priya@example.com / parent123
- **Tutor**: arjun@example.com / tutor123

## Features

- Smart tutor search with filters (subject, location, class level, experience, budget, teaching mode)
- Tutor recommendation engine with match badges (Best Match, Top Rated, Nearby, Highly Experienced)
- Three-role system: Admin, Tutor, Parent
- Tutor profiles with demo videos, ratings, and reviews
- Request/booking flow with status tracking (pending/accepted/rejected/completed)
- Chat system (activated after request is accepted)
- Tutor verification workflow (admin can approve/reject)
- Admin dashboard with analytics

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   │   └── src/
│   │       ├── lib/auth.ts            # JWT auth + middleware
│   │       └── routes/
│   │           ├── auth.ts            # Login/register
│   │           ├── tutors.ts          # Tutor profiles + search
│   │           ├── subjects.ts        # Subjects management
│   │           ├── recommendations.ts # Recommendation engine
│   │           ├── requests.ts        # Tutor requests
│   │           ├── reviews.ts         # Reviews and ratings
│   │           ├── messages.ts        # Chat system
│   │           └── admin.ts           # Admin operations
│   └── tutorconnect/       # React + Vite frontend
│       └── src/
│           ├── pages/
│           │   ├── home.tsx           # Landing page
│           │   ├── search.tsx         # Tutor search
│           │   ├── profile.tsx        # Tutor profile
│           │   ├── auth/              # Login/Register
│           │   └── dashboard/         # Parent/Tutor/Admin dashboards
│           └── components/
│               ├── layout/            # Navbar, Footer
│               └── tutor-card.tsx     # Reusable tutor card
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/
│       └── src/schema/
│           ├── users.ts               # Users table
│           ├── tutors.ts              # Tutor profiles table
│           ├── subjects.ts            # Subjects table
│           ├── requests.ts            # Tutor requests table
│           ├── reviews.ts             # Reviews table
│           ├── messages.ts            # Conversations + messages tables
│           └── saved_tutors.ts        # Saved tutors table
└── scripts/
    └── src/seed.ts         # Database seed script
```

## Key Commands

- `pnpm --filter @workspace/api-server run dev` - start API server
- `pnpm --filter @workspace/tutorconnect run dev` - start frontend
- `pnpm --filter @workspace/db run push` - push schema to database
- `pnpm --filter @workspace/scripts run seed` - seed the database
- `pnpm --filter @workspace/api-spec run codegen` - regenerate API client + Zod schemas

## API Endpoints

All routes prefixed with `/api`:

- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- `GET /subjects`
- `GET /tutors` (search with filters), `GET/POST/PUT /tutors/profile`, `GET /tutors/:id`
- `GET /recommendations`
- `GET/POST /requests`, `PUT /requests/:id/status`
- `GET/POST /reviews`
- `GET /messages/:conversationId`, `POST /messages`, `GET /conversations`
- `GET /admin/stats`, `GET /admin/tutors`, `PUT /admin/tutors/:id/verify`, `GET /admin/users`, `GET /admin/reviews`

## Auth

JWT token stored in `localStorage` as `authToken`. Sent as `Authorization: Bearer <token>` header.
