# Aether Weather (Next.js 14 Full-Stack)

Production-ready weather application with authentication, immersive UI, and PostgreSQL persistence.

## Features
- JWT auth with NextAuth credentials provider and secure password hashing via bcrypt.
- Protected dashboard routes with middleware.
- Weather data from OpenWeatherMap (current + 5-day forecast).
- Geolocation search, city search, user favorites stored in PostgreSQL with Prisma.
- Glassmorphism dark UI, weather-reactive animated backgrounds, Framer Motion micro-interactions.
- API rate limiting + server-side input validation with Zod.
- Vercel-ready App Router architecture.

## Setup
1. Install deps:
   ```bash
   npm install
   ```
2. Configure env:
   ```bash
   cp .env.example .env.local
   ```
3. Run migrations / prisma generate:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```
4. Start app:
   ```bash
   npm run dev
   ```

## Architecture
- `src/app/api/*`: Auth, weather proxy, favorites CRUD, theme API.
- `src/components/auth/*`: Shared login/register form.
- `src/components/weather/*`: Dashboard cards, skeleton loader, animated UI.
- `prisma/schema.prisma`: User + favorites + NextAuth models.

## Security Notes
- Passwords are salted and hashed with `bcrypt`.
- Route-level access control via `middleware.ts` and server session checks.
- Basic per-IP request throttling on weather API endpoint.
