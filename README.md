# AthleOS — 100% AI Fitness, Nutrition, Recovery & Lifestyle Platform (Phase 1)

Built strictly from `SRS_v2_AI_Fitness_Nutrition_Lifestyle_Platform.md` for UAE/GCC athletes: **100% AI-powered 24/7 Coach (zero human trainers)**, native English LTR + Arabic RTL, offline-first lifting logger, deterministic training/nutrition/readiness engines, GCC/Halal food database, Cook vs. Order bridge, Ramadan & Fasting Mode, and Administrator Operations Console.

## Monorepo Architecture

```
athleos/
├── packages/shared/   # Deterministic training, nutrition, readiness, safety engines + EN/AR tokens & GCC seed data
├── apps/api/          # Fastify + TypeScript API, PostgreSQL+pgvector migrations, zero-config SQLite mode, AI Coach orchestration
├── apps/mobile/       # Expo React Native (iOS/Android) + Web preview (5 tabs, offline queue, RTL, Ramadan Mode)
├── apps/admin/        # Desktop Administrator Console (Exercise CMS, GCC Food DB, Safety Escalations, Pricing & Flags)
└── docker-compose.yml # PostgreSQL 16 (pgvector) + Redis 7 for production/staging parity
```

## Quick Start (Zero-Config Local Mode)

```bash
pnpm install
pnpm test              # Runs shared deterministic engine tests + Fastify E2E API tests
pnpm build             # Type-checks and builds all workspaces

# Run all 3 services in separate terminals:
pnpm dev:api           # http://localhost:4000
pnpm dev:mobile        # http://localhost:5173 (Mobile App Web Preview)
pnpm dev:admin         # http://localhost:5174 (Admin Console)
```

### Native iOS & Android (Expo)
```bash
cd apps/mobile
npx expo start         # Scan QR with Expo Go or press 'i' (iOS Simulator) / 'a' (Android Emulator)
```
HealthKit (iOS `NSHealthShareUsageDescription`) and Google Health Connect (`READ_SLEEP`, `READ_HEART_RATE`, `READ_HEART_RATE_VARIABILITY`, `READ_STEPS`) read-only permissions are pre-configured in `apps/mobile/app.json`.

### PostgreSQL + pgvector + Redis (Optional Docker Mode)
```bash
docker compose up -d   # Applies apps/api/migrations/001_initial_schema.sql automatically
```

## Seeded Demo Accounts (Development Only)

| Role | Email | Password | Locale / Profile |
| --- | --- | --- | --- |
| Athlete (UAE) | `hamza@athleos.ae` | `AthleOS123!` | English LTR · Powerbuilding · Halal + Peanut Allergy |
| Athlete (KSA) | `sara@athleos.sa` | `AthleOS123!` | Arabic RTL · Recomposition · Halal |
| Administrator | `admin@athleos.ae` | `AdminAthleOS123!` | Full Admin Console RBAC |

## Explicitly Deferred (Phases 2–6)
Direct WHOOP/Garmin/Oura OAuth, live conversational voice coaching, AI camera form/bar-path analysis, direct Talabat/Noon checkout APIs, Emergency SOS, and multi-sport coaching modules are intentionally deferred per SRS Phase 1 boundaries.
