-- Optional PostgreSQL RPC for sub-100ms database-side earthquake statistics.
-- Run in Supabase SQL Editor if you want pure SQL aggregation.

CREATE OR REPLACE FUNCTION public.get_earthquake_summary_stats()
RETURNS JSONB
LANGUAGE sql
STABLE
AS $$
  SELECT jsonb_build_object(
    'totalRecords', (SELECT COUNT(*) FROM public.earthquakes),
    'averageMagnitude', (SELECT ROUND(AVG(magnitude)::numeric, 2) FROM public.earthquakes),
    'referenceTime', (SELECT MAX(timestamp) FROM public.earthquakes)
  );
$$;

GRANT EXECUTE ON FUNCTION public.get_earthquake_summary_stats() TO service_role;
