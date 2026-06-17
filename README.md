# InTrades Estimator

Diagnosis-first job estimating MVP for skilled trades apprentices.

> A diagnosis tool that produces a price — not a pricing tool that asks questions.

## Stack
- React 18, TypeScript strict, Vite
- Zustand state management
- Supabase (PostgreSQL backend)
- Web Speech API (voice-primary input)
- pnpm

## Design System
Industrial Brutalism — IBM Plex Mono, Roboto Condensed, 3px borders, #00E676 hi-vis green, #121212 background. Zero white backgrounds. Zero border-radius.

## Setup
1. `cp .env.local.example .env.local` and fill in Supabase credentials
2. `pnpm install`
3. `pnpm run dev`

## Commands
- `pnpm run dev` — development server (port 5173)
- `pnpm run build` — production build
- `pnpm run test:run` — run tests once
- `pnpm run test` — watch mode

## Architecture
See `docs/plans/` for the full implementation plan (4,873 lines across P0-P10).

Key design decisions:
- **Assumption-as-atom**: line items are leaves under CONFIRMED assumptions only
- **No price without a confirmed assumption**: structural gate, enforced at DB level
- **Voice = confirmation**: speaking your observation IS the Paper Shield mechanic
- **Seeded Graveyard**: 10-15 curated Symptom Briefs surfaced before any pricing
- **Foresight post-mortem**: grades reasoning accuracy, not bid-vs-actual
