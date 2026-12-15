import { getDBStatus } from '../config/db.js';
import {
  listEarthquakes,
  findEarthquakeById,
  getEarthquakeStatistics,
} from '../services/earthquakeService.js';
import { readSyncStatus } from '../services/earthquakeSyncService.js';

const VALID_TIME_RANGES = new Set(['24h', '7d', '30d', 'all']);
const VALID_FEED_TYPES = new Set(['all', 'recent', 'historical']);
const VALID_SORT_BY = new Set(['time', 'magnitude']);
const VALID_ORDER = new Set(['asc', 'desc']);

class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function parseOptionalNumber(raw, name) {
  if (raw === undefined || raw === '') return undefined;
  const num = Number(raw);
  if (!Number.isFinite(num)) {
    throw new ApiError(400, `Invalid "${name}" query parameter: must be a number.`);
  }
  return num;
}

function parseOptionalDate(raw, name) {
  if (raw === undefined || raw === '') return undefined;
  if (typeof raw !== 'string') {
    throw new ApiError(400, `Invalid "${name}" query parameter.`);
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    throw new ApiError(400, `Invalid "${name}" date format.`);
  }
  return raw;
}

function parsePositiveInt(raw, name, defaultValue, maxValue) {
  if (raw === undefined || raw === '') return defaultValue;
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 1) {
    throw new ApiError(
      400,
      `Invalid "${name}" query parameter: must be a positive integer.`
    );
  }
  return maxValue ? Math.min(num, maxValue) : num;
}

function ensureDatabaseConnected(dbStatusProvider) {
  const status = dbStatusProvider();
  if (!status.connected) {
    throw new ApiError(
      503,
      'Database is currently unavailable. Please configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.'
    );
  }
}

function extractFilterParams(query) {
  const search = typeof query.search === 'string' ? query.search : '';
  const region =
    typeof query.region === 'string'
      ? query.region
      : typeof query.country === 'string'
        ? query.country
        : '';

  const minMag = parseOptionalNumber(query.minMag, 'minMag');
  const maxMag = parseOptionalNumber(query.maxMag, 'maxMag');

  if (minMag !== undefined && maxMag !== undefined && minMag > maxMag) {
    throw new ApiError(
      400,
      'Invalid magnitude range: "minMag" cannot be greater than "maxMag".'
    );
  }

  const timeRange =
    typeof query.timeRange === 'string' ? query.timeRange : 'all';
  if (!VALID_TIME_RANGES.has(timeRange)) {
    throw new ApiError(
      400,
      'Invalid "timeRange" parameter. Allowed values: 24h, 7d, 30d, all.'
    );
  }

  const feedType =
    typeof query.feedType === 'string' ? query.feedType : 'all';
  if (!VALID_FEED_TYPES.has(feedType)) {
    throw new ApiError(
      400,
      'Invalid "feedType" parameter. Allowed values: all, recent, historical.'
    );
  }

  const startDate = parseOptionalDate(query.startDate, 'startDate');
  const endDate = parseOptionalDate(query.endDate, 'endDate');

  const minLat = parseOptionalNumber(query.minLat, 'minLat');
  const maxLat = parseOptionalNumber(query.maxLat, 'maxLat');
  const minLng = parseOptionalNumber(query.minLng, 'minLng');
  const maxLng = parseOptionalNumber(query.maxLng, 'maxLng');

  return {
    search,
    region,
    minMag,
    maxMag,
    timeRange,
    feedType,
    startDate,
    endDate,
    minLat,
    maxLat,
    minLng,
    maxLng,
  };
}

export function createEarthquakeController({
  service = {
    listEarthquakes,
    findEarthquakeById,
    getEarthquakeStatistics,
  },
  dbStatusProvider = getDBStatus,
  syncStatusProvider = readSyncStatus,
} = {}) {
  return {
    async getAll(req, res, next) {
      try {
        ensureDatabaseConnected(dbStatusProvider);

        const filters = extractFilterParams(req.query);

        const sortBy =
          typeof req.query.sortBy === 'string' ? req.query.sortBy : 'time';
        if (!VALID_SORT_BY.has(sortBy)) {
          throw new ApiError(
            400,
            'Invalid "sortBy" parameter. Allowed values: time, magnitude.'
          );
        }

        const order =
          typeof req.query.order === 'string' ? req.query.order : 'desc';
        if (!VALID_ORDER.has(order)) {
          throw new ApiError(
            400,
            'Invalid "order" parameter. Allowed values: asc, desc.'
          );
        }

        const page = parsePositiveInt(req.query.page, 'page', 1);
        const limit = parsePositiveInt(req.query.limit, 'limit', 50, 500);

        const result = await service.listEarthquakes({
          ...filters,
          sortBy,
          order,
          page,
          limit,
        });

        const cachePolicy =
          filters.feedType === 'historical'
            ? 'public, max-age=300, stale-while-revalidate=600'
            : 'public, max-age=30, stale-while-revalidate=60';
        res.set('Cache-Control', cachePolicy);
        res.json(result);
      } catch (error) {
        next(error);
      }
    },

    async getStats(req, res, next) {
      try {
        ensureDatabaseConnected(dbStatusProvider);
        const filters = extractFilterParams(req.query);
        const stats = await service.getEarthquakeStatistics(filters);
        const cachePolicy =
          filters.feedType === 'historical'
            ? 'public, max-age=300, stale-while-revalidate=600'
            : 'public, max-age=30, stale-while-revalidate=60';
        res.set('Cache-Control', cachePolicy);
        res.json(stats);
      } catch (error) {
        next(error);
      }
    },

    async getSyncStatus(_req, res, next) {
      try {
        res.set('Cache-Control', 'no-cache, max-age=0');
        res.json(syncStatusProvider());
      } catch (error) {
        next(error);
      }
    },

    async getById(req, res, next) {
      try {
        ensureDatabaseConnected(dbStatusProvider);
        const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';

        if (!id || !/^[a-zA-Z0-9_-]{1,64}$/.test(id)) {
          throw new ApiError(400, 'Invalid earthquake ID format.');
        }

        const earthquake = await service.findEarthquakeById(id);
        if (!earthquake) {
          throw new ApiError(404, `Earthquake not found for ID "${id}".`);
        }

        res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
        res.json({ earthquake });
      } catch (error) {
        next(error);
      }
    },
  };
}
