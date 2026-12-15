import type {
  Earthquake,
  EarthquakeListResponse,
  EarthquakeQueryParams,
  EarthquakeStatsResponse,
  HealthResponse,
} from '../types/earthquake';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5001'
).replace(/\/$/, '');

export class ApiClientError extends Error {
  status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
  }
}

async function requestJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new ApiClientError(
      'Unable to reach the EarthQuick backend server. Ensure the Express API is running.',
      0
    );
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const errorMessage =
      data &&
      typeof data === 'object' &&
      'error' in data &&
      typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed with status ${response.status}`;
    throw new ApiClientError(errorMessage, response.status);
  }

  return data as T;
}

function buildFilterSearchParams(params: EarthquakeQueryParams): URLSearchParams {
  const searchParams = new URLSearchParams();

  if (params.search && params.search.trim()) {
    searchParams.set('search', params.search.trim());
  }
  if (params.region && params.region.trim()) {
    searchParams.set('region', params.region.trim());
  }
  if (params.minMag !== undefined) {
    searchParams.set('minMag', String(params.minMag));
  }
  if (params.maxMag !== undefined) {
    searchParams.set('maxMag', String(params.maxMag));
  }
  if (params.timeRange && params.timeRange !== 'all') {
    searchParams.set('timeRange', params.timeRange);
  }
  if (params.feedType && params.feedType !== 'all') {
    searchParams.set('feedType', params.feedType);
  }
  if (params.startDate) {
    searchParams.set('startDate', params.startDate);
  }
  if (params.endDate) {
    searchParams.set('endDate', params.endDate);
  }
  if (
    params.minLat !== undefined &&
    params.maxLat !== undefined &&
    params.minLng !== undefined &&
    params.maxLng !== undefined
  ) {
    searchParams.set('minLat', String(params.minLat));
    searchParams.set('maxLat', String(params.maxLat));
    searchParams.set('minLng', String(params.minLng));
    searchParams.set('maxLng', String(params.maxLng));
  }
  if (params.sortBy) {
    searchParams.set('sortBy', params.sortBy);
  }
  if (params.order) {
    searchParams.set('order', params.order);
  }
  if (params.page !== undefined) {
    searchParams.set('page', String(params.page));
  }
  if (params.limit !== undefined) {
    searchParams.set('limit', String(params.limit));
  }

  return searchParams;
}

export function fetchHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return requestJson<HealthResponse>('/api/health', signal);
}

export function fetchEarthquakes(
  params: EarthquakeQueryParams = {},
  signal?: AbortSignal
): Promise<EarthquakeListResponse> {
  const query = buildFilterSearchParams(params).toString();
  return requestJson<EarthquakeListResponse>(
    `/api/earthquakes${query ? `?${query}` : ''}`,
    signal
  );
}

export function fetchEarthquakeStats(
  params: EarthquakeQueryParams = {},
  signal?: AbortSignal
): Promise<EarthquakeStatsResponse> {
  const query = buildFilterSearchParams(params).toString();
  return requestJson<EarthquakeStatsResponse>(
    `/api/earthquakes/stats${query ? `?${query}` : ''}`,
    signal
  );
}

export async function fetchEarthquakeById(
  eventId: string,
  signal?: AbortSignal
): Promise<Earthquake> {
  const data = await requestJson<{ earthquake: Earthquake }>(
    `/api/earthquakes/${encodeURIComponent(eventId)}`,
    signal
  );
  return data.earthquake;
}
