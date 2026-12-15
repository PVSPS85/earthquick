# EarthQuick 3.0 – Earthquake Intelligence & Preparedness Platform

EarthQuick is a full-stack geospatial earthquake exploration, analytics, and safety preparedness platform backed by Supabase PostgreSQL and official USGS earthquake catalog data.

> **Disclaimer:** EarthQuick uses historical and synced USGS catalog records for exploration and education. It does not provide real-time early warning or earthquake prediction.

## Project Structure

- `client/` — React 18, TypeScript, Vite, Tailwind CSS, Leaflet / React-Leaflet, Lucide React
- `server/` — Node.js, Express, Supabase PostgreSQL (`@supabase/supabase-js`), gzip compression, TTL caching, CORS, dotenv
- `docker-compose.yml` — Multi-service container setup (`client` via Nginx + `server` via Node 20)

## Database Setup (Supabase PostgreSQL)

1. Create a free project on [Supabase](https://supabase.com/).
2. Open the **SQL Editor** in your Supabase dashboard and run:
   - [server/src/seed/schema.sql](server/src/seed/schema.sql) — Creates `public.earthquakes`, indexes, and Row Level Security.
   - [server/src/seed/rpc_stats_full.sql](server/src/seed/rpc_stats_full.sql) — Creates the parameterized `public.get_earthquake_stats` PostgreSQL RPC.
   - *(Optional)* [server/src/seed/migrate_v3.sql](server/src/seed/migrate_v3.sql) — Adds optional extended USGS metadata columns and lat/lng index.
3. Copy your **Project URL** and **Service Role Key** from **Project Settings → API**.

## Local Development

### 1. Backend (`server/`)

```bash
cd server
cp .env.example .env
# Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to server/.env
npm install
npm run seed               # Initial 45 historical 2024 USGS records
npm run import:historical  # 1-year global M4.5+ USGS archive
npm run sync:recent        # Past 30-day M2.5+ & significant USGS feeds
npm test
npm run dev
```

### 2. Frontend (`client/`)

```bash
cd client
cp .env.example .env
npm install
npm run build
npm run dev
```

## Docker Compose

```bash
# Ensure server/.env is configured with SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
docker compose up --build
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5001/api/health`

## Production Deployment

- **Vercel (Frontend)**:
  - Root Directory: `client`
  - Build Command: `npm run build`
  - Output Directory: `dist`
  - Environment Variable: `VITE_API_URL=https://<your-render-backend-url>`
- **Render (Backend)**:
  - Docker / Root Directory: `server` using `server/Dockerfile`
  - Environment Variables: `PORT=5001`, `CORS_ORIGIN=https://<your-vercel-url>`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
