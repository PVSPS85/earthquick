import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDB, getSupabaseClient } from '../config/db.js';
import { loadAndValidateGeoJson, DEFAULT_GEOJSON_PATH } from './seedData.js';

function toDatabaseRow(record) {
  return {
    event_id: record.eventId,
    magnitude: record.magnitude,
    location: record.location,
    region: record.region,
    latitude: record.latitude,
    longitude: record.longitude,
    depth: record.depth,
    timestamp: record.timestamp.toISOString(),
    description: record.description,
  };
}

/**
 * Idempotently imports validated historical earthquake records into Supabase PostgreSQL,
 * preventing duplicates by event_id and reporting import counts.
 */
export async function importHistoricalEarthquakes({
  filePath = DEFAULT_GEOJSON_PATH,
  supabase = getSupabaseClient(),
} = {}) {
  if (!supabase) {
    throw new Error('Supabase client is not initialized.');
  }

  const { total, validRecords, invalidRecords } = loadAndValidateGeoJson(filePath);
  const eventIds = validRecords.map((r) => r.eventId);

  const { data: existingRows, error: fetchErr } = await supabase
    .from('earthquakes')
    .select('event_id')
    .in('event_id', eventIds);

  if (fetchErr) {
    throw new Error(`Failed to check existing records: ${fetchErr.message}`);
  }

  const existingIds = new Set((existingRows || []).map((row) => row.event_id));
  const recordsToInsert = [];
  let skippedDuplicates = 0;

  for (const record of validRecords) {
    if (existingIds.has(record.eventId)) {
      skippedDuplicates += 1;
    } else {
      existingIds.add(record.eventId);
      recordsToInsert.push(record);
    }
  }

  let inserted = 0;
  const failed = [...invalidRecords];

  for (const record of recordsToInsert) {
    const { error: insertErr } = await supabase
      .from('earthquakes')
      .insert(toDatabaseRow(record));

    if (insertErr) {
      if (insertErr.code === '23505') {
        skippedDuplicates += 1;
      } else {
        failed.push({
          eventId: record.eventId,
          error: insertErr.message,
        });
      }
    } else {
      inserted += 1;
    }
  }

  return {
    total,
    valid: validRecords.length,
    inserted,
    skippedDuplicates,
    failedCount: failed.length,
    failed,
  };
}

async function runSeed() {
  const connected = await connectDB();
  if (!connected) {
    console.error('[Seed] Cannot run seed script without a Supabase connection.');
    process.exit(1);
  }

  try {
    const summary = await importHistoricalEarthquakes();
    console.log('[Seed] Import complete:', {
      total: summary.total,
      valid: summary.valid,
      inserted: summary.inserted,
      skippedDuplicates: summary.skippedDuplicates,
      failedCount: summary.failedCount,
    });
    if (summary.failed.length > 0) {
      console.warn('[Seed] Failed records:', summary.failed);
    }
  } catch (error) {
    console.error('[Seed] Import failed:', error.message);
    process.exitCode = 1;
  }
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  runSeed();
}
