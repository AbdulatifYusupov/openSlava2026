# Global Indices Finance Dashboard

Built for **OpenSlava 2026 — Intermediate Track (Lab I1)**.

## Features
- **Server-Side Yahoo Finance Proxy** (`server/index.js`) — avoids browser CORS restrictions and normalizes quotes and historical series.
- **5 Global Indices** (`^STOXX50E`, `^GDAXI`, `^N225`, `^DJI`, `URTH`) configured in `src/config/indices.ts`.
- **Three Dashboard Views**:
  - Current Day market summary (`1d`)
  - Last 7 Days normalized comparison (`7d`)
  - Last Quarter comparison (`3mo`)
- **User-Selected Ticker Chart** (`src/components/CustomTickerSection.tsx`) with loading and error states.
- **Quality Gate**: ESLint, TypeScript type-checking, Vitest + React Testing Library + MSW integration tests, and Vite production build.

## Commands

```bash
npm install
npm run dev       # Starts Express proxy (:3001) and Vite client (:5173)
npm run validate  # Runs lint, typecheck, test, and build
```
