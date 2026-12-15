-- EarthQuick PostgreSQL Schema for Supabase
-- Run this in the Supabase SQL Editor before running `npm run seed`.

CREATE TABLE IF NOT EXISTS public.earthquakes (
  id BIGSERIAL PRIMARY KEY,
  event_id TEXT NOT NULL UNIQUE,
  magnitude DOUBLE PRECISION NOT NULL CHECK (magnitude >= -2 AND magnitude <= 12),
  location TEXT NOT NULL,
  region TEXT NOT NULL DEFAULT 'Unknown',
  latitude DOUBLE PRECISION NOT NULL CHECK (latitude >= -90 AND latitude <= 90),
  longitude DOUBLE PRECISION NOT NULL CHECK (longitude >= -180 AND longitude <= 180),
  depth DOUBLE PRECISION NOT NULL CHECK (depth >= 0),
  timestamp TIMESTAMPTZ NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_earthquakes_timestamp_desc
  ON public.earthquakes (timestamp DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_earthquakes_magnitude_desc
  ON public.earthquakes (magnitude DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_earthquakes_region
  ON public.earthquakes (region);

-- Enable Row Level Security and do not grant anonymous browser access.
-- The Express backend connects using SUPABASE_SERVICE_ROLE_KEY.
ALTER TABLE public.earthquakes ENABLE ROW LEVEL SECURITY;

GRANT ALL ON TABLE public.earthquakes TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.earthquakes_id_seq TO service_role;
