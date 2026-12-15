export interface Earthquake {
  id?: number;
  eventId: string;
  magnitude: number;
  location: string;
  region: string;
  latitude: number;
  longitude: number;
  depth: number;
  timestamp: string;
  description?: string;
}

export type TimeRangeOption = 'all' | '24h' | '7d' | '30d';
export type FeedTypeOption = 'all' | 'recent' | 'historical';
export type SortByOption = 'time' | 'magnitude';
export type SortOrderOption = 'desc' | 'asc';

export interface ViewportBounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export interface EarthquakeQueryParams {
  search?: string;
  region?: string;
  minMag?: number;
  maxMag?: number;
  timeRange?: TimeRangeOption;
  feedType?: FeedTypeOption;
  startDate?: string;
  endDate?: string;
  minLat?: number;
  maxLat?: number;
  minLng?: number;
  maxLng?: number;
  sortBy?: SortByOption;
  order?: SortOrderOption;
  page?: number;
  limit?: number;
}

export interface EarthquakeListResponse {
  count: number;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  referenceTime: string | null;
  earthquakes: Earthquake[];
}

export interface RegionStat {
  region: string;
  count: number;
  maxMagnitude: number;
  avgMagnitude: number;
}

export interface DistributionBucket {
  label: string;
  count: number;
}

export interface MonthlyFrequencyItem {
  month: string;
  count: number;
}

export interface YearlyFrequencyItem {
  year: string;
  count: number;
}

export interface EarthquakeStatsResponse {
  totalRecords: number;
  strongestEarthquake: Earthquake | null;
  averageMagnitude: number;
  geographicDistribution: RegionStat[];
  countryDistribution?: RegionStat[];
  magnitudeDistribution?: DistributionBucket[];
  depthDistribution?: DistributionBucket[];
  monthlyFrequency?: MonthlyFrequencyItem[];
  yearlyFrequency?: YearlyFrequencyItem[];
  recentActivityCount?: number;
  lastSyncAt?: string | null;
  referenceTime: string | null;
}

export interface HealthResponse {
  status: 'ok' | 'degraded';
  service: string;
  database: {
    connected: boolean;
    state: string;
    error?: string;
  };
  timestamp: string;
}
