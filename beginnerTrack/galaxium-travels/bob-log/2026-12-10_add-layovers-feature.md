# 2026-12-10 — Complete Lab B2 (AGENTS.md + Flights with Layovers)

- Created `AGENTS.md` in `galaxium-travels/` documenting architecture, Tailwind tokens, and REST + MCP parity rules.
- Added `LayoverStop` schema and `layovers` column to `Flight`, 10% per-layover price surcharge, `GET /flights/{flight_id}`, and matching `get_flight_route` MCP tool.
- Updated `FlightCard.tsx`, `types/index.ts`, and `services/api.ts` to display layover stops inline and show the surcharge badge.
