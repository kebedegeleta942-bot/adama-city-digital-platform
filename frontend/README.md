# Adama City Digital Platform — Frontend

This frontend is wired for the backend API at `http://localhost:5000/api`.

## Install

```bash
npm install
npm run dev
```

For another API URL, create `.env`:

`VITE_API_URL=http://localhost:5000/api`

## Backend integration
- POST `/api/auth/login`
- GET `/api/auth/me`
- GET `/api/cases`
- GET `/api/notifications`

The access token is stored in localStorage and sent as `Authorization: Bearer ...`.

## Extraction
Extract this folder into:
`C:\Desktop_Test\adama-city-digital-platform\frontend`

Then run the commands above from that folder.
