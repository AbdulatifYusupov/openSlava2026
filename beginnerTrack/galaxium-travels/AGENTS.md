# Galaxium Travels — Project Context (`AGENTS.md`)

## Overview
Galaxium Travels is a full-stack interplanetary flight booking system with a FastAPI + FastMCP backend and a React + TypeScript + Tailwind CSS frontend.

## Architecture & Directory Map
- `booking_system_backend/` — FastAPI REST API + SQLAlchemy + SQLite (`booking.db`) + FastMCP server mounted at `/mcp`.
  - `server.py` — FastAPI routes and `@mcp.tool()` definitions.
  - `models.py` — SQLAlchemy ORM models (`User`, `Flight`, `Booking`).
  - `schemas.py` — Pydantic schemas (`FlightOut`, `BookingRequest`, `BookingOut`, `UserOut`, `ErrorResponse`).
  - `services/` — Business logic (`flight.py`, `booking.py`, `user.py`).
  - `seed.py` — Seeds initial users, flights, and bookings.
  - `tests/` — Pytest suite (`test_services.py`, `test_rest.py`).
- `booking_system_frontend/` — React + TypeScript + Vite + Tailwind CSS frontend.
  - `src/types/index.ts` — Shared TypeScript interfaces matching backend schemas.
  - `src/services/api.ts` — Axios API client (`VITE_API_URL` or `http://localhost:8080`).
  - `src/pages/` — Page components (`Home.tsx`, `Flights.tsx`, `MyBookings.tsx`).
  - `src/components/flights/` — Flight UI (`FlightCard.tsx`, `BookingAgent.tsx`).

## Styling & Design Tokens
Custom Tailwind tokens defined in `booking_system_frontend/tailwind.config.js`:
- `space-dark` (`#030712`)
- `space-blue` (`#0A1929`)
- `cosmic-purple` (`#6366F1`)
- `nebula-pink` (`#EC4899`)
- `alien-green` (`#10B981`)
- `solar-orange` (`#F59E0B`)
- `star-white` (`#F9FAFB`)

## Conventions & Constraints
1. **REST + MCP Parity**: Every new backend endpoint must have both a FastAPI REST handler AND a matching `@mcp.tool()` in `server.py`.
2. **Naming**: Use `snake_case` in Python (models, schemas, services) and `PascalCase` for TypeScript types/interfaces (`Flight`, `LayoverStop`, etc.).
3. **Database**: SQLite via SQLAlchemy (`models.py`); update `seed.py` when adding new flight fields or demo routes.
