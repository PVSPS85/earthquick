-- EarthQuick 3.0 Schema Migration (Optional Extended USGS Metadata Columns)
-- Safe to run on existing public.earthquakes table; preserves all existing rows.

ALTER TABLE public.earthquakes
  ADD COLUMN IF NOT EXISTS magnitude_type TEXT,
  ADD COLUMN IF NOT EXISTS source TEXT DEFAULT 'USGS',
  ADD COLUMN IF NOT EXISTS source_updated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS event_url TEXT,
  ADD COLUMN IF NOT EXISTS alert TEXT,
  ADD COLUMN IF NOT EXISTS tsunami SMALLINT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS felt INTEGER,
  ADD COLUMN IF NOT EXISTS status TEXT;

CREATE INDEX IF NOT EXISTS idx_earthquakes_timestamp_mag
  ON public.earthquakes (timestamp DESC, magnitude DESC);

CREATE INDEX IF NOT EXISTS idx_earthquakes_lat_lng
  ON public.earthquakes (latitude, longitude);
