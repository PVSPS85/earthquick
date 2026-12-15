# EarthQuick – Earthquake Information and Exploration Platform

EarthQuick is a demonstration web application inspired by the USGS Latest Earthquakes monitoring interface. It allows users to explore earthquake records on an interactive world map, search and filter events, and inspect individual earthquake details.

> **Disclaimer:** EarthQuick is a demonstration project. It does not provide real-time earthquake monitoring or earthquake prediction.

## Project Structure

- `client/` — React, TypeScript, Vite, Tailwind CSS, Leaflet / React-Leaflet, Lucide React
- `server/` — Node.js, Express, Supabase PostgreSQL (`@supabase/supabase-js`), CORS, dotenv

## Getting Started

### 1. Supabase Database Setup

1. Create a free project on [Supabase](https://supabase.com/).
2. Open the **SQL Editor** in your Supabase dashboard and run [server/src/seed/schema.sql](server/src/seed/schema.sql) to create the `public.earthquakes` table, indexes, and Row Level Security.
3. Copy your **Project URL** and **Service Role Key** from **Project Settings → API**.

### 2. Backend Setup

```bash
cd server
cp .env.example .env
# Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to server/.env
npm install
npm run seed
npm run dev
```

### 3. Frontend Setup

```bash
cd client
cp .env.example .env
npm install
npm run dev
```
