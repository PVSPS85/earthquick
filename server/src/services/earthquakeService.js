import { getSupabaseClient } from '../config/db.js';
import { readSyncStatus } from './earthquakeSyncService.js';
import { TtlCache } from '../utils/cache.js';

const TIME_RANGE_MS = {
  '24h': 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
  '30d': 30 * 24 * 60 * 60 * 1000,
};

// 60-second TTL caches for live Supabase queries (bypassed when a custom/mock client is injected)
const referenceTimeCache = new TtlCache(60_000, 4);
const listCache = new TtlCache(30_000, 100);
const statsCache = new TtlCache(60_000, 50);

export function clearEarthquakeCaches() {
  referenceTimeCache.clear();
  listCache.clear();
  statsCache.clear();
}

function sanitizeSearchTerm(raw) {
  return raw
    .trim()
    .replace(/[(),\\%*]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function mapRowToEarthquake(row) {
  if (!row) return null;
  return {
    id: row.id,
    eventId: row.event_id,
    magnitude: Number(row.magnitude),
    location: row.location,
    region: row.region,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    depth: Number(row.depth),
    timestamp: new Date(row.timestamp).toISOString(),
    description: row.description || '',
  };
}

function getClientOrThrow(supabase) {
  const client = supabase || getSupabaseClient();
  if (!client) {
    const err = new Error('Supabase client is not initialized.');
    err.statusCode = 503;
    throw err;
  }
  return client;
}

function applyCommonFilters(
  query,
  {
    search = '',
    minMag,
    maxMag,
    timeRange = 'all',
    region = '',
    startDate,
    endDate,
    feedType = 'all',
    minLat,
    maxLat,
    minLng,
    maxLng,
  },
  referenceTime
) {
  let q = query;

  const sanitizedSearch =
    typeof search === 'string' ? sanitizeSearchTerm(search) : '';
  if (sanitizedSearch) {
    const pattern = `%${sanitizedSearch}%`;
    q = q.or(
      `location.ilike.${pattern},region.ilike.${pattern},event_id.ilike.${pattern},description.ilike.${pattern}`
    );
  }

  const sanitizedRegion =
    typeof region === 'string' ? sanitizeSearchTerm(region) : '';
  if (sanitizedRegion) {
    q = q.ilike('region', `%${sanitizedRegion}%`);
  }

  if (minMag !== undefined) {
    q = q.gte('magnitude', minMag);
  }
  if (maxMag !== undefined) {
    q = q.lte('magnitude', maxMag);
  }

  if (startDate) {
    q = q.gte('timestamp', new Date(startDate).toISOString());
  }
  if (endDate) {
    const endIso =
      endDate.length === 10
        ? `${endDate}T23:59:59.999Z`
        : new Date(endDate).toISOString();
    q = q.lte('timestamp', endIso);
  }

  if (timeRange && timeRange !== 'all' && referenceTime) {
    const windowMs = TIME_RANGE_MS[timeRange];
    if (windowMs) {
      const cutoff = new Date(referenceTime.getTime() - windowMs);
      q = q
        .gte('timestamp', cutoff.toISOString())
        .lte('timestamp', referenceTime.toISOString());
    }
  }

  if (feedType === 'recent' && referenceTime) {
    const cutoff30d = new Date(referenceTime.getTime() - TIME_RANGE_MS['30d']);
    q = q.gte('timestamp', cutoff30d.toISOString());
  } else if (feedType === 'historical' && referenceTime) {
    const cutoff30d = new Date(referenceTime.getTime() - TIME_RANGE_MS['30d']);
    q = q.lt('timestamp', cutoff30d.toISOString());
  }

  if (
    minLat !== undefined &&
    maxLat !== undefined &&
    minLng !== undefined &&
    maxLng !== undefined
  ) {
    q = q
      .gte('latitude', minLat)
      .lte('latitude', maxLat)
      .gte('longitude', minLng)
      .lte('longitude', maxLng);
  }

  return q;
}

/**
 * Retrieves the latest timestamp in the dataset to use as reference time
 * for historical time-range filtering (cached for 60s on live client).
 */
export async function getReferenceTimestamp(supabase) {
  const useCache = !supabase;
  const client = getClientOrThrow(supabase);

  const fetchRef = async () => {
    const { data, error } = await client
      .from('earthquakes')
      .select('timestamp')
      .order('timestamp', { ascending: false })
      .order('id', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    return data?.timestamp ? new Date(data.timestamp) : null;
  };

  if (!useCache) return fetchRef();
  return referenceTimeCache.getOrSet('ref_timestamp', fetchRef);
}

/**
 * Queries earthquake records with search, magnitude, historical date/timeRange,
 * region, viewport bounds, deterministic sorting, and pagination.
 * Selects only list/map columns (omitting large description text until detail view).
 */
export async function listEarthquakes(
  {
    search = '',
    minMag,
    maxMag,
    timeRange = 'all',
    region = '',
    startDate,
    endDate,
    feedType = 'all',
    minLat,
    maxLat,
    minLng,
    maxLng,
    sortBy = 'time',
    order = 'desc',
    page = 1,
    limit = 50,
  } = {},
  supabase
) {
  const useCache = !supabase;
  const client = getClientOrThrow(supabase);

  const options = {
    search,
    minMag,
    maxMag,
    timeRange,
    region,
    startDate,
    endDate,
    feedType,
    minLat,
    maxLat,
    minLng,
    maxLng,
    sortBy,
    order,
    page,
    limit,
  };

  const execute = async () => {
    const needsRefBeforeQuery =
      (timeRange && timeRange !== 'all') ||
      feedType === 'recent' ||
      feedType === 'historical';

    const referenceTime = needsRefBeforeQuery
      ? await getReferenceTimestamp(supabase)
      : null;

    let query = client
      .from('earthquakes')
      .select(
        'id, event_id, magnitude, location, region, latitude, longitude, depth, timestamp',
        { count: 'exact' }
      );

    query = applyCommonFilters(query, options, referenceTime);

    const sortColumn = sortBy === 'magnitude' ? 'magnitude' : 'timestamp';
    const ascending = order === 'asc';
    query = query
      .order(sortColumn, { ascending })
      .order('id', { ascending });

    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    const [{ data, count, error }, resolvedRefTime] = await Promise.all([
      query,
      needsRefBeforeQuery
        ? Promise.resolve(referenceTime)
        : getReferenceTimestamp(supabase),
    ]);

    if (error) throw error;

    const total = typeof count === 'number' ? count : 0;
    const earthquakes = (data || []).map(mapRowToEarthquake);

    return {
      count: earthquakes.length,
      total,
      page,
      limit,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
      referenceTime: resolvedRefTime ? resolvedRefTime.toISOString() : null,
      earthquakes,
    };
  };

  if (!useCache) return execute();
  const cacheKey = `list:${JSON.stringify(options)}`;
  return listCache.getOrSet(cacheKey, execute);
}

/**
 * Finds a single earthquake by event_id or numeric primary key id.
 */
export async function findEarthquakeById(id, supabase) {
  const client = getClientOrThrow(supabase);

  const { data: byEventId, error: eventErr } = await client
    .from('earthquakes')
    .select(
      'id, event_id, magnitude, location, region, latitude, longitude, depth, timestamp, description'
    )
    .eq('event_id', id)
    .maybeSingle();

  if (eventErr) throw eventErr;
  if (byEventId) return mapRowToEarthquake(byEventId);

  if (/^\d+$/.test(id)) {
    const { data: byNumericId, error: idErr } = await client
      .from('earthquakes')
      .select(
        'id, event_id, magnitude, location, region, latitude, longitude, depth, timestamp, description'
      )
      .eq('id', Number(id))
      .maybeSingle();

    if (idErr) throw idErr;
    if (byNumericId) return mapRowToEarthquake(byNumericId);
  }

  return null;
}

/**
 * Computes summary statistics and distributions across the complete
 * filtered earthquake dataset using a single PostgreSQL RPC call + 60s TTL cache.
 */
export async function getEarthquakeStatistics(filters = {}, supabase) {
  const useCache = !supabase;
  const client = getClientOrThrow(supabase);

  const execute = async () => {
    const syncStatus = readSyncStatus();

    const endDateIso = filters.endDate
      ? filters.endDate.length === 10
        ? `${filters.endDate}T23:59:59.999Z`
        : new Date(filters.endDate).toISOString()
      : null;

    const { data, error } = await client.rpc('get_earthquake_stats', {
      p_search: filters.search ? sanitizeSearchTerm(filters.search) : null,
      p_region: filters.region ? sanitizeSearchTerm(filters.region) : null,
      p_min_mag: filters.minMag ?? null,
      p_max_mag: filters.maxMag ?? null,
      p_time_range: filters.timeRange || 'all',
      p_feed_type: filters.feedType || 'all',
      p_start_date: filters.startDate
        ? new Date(filters.startDate).toISOString()
        : null,
      p_end_date: endDateIso,
      p_min_lat: filters.minLat ?? null,
      p_max_lat: filters.maxLat ?? null,
      p_min_lng: filters.minLng ?? null,
      p_max_lng: filters.maxLng ?? null,
    });

    if (error) {
      throw new Error(`Statistics RPC failed: ${error.message}`);
    }

    return {
      ...data,
      lastSyncAt: syncStatus.lastSyncAt,
    };
  };

  if (!useCache) return execute();
  const cacheKey = `stats:${JSON.stringify(filters)}`;
  return statsCache.getOrSet(cacheKey, execute);
}
