# Adama City Digital Platform - Final Package

This package contains the working backend and a frontend rebuilt against the backend API in `backend/src/routes`.

## Backend

```bat
cd backend
npm install
copy .env.example .env
npx prisma generate
npx prisma db push
npx tsx prisma\seed.ts
npm run typecheck
npm run dev
```

Set `DATABASE_URL` and `SEED_ADMIN_PASSWORD` in `backend/.env`.

## Frontend

```bat
cd frontend
npm install
copy .env.example .env
npm run dev
```

Frontend: http://localhost:5173
Backend: http://localhost:5000

## Seed accounts

- admin@adama.local
- infrastructure.admin@adama.local
- roads.supervisor@adama.local

All use the password configured by `SEED_ADMIN_PASSWORD` when the seed runs.

## Included frontend features

- Authentication and `/auth/me`
- Role-aware navigation
- Dashboard statistics
- Case list/search/details
- Citizen case submission
- Status transitions
- Case assignment
- Comments
- Attachments
- Notifications and read-all/read actions
- User administration
- Sub-city and kebele display
- Responsive desktop/mobile layout
