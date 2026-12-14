# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Personal Trainer Management System (Final Year Project): trainers manage clients, training slots, bookings, session packages and progress records; clients book slots and view packages, progress and trophies. Monorepo with three independent parts:

- `backend/` — Java 21, Spring Boot 3.5, Spring Security + JWT (jjwt), Spring Data JPA, MySQL 8, Lombok, Maven wrapper.
- `frontend/` — Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, Recharts, pnpm.
- `performance-tests/` — k6 smoke tests for the booking endpoints.

Production: frontend on GitHub Pages (https://www.mytrainerhubapp.com), backend on AWS EC2 behind Nginx (https://api.mytrainerhubapp.com, Spring Boot on port 8080, run by systemd, MySQL on the same host). Demo trainer login: `trainer@example.com` / `password123`.

## Commands

### Backend (run from `backend/`)

```bash
SPRING_PROFILES_ACTIVE=local ./mvnw spring-boot:run   # run locally on :8080
./mvnw test                                           # run tests
./mvnw test -Dtest=PersonalTrainerBackendApplicationTests   # single test class
./mvnw -DskipTests package                            # build jar (target/*.jar)
curl http://localhost:8080/actuator/health            # health check
```

`application.properties` reads everything from env vars: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` (required), plus `PORT`, `JPA_DDL_AUTO` (default `none`), `JPA_SHOW_SQL`, `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS`. For local dev these live in `backend/config/application-local.properties` (gitignored, picked up by the `local` profile). There are no DB migrations — schema is managed by Hibernate `ddl-auto` (`update` for fresh deployments). The only test is a `@SpringBootTest` context-load test, which needs a reachable database.

### Frontend (run from `frontend/`)

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build
pnpm lint     # ESLint (eslint-config-next)
```

There is no frontend test suite. API base URL comes from `NEXT_PUBLIC_API_BASE_URL` (defaults to `http://localhost:8080`). Setting `GITHUB_PAGES=true` switches `next.config.ts` to static export (`output: "export"`, `trailingSlash`, unoptimized images) — so pages must stay compatible with static export (no server-side data fetching, API routes, or dynamic server rendering).

### Performance tests (run from repo root; backend must be running)

```bash
./performance-tests/run-all.sh                                    # all booking smoke tests
k6 run -e BASE_URL=http://localhost:8080 performance-tests/smoke/client/bookings-post.js   # one test
```

Tests create disposable `k6-*` users/records via helpers in `performance-tests/helpers/`. Do not run them against production.

## Architecture

### Backend

Package-by-feature under `com.brad.personaltrainer`: `auth`, `user`, `booking`, `clientpackage`, `progress`, `trainerclient`, `trophy`, `config`, `controller` (health/test). Each feature has entity, repository, service, request/response DTOs, and **separate controllers per role** (e.g. `TrainerBookingController` vs `BookingController`, `ProgressRecordTrainerController` vs `ProgressRecordClientController`).

- **Auth/roles:** `JwtAuthenticationFilter` reads `Authorization: Bearer <token>`, loads the `User` by email (JWT subject), and sets authority `ROLE_<UserRole>`. The authenticated principal is the `User` entity itself, so controllers take an `Authentication` parameter and cast `(User) authentication.getPrincipal()`.
- **Authorization is URL-based** in `config/SecurityConfig.java`: `/api/trainer/**` requires TRAINER, `/api/client/**` requires CLIENT; `/api/auth/register`, `/api/auth/login`, `/api/health`, `/actuator/health` are public. New endpoints should follow the `/api/trainer/...` or `/api/client/...` prefix convention. Services additionally check ownership (e.g. a trainer may only act on their own bookings) and throw `ResponseStatusException` for errors.
- **CORS:** allowed origins are hardcoded localhost:3000/3001 + the GitHub Pages origin, plus `FRONTEND_URL` and comma-separated `CORS_ALLOWED_ORIGINS`.
- **Booking state machine** (`BookingService`): creating a booking needs an `AVAILABLE` `TrainingSlot` → booking `PENDING`, slot `BOOKED`. Trainer confirms (`CONFIRMED`) or rejects (`REJECTED`, slot back to `AVAILABLE`); client may cancel `PENDING`/`CONFIRMED` (slot back to `AVAILABLE`). Completing a confirmed booking decrements `remainingSessions` on the client's oldest `ClientPackage` with sessions left (fails if none) and then awards milestone trophies (1/5/10… completed sessions) — cross-feature side effects live in `BookingService`.

### Frontend

- App Router pages under `src/app/`, split into role areas `trainer/*` and `client/*` (each with its own `layout.tsx` nav), plus `login`, `register`, `dashboard`, `unauthorized`. All pages are client components.
- **Auth:** `src/context/AuthContext.tsx` (`AuthProvider` / `useAuth()`) stores the JWT in `localStorage` under `authToken`, validates it via `GET /api/auth/me` on load, and exposes `currentUser`, `token`, `logout`. Login redirects to `/trainer/dashboard` or `/client/dashboard` by role. Role gating is done in pages, not middleware (static export has none).
- **API layer:** plain `fetch` wrappers in `src/lib/api/` (`auth.ts`, `bookings.ts`, `api.ts` for clients/packages/progress/trophies); each function takes the token and builds `Authorization` headers. Shared types in `src/types/` and inline in `api.ts`.
- Reusable UI in `src/components/ui/` and dashboard chrome in `src/components/dashboard/`.

### Deployment

- `.github/workflows/deploy-frontend-pages.yml` builds the frontend with `GITHUB_PAGES=true` and `NEXT_PUBLIC_API_BASE_URL=https://api.mytrainerhubapp.com` on pushes to `main` touching `frontend/**`, and deploys `frontend/out` to GitHub Pages. Changing the backend URL means editing this workflow.
- Backend deployment is manual on EC2 (not in CI). `backend/Dockerfile` and `backend/DEPLOYMENT.md` describe an older Railway/Render Docker path.
