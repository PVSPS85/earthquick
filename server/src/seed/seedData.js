import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DEFAULT_GEOJSON_PATH = path.resolve(
  __dirname,
  'historical_earthquakes.geojson'
);

/**
 * Extracts a normalized region name from a USGS place string
 * (e.g., "25 km SE of Tinogasta, Argentina" -> "Argentina").
 */
export function extractRegion(place) {
  if (!place || typeof place !== 'string') return 'Unknown';
  const parts = place.split(',');
  if (parts.length > 1) {
    return parts[parts.length - 1].trim() || place.trim();
  }
  return place.trim();
}

/**
 * Builds a concise description from genuine USGS GeoJSON properties.
 */
function buildDescription(props = {}) {
  const details = [];
  if (props.title) details.push(props.title);
  if (props.magType) details.push(`Magnitude type: ${props.magType}`);
  if (typeof props.felt === 'number' && props.felt > 0) {
    details.push(`Felt reports: ${props.felt}`);
  }
  if (props.tsunami === 1) details.push('Tsunami alert issued');
  if (props.alert) details.push(`PAGER alert: ${props.alert}`);
  if (props.status) details.push(`Status: ${props.status}`);
  return details.join(' | ');
}

/**
 * Validates and transforms a single USGS GeoJSON feature into an Earthquake record.
 */
export function validateGeoJsonFeature(feature) {
  if (!feature || feature.type !== 'Feature') {
    return { valid: false, error: 'Invalid GeoJSON feature object' };
  }

  const eventId = typeof feature.id === 'string' ? feature.id.trim() : '';
  const props = feature.properties || {};
  const coords = feature.geometry?.coordinates;

  if (!eventId) {
    return { valid: false, error: 'Missing feature.id (eventId)' };
  }

  if (typeof props.mag !== 'number' || !Number.isFinite(props.mag)) {
    return { valid: false, eventId, error: 'Invalid or missing magnitude' };
  }

  if (props.mag < -2 || props.mag > 12) {
    return { valid: false, eventId, error: `Magnitude out of range: ${props.mag}` };
  }

  const location = typeof props.place === 'string' ? props.place.trim() : '';
  if (!location) {
    return { valid: false, eventId, error: 'Missing properties.place (location)' };
  }

  if (!Array.isArray(coords) || coords.length < 3) {
    return { valid: false, eventId, error: 'Invalid geometry.coordinates' };
  }

  const [longitude, latitude, rawDepth] = coords;

  if (
    typeof latitude !== 'number' ||
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90
  ) {
    return { valid: false, eventId, error: `Invalid latitude: ${latitude}` };
  }

  if (
    typeof longitude !== 'number' ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    return { valid: false, eventId, error: `Invalid longitude: ${longitude}` };
  }

  if (typeof rawDepth !== 'number' || !Number.isFinite(rawDepth)) {
    return { valid: false, eventId, error: `Invalid depth: ${rawDepth}` };
  }

  const depth = Math.max(0, Number(rawDepth.toFixed(2)));
  const timestamp = new Date(props.time);
  if (Number.isNaN(timestamp.getTime())) {
    return { valid: false, eventId, error: `Invalid timestamp: ${props.time}` };
  }

  return {
    valid: true,
    record: {
      eventId,
      magnitude: Number(props.mag.toFixed(2)),
      location,
      region: extractRegion(location),
      latitude,
      longitude,
      depth,
      timestamp,
      description: buildDescription(props),
    },
  };
}

/**
 * Reads and validates a local USGS GeoJSON file.
 */
export function loadAndValidateGeoJson(filePath = DEFAULT_GEOJSON_PATH) {
  if (!fs.existsSync(filePath)) {
    throw new Error(
      `GeoJSON dataset not found at "${filePath}". ` +
        'Obtain a one-time USGS GeoJSON export (e.g., from https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&...) ' +
        'and save it to server/src/seed/historical_earthquakes.geojson.'
    );
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(raw);

  if (!parsed || !Array.isArray(parsed.features)) {
    throw new Error('Invalid GeoJSON format: expected a FeatureCollection with a features array.');
  }

  const validRecords = [];
  const invalidRecords = [];

  for (const feature of parsed.features) {
    const result = validateGeoJsonFeature(feature);
    if (result.valid) {
      validRecords.push(result.record);
    } else {
      invalidRecords.push({
        eventId: result.eventId || null,
        error: result.error,
      });
    }
  }

  return {
    total: parsed.features.length,
    validRecords,
    invalidRecords,
  };
}
