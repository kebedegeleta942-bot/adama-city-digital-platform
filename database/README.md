# Database setup

Create PostgreSQL database `adama_city_db`, then from `backend` run:

```bat
npx prisma db push
npx tsx prisma\seed.ts
```

The canonical schema and seed are also kept in `backend/prisma/`.
