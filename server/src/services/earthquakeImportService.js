import { getSupabaseClient } from '../config/db.js';
import { validateGeoJsonFeature } from '../seed/seedData.js';

const UPSERT_BATCH_SIZE = 200;

/**
 * Checks whether optional v3 columns (magnitude_type, source, etc.) exist
 * in the live Supabase table so imports succeed on both base and migrated schemas.
 */
async function supportsExtendedColumns(supabase) {
  const { error } = await supabase
    .from('earthquakes')
    .select('id, magnitude_type')
    .limit(1);

  return !error;
}

export function mapValidatedToRow(record, feature, includeExtended = false) {
  const baseRow = {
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

  if (!includeExtended) {
    return baseRow;
  }

  const props = feature?.properties || {};
  return {
    ...baseRow,
    magnitude_type: typeof props.magType === 'string' ? props.magType : null,
    source: 'USGS',
    source_updated_at:
      typeof props.updated === 'number' && Number.isFinite(props.updated)
        ? new Date(props.updated).toISOString()
        : null,
    event_url: typeof props.url === 'string' ? props.url : null,
    alert: typeof props.alert === 'string' ? props.alert : null,
    tsunami: props.tsunami === 1 ? 1 : 0,
    felt: typeof props.felt === 'number' ? props.felt : null,
    status: typeof props.status === 'string' ? props.status : null,
  };
}

/**
 * Validates and safely upserts USGS GeoJSON features into Supabase PostgreSQL
 * using event_id as the unique conflict key.
 */
export async function upsertUsgsFeatures(
  features,
  { supabase = getSupabaseClient() } = {}
) {
  if (!supabase) {
    throw new Error('Supabase client is not initialized.');
  }

  const extended = await supportsExtendedColumns(supabase);
  const validRowsById = new Map();
  const failed = [];

  for (const feature of features) {
    const validation = validateGeoJsonFeature(feature);
    if (!validation.valid) {
      failed.push({
        eventId: validation.eventId || null,
        error: validation.error,
      });
      continue;
    }

    const row = mapValidatedToRow(validation.record, feature, extended);
    validRowsById.set(row.event_id, row);
  }

  const dedupedRows = Array.from(validRowsById.values());
  const skippedInBatch = features.length - failed.length - dedupedRows.length;

  // Check which event_ids already exist to report inserted vs updated accurately
  const existingIds = new Set();
  for (let i = 0; i < dedupedRows.length; i += 500) {
    const idSlice = dedupedRows.slice(i, i + 500).map((r) => r.event_id);
    const { data, error } = await supabase
      .from('earthquakes')
      .select('event_id')
      .in('event_id', idSlice);

    if (error) {
      throw new Error(`Failed checking existing event_ids: ${error.message}`);
    }
    for (const row of data || []) {
      existingIds.add(row.event_id);
    }
  }

  let inserted = 0;
  let updated = 0;

  for (let i = 0; i < dedupedRows.length; i += UPSERT_BATCH_SIZE) {
    const batch = dedupedRows.slice(i, i + UPSERT_BATCH_SIZE);
    const { error } = await supabase
      .from('earthquakes')
      .upsert(batch, { onConflict: 'event_id' });

    if (error) {
      for (const row of batch) {
        failed.push({ eventId: row.event_id, error: error.message });
      }
      continue;
    }

    for (const row of batch) {
      if (existingIds.has(row.event_id)) {
        updated += 1;
      } else {
        inserted += 1;
      }
    }
  }

  return {
    totalFetched: features.length,
    valid: dedupedRows.length,
    inserted,
    updated,
    skippedDuplicates: skippedInBatch,
    failedCount: failed.length,
    failed: failed.slice(0, 20),
  };
}
