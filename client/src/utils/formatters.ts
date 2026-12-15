export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
    timeZoneName: 'short',
  }).format(date);
}

export function formatLocalTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(date);
}

export function formatShortDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function formatCoordinates(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(3)}° ${latDir}, ${Math.abs(lng).toFixed(3)}° ${lngDir}`;
}

export function getMagnitudeStyle(magnitude: number): {
  color: string;
  fillColor: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  severity: string;
} {
  if (magnitude >= 7.0) {
    return {
      color: '#991B1B',
      fillColor: '#DC2626',
      badgeBg: 'bg-red-50',
      badgeText: 'text-red-700',
      badgeBorder: 'border-red-200',
      severity: 'Major',
    };
  }
  if (magnitude >= 6.5) {
    return {
      color: '#9A3412',
      fillColor: '#EA580C',
      badgeBg: 'bg-orange-50',
      badgeText: 'text-orange-700',
      badgeBorder: 'border-orange-200',
      severity: 'Strong',
    };
  }
  if (magnitude >= 6.0) {
    return {
      color: '#92400E',
      fillColor: '#F59E0B',
      badgeBg: 'bg-amber-50',
      badgeText: 'text-amber-700',
      badgeBorder: 'border-amber-200',
      severity: 'Strong',
    };
  }
  return {
    color: '#1E40AF',
    fillColor: '#2563EB',
    badgeBg: 'bg-blue-50',
    badgeText: 'text-blue-700',
    badgeBorder: 'border-blue-200',
    severity: 'Moderate',
  };
}

export function getMarkerRadius(magnitude: number): number {
  return Math.max(6, Math.min(22, Math.pow(Math.max(magnitude - 4.2, 1), 1.65) * 3.2));
}

export interface ParsedEventMetadata {
  title: string | null;
  magnitudeType: string | null;
  feltReports: string | null;
  tsunamiAlert: string | null;
  pagerAlert: string | null;
  status: string | null;
}

/**
 * Extracts structured metadata fields from the stored USGS description string
 * without inventing any missing values.
 */
export function parseEventMetadata(description?: string): ParsedEventMetadata {
  const result: ParsedEventMetadata = {
    title: null,
    magnitudeType: null,
    feltReports: null,
    tsunamiAlert: null,
    pagerAlert: null,
    status: null,
  };

  if (!description) return result;

  const parts = description.split('|').map((p) => p.trim()).filter(Boolean);
  for (const part of parts) {
    if (part.startsWith('Magnitude type:')) {
      result.magnitudeType = part.replace('Magnitude type:', '').trim();
    } else if (part.startsWith('Felt reports:')) {
      result.feltReports = part.replace('Felt reports:', '').trim();
    } else if (part.toLowerCase().includes('tsunami alert')) {
      result.tsunamiAlert = part;
    } else if (part.startsWith('PAGER alert:')) {
      result.pagerAlert = part.replace('PAGER alert:', '').trim();
    } else if (part.startsWith('Status:')) {
      result.status = part.replace('Status:', '').trim();
    } else if (!result.title) {
      result.title = part;
    }
  }

  return result;
}
