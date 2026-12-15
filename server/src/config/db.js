import { createClient } from '@supabase/supabase-js';

let supabaseClient = null;
let dbConnected = false;
let lastConnectionError = null;

/**
 * Initializes the Supabase client using server-side environment variables
 * and verifies connectivity against the earthquakes table.
 * Never logs or exposes SUPABASE_SERVICE_ROLE_KEY.
 */
export async function connectDB() {
  const url = process.env.SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceKey) {
    supabaseClient = null;
    dbConnected = false;
    lastConnectionError =
      'SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables must be set.';
    console.warn(`[DB] ${lastConnectionError} Running without database connection.`);
    return false;
  }

  try {
    supabaseClient = createClient(url, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const { error } = await supabaseClient
      .from('earthquakes')
      .select('id')
      .limit(1);

    if (error) {
      const msg = error.message || error.hint || error.code || 'Unknown Supabase error';
      dbConnected = false;
      lastConnectionError = msg;
      console.error('[DB] Supabase connection check failed:', msg);
      return false;
    }

    dbConnected = true;
    lastConnectionError = null;
    console.log('[DB] Supabase PostgreSQL connected.');
    return true;
  } catch (error) {
    dbConnected = false;
    lastConnectionError = error.message;
    console.error('[DB] Supabase initialization error:', error.message);
    return false;
  }
}

export function getSupabaseClient() {
  return supabaseClient;
}

export function getDBStatus() {
  return {
    connected: dbConnected,
    state: dbConnected ? 'connected' : 'disconnected',
    ...(lastConnectionError ? { error: lastConnectionError } : {}),
  };
}
