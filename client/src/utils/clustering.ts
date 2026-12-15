import type { Earthquake } from '../types/earthquake';

export interface EarthquakeCluster {
  id: string;
  latitude: number;
  longitude: number;
  count: number;
  maxMagnitude: number;
  earthquakes: Earthquake[];
}

/**
 * Lightweight zoom-aware spatial grid clustering so large global datasets
 * render smoothly without overlapping thousands of individual DOM/SVG nodes.
 */
export function clusterEarthquakes(
  earthquakes: Earthquake[],
  zoom: number
): EarthquakeCluster[] {
  if (earthquakes.length === 0) return [];

  // At high zoom levels or small datasets, render individual markers directly
  if (zoom >= 7 || earthquakes.length <= 45) {
    return earthquakes.map((eq) => ({
      id: eq.eventId,
      latitude: eq.latitude,
      longitude: eq.longitude,
      count: 1,
      maxMagnitude: eq.magnitude,
      earthquakes: [eq],
    }));
  }

  const cellSizeDeg = Math.max(2, 42 / Math.pow(2, zoom - 1));
  const buckets = new Map<string, Earthquake[]>();

  for (const eq of earthquakes) {
    const row = Math.floor((eq.latitude + 90) / cellSizeDeg);
    const col = Math.floor((eq.longitude + 180) / cellSizeDeg);
    const key = `${row}:${col}`;
    const list = buckets.get(key);
    if (list) {
      list.push(eq);
    } else {
      buckets.set(key, [eq]);
    }
  }

  const clusters: EarthquakeCluster[] = [];
  for (const [key, items] of buckets.entries()) {
    let latSum = 0;
    let lngSum = 0;
    let maxMagnitude = -Infinity;

    for (const item of items) {
      latSum += item.latitude;
      lngSum += item.longitude;
      if (item.magnitude > maxMagnitude) {
        maxMagnitude = item.magnitude;
      }
    }

    clusters.push({
      id: items.length === 1 ? items[0].eventId : `cluster_${key}`,
      latitude: latSum / items.length,
      longitude: lngSum / items.length,
      count: items.length,
      maxMagnitude,
      earthquakes: items,
    });
  }

  return clusters;
}
