# Appointment Booking — React + Vite

A React app bootstrapped with Vite. Uses React Router, Bootstrap, Tailwind, and other UI libraries.

## Quick Start

```bash
# Install dependencies (preferred for CI/repeatable installs)
npm ci

# Start the dev server (default port 5173)
npm run dev

# Start the backend API (default port 4000)
npm run dev:api
```

Open http://localhost:5173.

## Scripts

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview the production build locally
npm run preview

# Lint source files
npm run lint

# Generate Prisma client
npm run prisma:generate

# Create/apply local PostgreSQL migration
npm run prisma:migrate -- --name init_search

# Seed hospitals, doctors, and schedules
npm run prisma:seed
```

## Environment Variables (VITE_*)

Vite only exposes variables prefixed with `VITE_` to your client code. Create a `.env.local` for local overrides:

```bash
# .env.local
VITE_API_BASE_URL=https://api.example.com
VITE_SEARCH_API_BASE_URL=http://localhost:4000
VITE_GOOGLE_MAPS_API_KEY=your-google-maps-key
VITE_GOOGLE_CLIENT_ID=your-client-id
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/appointment_search?schema=public
REDIS_URL=redis://localhost:6379
```

Use in code as `import.meta.env.VITE_API_BASE_URL`.

Common files Vite reads automatically (in this order): `.env`, `.env.local`, `.env.development`, `.env.production`.

## Project Structure

```
appointment-booking/
├─ src/
│  ├─ components/
│  ├─ pages/
│  ├─ assets/
│  ├─ main.jsx
│  └─ App.jsx
├─ index.html
├─ vite.config.js
├─ package.json
└─ README.md
```

## Troubleshooting (Port 5173)

- Error: address already in use or server fails to start — Vite uses `strictPort: true` and defaults to port `5173`.
  - Option 1: Free the port (stop the other process using 5173).
  - Option 2: Run on a different port:

```bash
npm run dev -- --port 5174
```

## Contribution

```bash
# 1) Install dependencies
npm ci

# 2) Run locally and iterate
npm run dev

# 3) Lint before pushing
npm run lint
```

- Keep PRs small and focused; include a short summary of changes.
- Avoid committing generated artifacts (e.g., `dist/`) or `node_modules`.
- Follow existing code style and patterns. If changing APIs or behavior, update docs accordingly.
