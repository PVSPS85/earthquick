import {
  AlertTriangle,
  Database,
  ExternalLink,
  Globe2,
  Layers,
  MapPin,
  Server,
} from 'lucide-react';
import { formatTimestamp } from '../utils/formatters';

interface DataSourcesPageProps {
  referenceTime: string | null;
  totalRecords: number;
}

export function DataSourcesPage({
  referenceTime,
  totalRecords,
}: DataSourcesPageProps) {
  return (
    <main className="flex-1 overflow-y-auto bg-[#F8FAFC] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header Card */}
        <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB]">
              <Database className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
                Data &amp; Sources Transparency
              </h1>
              <p className="mt-1 text-sm text-[#64748B]">
                How EarthQuick collects, stores, processes, and visualizes historical earthquake
                data.
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <AlertTriangle className="h-4 w-4 text-[#F59E0B] shrink-0 mt-0.5" />
            <div>
              <p>
                <strong>Historical Archive Notice:</strong> EarthQuick currently serves{' '}
                <strong>{totalRecords || 45}</strong> historical USGS earthquake records from 2024.
                It is <strong>not</strong> a live earthquake monitoring feed and does not receive
                real-time seismic telemetry.
              </p>
              {referenceTime && (
                <p className="mt-1 text-[11px]">
                  Dataset Reference Timestamp:{' '}
                  <strong className="font-mono">{formatTimestamp(referenceTime)}</strong>
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Core Explanations Grid */}
        <div className="grid gap-5 md:grid-cols-2">
          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm space-y-2">
            <h2 className="text-sm font-bold text-[#0F172A]">
              1. What EarthQuick Does
            </h2>
            <p className="text-xs leading-relaxed text-[#475569]">
              EarthQuick provides an interactive geospatial interface for exploring historical
              earthquake records, filtering by magnitude and time window, inspecting event-level
              metadata, and learning official earthquake safety and preparedness practices.
            </p>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm space-y-2">
            <h2 className="text-sm font-bold text-[#0F172A]">
              2. Origin of Earthquake Records
            </h2>
            <p className="text-xs leading-relaxed text-[#475569]">
              All records originate from a one-time static GeoJSON export from the{' '}
              <strong>U.S. Geological Survey (USGS)</strong> Earthquake Hazards Program covering
              significant global M5.8+ events in 2024, preserving original USGS event IDs,
              coordinates, magnitudes, depths, and timestamps.
            </p>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm space-y-2">
            <h2 className="text-sm font-bold text-[#0F172A]">
              3. How Earthquake Magnitude Works
            </h2>
            <p className="text-xs leading-relaxed text-[#475569]">
              Magnitude (typically Moment Magnitude, <em>Mw</em> / <em>mww</em>) measures the energy
              released at the earthquake source on a logarithmic scale. Each whole-number increase
              represents roughly 10 times larger wave amplitude and approximately 32 times more
              energy release.
            </p>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm space-y-2">
            <div className="flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-[#F59E0B]" />
              <h2 className="text-sm font-bold text-[#0F172A]">
                4. What Earthquake Depth Means
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-[#475569]">
              Focal depth is the distance below Earth’s surface where fault rupture begins: shallow
              (0–70 km), intermediate (70–300 km), and deep (&gt; 300 km). Shallow earthquakes
              generally produce stronger surface shaking for a given magnitude.
            </p>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm space-y-2">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#2563EB]" />
              <h2 className="text-sm font-bold text-[#0F172A]">
                5. What the Map Markers Represent
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-[#475569]">
              Each circle marker is plotted at the event’s reported epicenter (latitude/longitude).
              Marker radius scales with magnitude, while color indicates severity: blue (&lt; 6.0),
              amber/orange (6.0–6.9), and red (7.0+).
            </p>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm space-y-2">
            <h2 className="text-sm font-bold text-[#0F172A]">
              6. Historical Data Processing
            </h2>
            <p className="text-xs leading-relaxed text-[#475569]">
              During seeding, each GeoJSON feature is validated for coordinate bounds, finite
              magnitude, non-negative depth, and valid ISO timestamps. Duplicate records are
              prevented using a unique constraint on <code className="font-mono">event_id</code>.
            </p>
          </section>
        </div>

        {/* Supabase Architecture & Limitations */}
        <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <Server className="h-4 w-4 text-[#2563EB]" />
            <h2 className="text-sm font-bold text-[#0F172A]">
              7. Backend &amp; Supabase PostgreSQL Communication
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-[#475569]">
            The React frontend never connects directly to the database. All search, magnitude
            filtering, historical time-window filtering (evaluated relative to the dataset’s latest
            timestamp), sorting, pagination, and full-dataset statistics are requested from the
            Express REST API, which queries Supabase PostgreSQL via{' '}
            <code className="font-mono">@supabase/supabase-js</code> using server-side credentials
            protected by Row Level Security.
          </p>
        </section>

        <div className="grid gap-5 md:grid-cols-2">
          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm space-y-2">
            <h2 className="text-sm font-bold text-[#0F172A]">
              8. Dataset Limitations
            </h2>
            <ul className="space-y-1.5 text-xs text-[#475569] list-disc list-inside leading-relaxed">
              <li>Contains 45 historical M5.8+ records from 2024 only.</li>
              <li>Not a real-time seismic feed or early-warning system.</li>
              <li>Does not include lower-magnitude local tremors (&lt; M5.8).</li>
              <li>Does not predict future earthquakes.</li>
            </ul>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm space-y-2.5">
            <div className="flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-[#2563EB]" />
              <h2 className="text-sm font-bold text-[#0F172A]">
                9. Data Attribution &amp; External References
              </h2>
            </div>
            <ul className="space-y-2 text-xs text-[#475569]">
              <li>
                <a
                  href="https://earthquake.usgs.gov/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#2563EB] hover:underline"
                >
                  <span>USGS Earthquake Hazards Program</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <span className="block text-[11px] text-[#64748B]">
                  Historical earthquake catalog and scientific magnitude/safety references.
                </span>
              </li>
              <li>
                <span className="font-medium text-[#0F172A]">
                  Basemap Tiles: Esri &amp; OpenStreetMap Contributors
                </span>
                <span className="block text-[11px] text-[#64748B]">
                  Esri Light/Dark Canvas, Esri World Imagery, and OpenStreetMap Standard tiles.
                </span>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
