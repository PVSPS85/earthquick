-- EarthQuick 3.0: Parameterized PostgreSQL Statistics RPC
-- Execute this in your Supabase Dashboard -> SQL Editor.
-- Preserves all existing filters, statistics fields, strongest event,
-- magnitude/depth/regional/temporal distributions, and restricts execution to service_role.

CREATE OR REPLACE FUNCTION public.get_earthquake_stats(
  p_search TEXT DEFAULT NULL,
  p_region TEXT DEFAULT NULL,
  p_min_mag DOUBLE PRECISION DEFAULT NULL,
  p_max_mag DOUBLE PRECISION DEFAULT NULL,
  p_time_range TEXT DEFAULT 'all',
  p_feed_type TEXT DEFAULT 'all',
  p_start_date TIMESTAMPTZ DEFAULT NULL,
  p_end_date TIMESTAMPTZ DEFAULT NULL,
  p_min_lat DOUBLE PRECISION DEFAULT NULL,
  p_max_lat DOUBLE PRECISION DEFAULT NULL,
  p_min_lng DOUBLE PRECISION DEFAULT NULL,
  p_max_lng DOUBLE PRECISION DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  v_ref_time TIMESTAMPTZ;
  v_cutoff_window TIMESTAMPTZ;
  v_cutoff_30d TIMESTAMPTZ;
  v_result JSONB;
BEGIN
  SELECT MAX(timestamp) INTO v_ref_time FROM public.earthquakes;

  IF v_ref_time IS NULL THEN
    RETURN jsonb_build_object(
      'totalRecords', 0,
      'strongestEarthquake', NULL,
      'averageMagnitude', 0,
      'geographicDistribution', '[]'::jsonb,
      'countryDistribution', '[]'::jsonb,
      'magnitudeDistribution', '[]'::jsonb,
      'depthDistribution', '[]'::jsonb,
      'monthlyFrequency', '[]'::jsonb,
      'yearlyFrequency', '[]'::jsonb,
      'recentActivityCount', 0,
      'referenceTime', NULL
    );
  END IF;

  v_cutoff_30d := v_ref_time - INTERVAL '30 days';

  IF p_time_range = '24h' THEN
    v_cutoff_window := v_ref_time - INTERVAL '24 hours';
  ELSIF p_time_range = '7d' THEN
    v_cutoff_window := v_ref_time - INTERVAL '7 days';
  ELSIF p_time_range = '30d' THEN
    v_cutoff_window := v_ref_time - INTERVAL '30 days';
  ELSE
    v_cutoff_window := NULL;
  END IF;

  WITH filtered AS (
    SELECT
      id,
      event_id,
      magnitude,
      location,
      region,
      latitude,
      longitude,
      depth,
      timestamp,
      description
    FROM public.earthquakes
    WHERE
      (
        NULLIF(TRIM(p_search), '') IS NULL
        OR location ILIKE '%' || TRIM(p_search) || '%'
        OR region ILIKE '%' || TRIM(p_search) || '%'
        OR event_id ILIKE '%' || TRIM(p_search) || '%'
        OR description ILIKE '%' || TRIM(p_search) || '%'
      )
      AND (
        NULLIF(TRIM(p_region), '') IS NULL
        OR region ILIKE '%' || TRIM(p_region) || '%'
      )
      AND (p_min_mag IS NULL OR magnitude >= p_min_mag)
      AND (p_max_mag IS NULL OR magnitude <= p_max_mag)
      AND (p_start_date IS NULL OR timestamp >= p_start_date)
      AND (p_end_date IS NULL OR timestamp <= p_end_date)
      AND (v_cutoff_window IS NULL OR (timestamp >= v_cutoff_window AND timestamp <= v_ref_time))
      AND (
        p_feed_type IS NULL
        OR p_feed_type = 'all'
        OR (p_feed_type = 'recent' AND timestamp >= v_cutoff_30d)
        OR (p_feed_type = 'historical' AND timestamp < v_cutoff_30d)
      )
      AND (
        p_min_lat IS NULL OR p_max_lat IS NULL OR p_min_lng IS NULL OR p_max_lng IS NULL
        OR (latitude >= p_min_lat AND latitude <= p_max_lat AND longitude >= p_min_lng AND longitude <= p_max_lng)
      )
  ),
  summary AS (
    SELECT
      COUNT(*)::INTEGER AS total_records,
      COALESCE(ROUND(AVG(magnitude)::NUMERIC, 2), 0)::DOUBLE PRECISION AS avg_mag,
      COUNT(*) FILTER (WHERE timestamp >= v_cutoff_30d)::INTEGER AS recent_count,
      MAX(timestamp) AS max_ts
    FROM filtered
  ),
  strongest AS (
    SELECT jsonb_build_object(
      'id', id,
      'eventId', event_id,
      'magnitude', magnitude,
      'location', location,
      'region', region,
      'latitude', latitude,
      'longitude', longitude,
      'depth', depth,
      'timestamp', to_char(timestamp AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
      'description', COALESCE(description, '')
    ) AS row_json
    FROM filtered
    ORDER BY magnitude DESC, timestamp DESC
    LIMIT 1
  ),
  regions AS (
    SELECT
      COALESCE(NULLIF(region, ''), 'Unknown') AS region_name,
      COUNT(*)::INTEGER AS cnt,
      MAX(magnitude)::DOUBLE PRECISION AS max_mag,
      ROUND(AVG(magnitude)::NUMERIC, 2)::DOUBLE PRECISION AS avg_mag
    FROM filtered
    GROUP BY 1
    ORDER BY cnt DESC, max_mag DESC
    LIMIT 50
  ),
  mag_dist AS (
    SELECT jsonb_build_array(
      jsonb_build_object('label', 'M 2.5–3.9', 'count', COUNT(*) FILTER (WHERE magnitude < 4.0)),
      jsonb_build_object('label', 'M 4.0–4.9', 'count', COUNT(*) FILTER (WHERE magnitude >= 4.0 AND magnitude < 5.0)),
      jsonb_build_object('label', 'M 5.0–5.9', 'count', COUNT(*) FILTER (WHERE magnitude >= 5.0 AND magnitude < 6.0)),
      jsonb_build_object('label', 'M 6.0–6.9', 'count', COUNT(*) FILTER (WHERE magnitude >= 6.0 AND magnitude < 7.0)),
      jsonb_build_object('label', 'M 7.0+', 'count', COUNT(*) FILTER (WHERE magnitude >= 7.0))
    ) AS buckets
    FROM filtered
  ),
  depth_dist AS (
    SELECT jsonb_build_array(
      jsonb_build_object('label', 'Shallow (0–70 km)', 'count', COUNT(*) FILTER (WHERE depth <= 70)),
      jsonb_build_object('label', 'Intermediate (70–300 km)', 'count', COUNT(*) FILTER (WHERE depth > 70 AND depth <= 300)),
      jsonb_build_object('label', 'Deep (> 300 km)', 'count', COUNT(*) FILTER (WHERE depth > 300))
    ) AS buckets
    FROM filtered
  ),
  monthly AS (
    SELECT
      to_char(timestamp AT TIME ZONE 'UTC', 'YYYY-MM') AS month_key,
      COUNT(*)::INTEGER AS cnt
    FROM filtered
    GROUP BY 1
    ORDER BY 1 ASC
  ),
  yearly AS (
    SELECT
      to_char(timestamp AT TIME ZONE 'UTC', 'YYYY') AS year_key,
      COUNT(*)::INTEGER AS cnt
    FROM filtered
    GROUP BY 1
    ORDER BY 1 ASC
  )
  SELECT jsonb_build_object(
    'totalRecords', (SELECT total_records FROM summary),
    'strongestEarthquake', (SELECT row_json FROM strongest),
    'averageMagnitude', (SELECT avg_mag FROM summary),
    'geographicDistribution', COALESCE(
      (SELECT jsonb_agg(jsonb_build_object('region', region_name, 'count', cnt, 'maxMagnitude', max_mag, 'avgMagnitude', avg_mag)) FROM regions),
      '[]'::jsonb
    ),
    'countryDistribution', COALESCE(
      (SELECT jsonb_agg(jsonb_build_object('region', region_name, 'count', cnt, 'maxMagnitude', max_mag, 'avgMagnitude', avg_mag)) FROM (SELECT * FROM regions LIMIT 15) c),
      '[]'::jsonb
    ),
    'magnitudeDistribution', CASE
      WHEN (SELECT total_records FROM summary) = 0 THEN '[]'::jsonb
      ELSE (SELECT buckets FROM mag_dist)
    END,
    'depthDistribution', CASE
      WHEN (SELECT total_records FROM summary) = 0 THEN '[]'::jsonb
      ELSE (SELECT buckets FROM depth_dist)
    END,
    'monthlyFrequency', COALESCE(
      (SELECT jsonb_agg(jsonb_build_object('month', month_key, 'count', cnt)) FROM monthly),
      '[]'::jsonb
    ),
    'yearlyFrequency', COALESCE(
      (SELECT jsonb_agg(jsonb_build_object('year', year_key, 'count', cnt)) FROM yearly),
      '[]'::jsonb
    ),
    'recentActivityCount', (SELECT recent_count FROM summary),
    'referenceTime', CASE
      WHEN (SELECT max_ts FROM summary) IS NULL THEN NULL
      ELSE to_char((SELECT max_ts FROM summary) AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
    END
  ) INTO v_result;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.get_earthquake_stats(
  TEXT, TEXT, DOUBLE PRECISION, DOUBLE PRECISION, TEXT, TEXT,
  TIMESTAMPTZ, TIMESTAMPTZ, DOUBLE PRECISION, DOUBLE PRECISION, DOUBLE PRECISION, DOUBLE PRECISION
) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.get_earthquake_stats(
  TEXT, TEXT, DOUBLE PRECISION, DOUBLE PRECISION, TEXT, TEXT,
  TIMESTAMPTZ, TIMESTAMPTZ, DOUBLE PRECISION, DOUBLE PRECISION, DOUBLE PRECISION, DOUBLE PRECISION
) TO service_role;
