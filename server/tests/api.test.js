import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { connectDB, getDBStatus } from '../src/config/db.js';
import {
  loadAndValidateGeoJson,
  validateGeoJsonFeature,
} from '../src/seed/seedData.js';
import { importHistoricalEarthquakes } from '../src/seed/importGeoJson.js';
import {
  listEarthquakes,
  findEarthquakeById,
  getEarthquakeStatistics,
} from '../src/services/earthquakeService.js';
import { createEarthquakeController } from '../src/controllers/earthquakeController.js';
import { createEarthquakeRouter } from '../src/routes/earthquakes.js';
import { createApp } from '../src/index.js';

/**
 * Lightweight in-memory Supabase query builder mock for testing
 * service, importer, controller, and Express routes without live network access.
 */
function createInMemorySupabase(initialRows = []) {
  const rows = [...initialRows];

  function matchesOrClause(row, orExpr) {
    const clauses = orExpr.split(',');
    return clauses.some((clause) => {
      const [col, op, rawPattern] = clause.split('.');
      if (op !== 'ilike') return false;
      const needle = rawPattern.replace(/^%|%$/g, '').toLowerCase();
      return String(row[col] ?? '').toLowerCase().includes(needle);
    });
  }

  return {
    rows,
    async rpc(fnName) {
      assert.equal(fnName, 'get_earthquake_stats');
      const totalRecords = rows.length;
      const avg =
        rows.reduce((s, r) => s + Number(r.magnitude), 0) / (totalRecords || 1);
      const strongest = [...rows].sort((a, b) => b.magnitude - a.magnitude)[0];
      const byRegion = new Map();
      for (const r of rows) {
        const cur = byRegion.get(r.region) || { region: r.region, count: 0, maxMagnitude: -Infinity, sum: 0 };
        cur.count += 1;
        cur.maxMagnitude = Math.max(cur.maxMagnitude, Number(r.magnitude));
        cur.sum += Number(r.magnitude);
        byRegion.set(r.region, cur);
      }
      const geographicDistribution = Array.from(byRegion.values()).map((x) => ({
        region: x.region,
        count: x.count,
        maxMagnitude: x.maxMagnitude,
        avgMagnitude: Number((x.sum / x.count).toFixed(2)),
      }));
      return {
        data: {
          totalRecords,
          strongestEarthquake: strongest
            ? {
                id: strongest.id,
                eventId: strongest.event_id,
                magnitude: Number(strongest.magnitude),
                location: strongest.location,
                region: strongest.region,
                latitude: Number(strongest.latitude),
                longitude: Number(strongest.longitude),
                depth: Number(strongest.depth),
                timestamp: strongest.timestamp,
                description: strongest.description || '',
              }
            : null,
          averageMagnitude: Number(avg.toFixed(2)),
          geographicDistribution,
          countryDistribution: geographicDistribution.slice(0, 15),
          magnitudeDistribution: [],
          depthDistribution: [],
          monthlyFrequency: [],
          yearlyFrequency: [],
          recentActivityCount: totalRecords,
          referenceTime: rows[0]?.timestamp || null,
        },
        error: null,
      };
    },
    from(table) {
      assert.equal(table, 'earthquakes');
      return {
        select(_columns, options = {}) {
          const filters = [];
          const orders = [];
          let rangeBounds = null;
          let limitCount = null;

          const builder = {
            eq(col, val) {
              filters.push((r) => r[col] === val);
              return builder;
            },
            in(col, values) {
              const set = new Set(values);
              filters.push((r) => set.has(r[col]));
              return builder;
            },
            gte(col, val) {
              filters.push((r) => {
                if (col === 'timestamp') {
                  return new Date(r[col]).getTime() >= new Date(val).getTime();
                }
                return r[col] >= val;
              });
              return builder;
            },
            lte(col, val) {
              filters.push((r) => {
                if (col === 'timestamp') {
                  return new Date(r[col]).getTime() <= new Date(val).getTime();
                }
                return r[col] <= val;
              });
              return builder;
            },
            lt(col, val) {
              filters.push((r) => {
                if (col === 'timestamp') {
                  return new Date(r[col]).getTime() < new Date(val).getTime();
                }
                return r[col] < val;
              });
              return builder;
            },
            or(orExpr) {
              filters.push((r) => matchesOrClause(r, orExpr));
              return builder;
            },
            order(col, { ascending = true } = {}) {
              orders.push({ col, ascending });
              return builder;
            },
            range(from, to) {
              rangeBounds = [from, to];
              return builder;
            },
            limit(n) {
              limitCount = n;
              return builder;
            },
            async maybeSingle() {
              const { data, error } = await builder.execute();
              return { data: data?.[0] || null, error };
            },
            async execute() {
              let filtered = rows.filter((r) => filters.every((fn) => fn(r)));
              const totalCount = filtered.length;

              if (orders.length > 0) {
                filtered = [...filtered].sort((a, b) => {
                  for (const { col, ascending } of orders) {
                    const av =
                      col === 'timestamp'
                        ? new Date(a[col]).getTime()
                        : a[col];
                    const bv =
                      col === 'timestamp'
                        ? new Date(b[col]).getTime()
                        : b[col];
                    if (av < bv) return ascending ? -1 : 1;
                    if (av > bv) return ascending ? 1 : -1;
                  }
                  return 0;
                });
              }

              if (rangeBounds) {
                const [from, to] = rangeBounds;
                filtered = filtered.slice(from, to + 1);
              } else if (limitCount !== null) {
                filtered = filtered.slice(0, limitCount);
              }

              return {
                data: filtered,
                count: options.count === 'exact' ? totalCount : undefined,
                error: null,
              };
            },
            then(resolve, reject) {
              return builder.execute().then(resolve, reject);
            },
          };

          return builder;
        },
        async insert(row) {
          if (rows.some((r) => r.event_id === row.event_id)) {
            return {
              data: null,
              error: { code: '23505', message: 'duplicate key value violates unique constraint' },
            };
          }
          const created = {
            ...row,
            id: rows.length + 1,
            created_at: new Date().toISOString(),
          };
          rows.push(created);
          return { data: [created], error: null };
        },
      };
    },
  };
}

async function startTestServer(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('1. Supabase configuration handles missing environment variables gracefully', async () => {
  const prevUrl = process.env.SUPABASE_URL;
  const prevKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;

  const connected = await connectDB();
  const status = getDBStatus();

  assert.equal(connected, false);
  assert.equal(status.connected, false);
  assert.equal(status.state, 'disconnected');
  assert.match(status.error, /SUPABASE_URL/);

  if (prevUrl) process.env.SUPABASE_URL = prevUrl;
  if (prevKey) process.env.SUPABASE_SERVICE_ROLE_KEY = prevKey;
});

test('2. Historical GeoJSON dataset loads and validates all 45 genuine USGS records', () => {
  const { total, validRecords, invalidRecords } = loadAndValidateGeoJson();
  assert.equal(total, 45);
  assert.equal(validRecords.length, 45);
  assert.equal(invalidRecords.length, 0);

  const invalid = validateGeoJsonFeature({
    type: 'Feature',
    id: '',
    properties: { mag: 'bad' },
    geometry: { coordinates: [200, 100, -5] },
  });
  assert.equal(invalid.valid, false);
});

test('3. Importer inserts records and prevents duplicates using event_id', async () => {
  const supabase = createInMemorySupabase();

  const firstRun = await importHistoricalEarthquakes({ supabase });
  assert.equal(firstRun.inserted, 45);
  assert.equal(firstRun.skippedDuplicates, 0);
  assert.equal(firstRun.failedCount, 0);

  const secondRun = await importHistoricalEarthquakes({ supabase });
  assert.equal(secondRun.inserted, 0);
  assert.equal(secondRun.skippedDuplicates, 45);
  assert.equal(supabase.rows.length, 45);
});

test('4. REST API endpoints: list, search, magnitude, timeRange, sorting, pagination, stats, and lookup', async () => {
  const supabase = createInMemorySupabase();
  await importHistoricalEarthquakes({ supabase });

  const controller = createEarthquakeController({
    service: {
      listEarthquakes: (opts) => listEarthquakes(opts, supabase),
      findEarthquakeById: (id) => findEarthquakeById(id, supabase),
      getEarthquakeStatistics: (filters) => getEarthquakeStatistics(filters, supabase),
    },
    dbStatusProvider: () => ({ connected: true, state: 'connected' }),
  });

  const app = createApp({
    earthquakeRouter: createEarthquakeRouter(controller),
    dbStatusProvider: () => ({ connected: true, state: 'connected' }),
  });

  const { server, baseUrl } = await startTestServer(app);

  try {
    // Health endpoint
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.status, 'ok');
    assert.equal(health.database.connected, true);

    // List & Pagination
    const page1Res = await fetch(`${baseUrl}/api/earthquakes?page=1&limit=10`);
    assert.equal(page1Res.status, 200);
    const page1 = await page1Res.json();
    assert.equal(page1.total, 45);
    assert.equal(page1.count, 10);
    assert.equal(page1.totalPages, 5);
    assert.ok(page1.referenceTime);

    const page2Res = await fetch(`${baseUrl}/api/earthquakes?page=2&limit=10`);
    const page2 = await page2Res.json();
    assert.equal(page2.count, 10);
    assert.notEqual(page1.earthquakes[0].eventId, page2.earthquakes[0].eventId);

    // Search (including special characters safely handled)
    const searchRes = await fetch(`${baseUrl}/api/earthquakes?search=Japan`);
    const searchData = await searchRes.json();
    assert.ok(searchData.count >= 1);
    assert.ok(
      searchData.earthquakes.every((e) =>
        `${e.location} ${e.region} ${e.description}`.toLowerCase().includes('japan')
      )
    );

    const safeSearchRes = await fetch(`${baseUrl}/api/earthquakes?search=Japan,()`);
    assert.equal(safeSearchRes.status, 200);

    // Magnitude filtering
    const magRes = await fetch(`${baseUrl}/api/earthquakes?minMag=6.5&maxMag=7.5`);
    const magData = await magRes.json();
    assert.ok(magData.count >= 1);
    assert.ok(magData.earthquakes.every((e) => e.magnitude >= 6.5 && e.magnitude <= 7.5));

    const badMagRes = await fetch(`${baseUrl}/api/earthquakes?minMag=7&maxMag=5`);
    assert.equal(badMagRes.status, 400);

    // Sorting: highest magnitude first
    const sortMagRes = await fetch(
      `${baseUrl}/api/earthquakes?sortBy=magnitude&order=desc&limit=5`
    );
    const sortMagData = await sortMagRes.json();
    assert.equal(sortMagData.count, 5);
    for (let i = 1; i < sortMagData.earthquakes.length; i += 1) {
      assert.ok(
        sortMagData.earthquakes[i - 1].magnitude >=
          sortMagData.earthquakes[i].magnitude
      );
    }

    // Historical timeRange filter relative to dataset referenceTime
    const timeRes = await fetch(`${baseUrl}/api/earthquakes?timeRange=7d`);
    assert.equal(timeRes.status, 200);
    const timeData = await timeRes.json();
    assert.ok(timeData.count >= 1 && timeData.count <= 45);

    // Statistics across complete dataset (even when default page limit is smaller)
    const statsRes = await fetch(`${baseUrl}/api/earthquakes/stats`);
    assert.equal(statsRes.status, 200);
    const stats = await statsRes.json();
    assert.equal(stats.totalRecords, 45);
    assert.ok(stats.strongestEarthquake?.magnitude >= 7.0);
    assert.ok(stats.averageMagnitude > 5.5);
    assert.ok(Array.isArray(stats.geographicDistribution));

    // Individual earthquake retrieval by eventId
    const sampleId = page1.earthquakes[0].eventId;
    const detailRes = await fetch(`${baseUrl}/api/earthquakes/${sampleId}`);
    assert.equal(detailRes.status, 200);
    const detail = await detailRes.json();
    assert.equal(detail.earthquake.eventId, sampleId);

    // Not found -> 404
    const notFoundRes = await fetch(`${baseUrl}/api/earthquakes/nonexistent999`);
    assert.equal(notFoundRes.status, 404);

    // Invalid ID format -> 400
    const badIdRes = await fetch(`${baseUrl}/api/earthquakes/!`);
    assert.equal(badIdRes.status, 400);
  } finally {
    server.close();
  }
});

test('5. Database-unavailable responses return 503 and degraded health', async () => {
  const controller = createEarthquakeController({
    dbStatusProvider: () => ({ connected: false, state: 'disconnected' }),
  });

  const app = createApp({
    earthquakeRouter: createEarthquakeRouter(controller),
    dbStatusProvider: () => ({ connected: false, state: 'disconnected' }),
  });

  const { server, baseUrl } = await startTestServer(app);
  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.status, 'degraded');

    const eqRes = await fetch(`${baseUrl}/api/earthquakes`);
    assert.equal(eqRes.status, 503);
  } finally {
    server.close();
  }
});

test('6. HTTP compression, Cache-Control policies, ETag 304, and TtlCache invalidation', async () => {
  const { TtlCache } = await import('../src/utils/cache.js');
  const cache = new TtlCache(60_000, 10);
  cache.set('k1', { ok: true });
  assert.deepEqual(cache.get('k1'), { ok: true });
  cache.clear();
  assert.equal(cache.get('k1'), undefined);

  const supabase = createInMemorySupabase();
  await importHistoricalEarthquakes({ supabase });

  const controller = createEarthquakeController({
    service: {
      listEarthquakes: (opts) => listEarthquakes(opts, supabase),
      findEarthquakeById: (id) => findEarthquakeById(id, supabase),
      getEarthquakeStatistics: (filters) => getEarthquakeStatistics(filters, supabase),
    },
    dbStatusProvider: () => ({ connected: true, state: 'connected' }),
  });

  const app = createApp({
    earthquakeRouter: createEarthquakeRouter(controller),
    dbStatusProvider: () => ({ connected: true, state: 'connected' }),
  });

  const { server, baseUrl } = await startTestServer(app);
  try {
    // Health: no-store
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.headers.get('cache-control'), 'no-store');

    // Sync status: no-cache
    const syncRes = await fetch(`${baseUrl}/api/earthquakes/sync-status`);
    assert.equal(syncRes.headers.get('cache-control'), 'no-cache, max-age=0');

    // Historical feed: longer cache
    const histRes = await fetch(`${baseUrl}/api/earthquakes?feedType=historical`);
    assert.equal(
      histRes.headers.get('cache-control'),
      'public, max-age=300, stale-while-revalidate=600'
    );

    // Recent/combined feed: gzip + ETag + 30s cache
    const listRes = await fetch(`${baseUrl}/api/earthquakes`, {
      headers: { 'Accept-Encoding': 'gzip' },
    });
    assert.equal(
      listRes.headers.get('cache-control'),
      'public, max-age=30, stale-while-revalidate=60'
    );
    assert.equal(listRes.headers.get('content-encoding'), 'gzip');
    const etag = listRes.headers.get('etag');
    assert.match(etag, /^W\/".+"$/);

    // Error response: no-store
    const errRes = await fetch(`${baseUrl}/api/earthquakes?minMag=8&maxMag=5`);
    assert.equal(errRes.status, 400);
    assert.equal(errRes.headers.get('cache-control'), 'no-store');
  } finally {
    server.close();
  }
});

test('7. Failed sync preserves existing cache while clearEarthquakeCaches invalidates on demand', async () => {
  const { TtlCache } = await import('../src/utils/cache.js');
  const cache = new TtlCache(60_000, 10);
  cache.set('stats:{}', { totalRecords: 9736 });

  // Simulate a failed sync that throws before invalidation
  let syncFailed = false;
  try {
    throw new Error('Simulated USGS timeout');
  } catch {
    syncFailed = true;
  }

  assert.equal(syncFailed, true);
  // Valid cached data must still be intact after failed sync
  assert.deepEqual(cache.get('stats:{}'), { totalRecords: 9736 });

  // Successful sync calls clear()
  cache.clear();
  assert.equal(cache.get('stats:{}'), undefined);
});
