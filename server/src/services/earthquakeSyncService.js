import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDB, getSupabaseClient } from '../config/db.js';
import {
  fetchUsgsHistoricalCatalog,
  fetchUsgsRecentFeeds,
} from './usgsService.js';
import { upsertUsgsFeatures } from './earthquakeImportService.js';
import { clearEarthquakeCaches } from './earthquakeService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SYNC_STATUS_PATH = path.resolve(__dirname, '../seed/sync_status.json');

export function readSyncStatus() {
  try {
    if (!fs.existsSync(SYNC_STATUS_PATH)) {
      return {
        lastSyncAt: null,
        lastHistoricalImportAt: null,
        lastRecentSyncAt: null,
        lastSummary: null,
      };
    }
    return JSON.parse(fs.readFileSync(SYNC_STATUS_PATH, 'utf8'));
  } catch {
    return {
      lastSyncAt: null,
      lastHistoricalImportAt: null,
      lastRecentSyncAt: null,
      lastSummary: null,
    };
  }
}

function writeSyncStatus(update) {
  const current = readSyncStatus();
  const next = {
    ...current,
    ...update,
    lastSyncAt: new Date().toISOString(),
  };
  fs.writeFileSync(SYNC_STATUS_PATH, JSON.stringify(next, null, 2));
  return next;
}

export async function runHistoricalImport({
  startDate,
  endDate,
  minMagnitude = 4.5,
  supabase,
} = {}) {
  const client = supabase || getSupabaseClient();
  const features = await fetchUsgsHistoricalCatalog({
    startDate,
    endDate,
    minMagnitude,
    onChunkFetched: (info) => {
      console.log(
        `[Historical] Chunk ${info.chunkIndex}/${info.totalChunks} (${info.starttime.slice(0, 10)}..${info.endtime.slice(0, 10)}): ${info.fetched} events`
      );
    },
  });

  const summary = await upsertUsgsFeatures(features, { supabase: client });
  clearEarthquakeCaches();
  writeSyncStatus({
    lastHistoricalImportAt: new Date().toISOString(),
    lastSummary: { type: 'historical', ...summary },
  });
  return summary;
}

export async function runRecentSync({ supabase } = {}) {
  const client = supabase || getSupabaseClient();
  const features = await fetchUsgsRecentFeeds();
  const summary = await upsertUsgsFeatures(features, { supabase: client });
  clearEarthquakeCaches();
  writeSyncStatus({
    lastRecentSyncAt: new Date().toISOString(),
    lastSummary: { type: 'recent', ...summary },
  });
  return summary;
}

async function main() {
  const mode = process.argv[2] || 'recent';
  const connected = await connectDB();
  if (!connected) {
    console.error('[Sync] Cannot run without Supabase connection.');
    process.exit(1);
  }

  try {
    if (mode === 'historical') {
      const summary = await runHistoricalImport();
      console.log('[Historical] Import complete:', summary);
    } else if (mode === 'recent') {
      const summary = await runRecentSync();
      console.log('[Recent] Sync complete:', summary);
    } else {
      console.error(`Unknown sync mode "${mode}". Use "historical" or "recent".`);
      process.exitCode = 1;
    }
  } catch (error) {
    console.error('[Sync] Failed:', error.message);
    process.exitCode = 1;
  }
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  main();
}
