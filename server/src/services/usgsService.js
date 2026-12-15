const USGS_CATALOG_BASE = 'https://earthquake.usgs.gov/fdsnws/event/1/query';
const USGS_RECENT_MONTH_URL =
  'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_month.geojson';
const USGS_SIGNIFICANT_MONTH_URL =
  'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_month.geojson';

const DEFAULT_TIMEOUT_MS = 25000;
const MAX_RETRIES = 2;

async function fetchJsonWithRetry(url, timeoutMs = DEFAULT_TIMEOUT_MS) {
  let lastError = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'User-Agent': 'EarthQuick/3.0 (Educational Geospatial Platform)',
        },
      });

      if (response.status === 429 || response.status >= 500) {
        throw new Error(`USGS HTTP ${response.status} (${response.statusText})`);
      }

      if (!response.ok) {
        const text = await response.text().catch(() => '');
        throw new Error(
          `USGS request failed (${response.status}): ${text.slice(0, 200)}`
        );
      }

      return await response.json();
    } catch (error) {
      lastError = error;
      if (attempt < MAX_RETRIES) {
        await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
      }
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError;
}

/**
 * Generates monthly [start, end] ISO date chunks to respect USGS's 20,000-event
 * per-query limit and avoid large single-request timeouts.
 */
export function buildDateChunks(startDate, endDate, chunkDays = 30) {
  const chunks = [];
  let cursor = new Date(startDate).getTime();
  const endMs = new Date(endDate).getTime();
  const stepMs = chunkDays * 24 * 60 * 60 * 1000;

  while (cursor < endMs) {
    const next = Math.min(cursor + stepMs, endMs);
    chunks.push({
      starttime: new Date(cursor).toISOString(),
      endtime: new Date(next).toISOString(),
    });
    cursor = next;
  }

  return chunks;
}

/**
 * Fetches global historical earthquakes from the USGS FDSN Event Catalog API
 * in safe date-based chunks (max 20,000 per query).
 */
export async function fetchUsgsHistoricalCatalog({
  startDate,
  endDate,
  minMagnitude = 4.5,
  chunkDays = 30,
  onChunkFetched,
} = {}) {
  const end = endDate ? new Date(endDate) : new Date();
  const start = startDate
    ? new Date(startDate)
    : new Date(end.getTime() - 365 * 24 * 60 * 60 * 1000);

  const chunks = buildDateChunks(start, end, chunkDays);
  const allFeatures = [];

  for (let i = 0; i < chunks.length; i += 1) {
    const { starttime, endtime } = chunks[i];
    const params = new URLSearchParams({
      format: 'geojson',
      starttime,
      endtime,
      minmagnitude: String(minMagnitude),
      orderby: 'time',
      limit: '20000',
    });

    const url = `${USGS_CATALOG_BASE}?${params.toString()}`;
    const geojson = await fetchJsonWithRetry(url);
    const features = Array.isArray(geojson?.features) ? geojson.features : [];
    allFeatures.push(...features);

    if (onChunkFetched) {
      onChunkFetched({
        chunkIndex: i + 1,
        totalChunks: chunks.length,
        starttime,
        endtime,
        fetched: features.length,
      });
    }
  }

  return allFeatures;
}

/**
 * Fetches recent 30-day M2.5+ and significant earthquakes from USGS summary feeds.
 */
export async function fetchUsgsRecentFeeds() {
  const [m25Feed, sigFeed] = await Promise.all([
    fetchJsonWithRetry(USGS_RECENT_MONTH_URL),
    fetchJsonWithRetry(USGS_SIGNIFICANT_MONTH_URL),
  ]);

  const combined = new Map();
  for (const feature of [
    ...(m25Feed?.features || []),
    ...(sigFeed?.features || []),
  ]) {
    if (feature?.id) {
      combined.set(feature.id, feature);
    }
  }

  return Array.from(combined.values());
}
