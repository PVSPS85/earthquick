import {
  Activity,
  Cpu,
  Database,
  Globe2,
  Layers,
  ShieldAlert,
} from 'lucide-react';

interface AboutSectionProps {
  onBackToOverview: () => void;
}

export function AboutSection({ onBackToOverview }: AboutSectionProps) {
  return (
    <main className="flex-1 overflow-y-auto bg-[#F8FAFC] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB]">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A]">
                About <span className="text-[#2563EB]">EARTHQUICK</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B]">
                Earthquake Intelligence, Geospatial Exploration &amp; Preparedness Platform
              </p>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#334155]">
            EarthQuick is an educational and analytical earthquake exploration platform inspired by
            the USGS Latest Earthquakes monitoring interface. Its purpose is to make historical
            seismic data easy to inspect on an interactive world map while providing accessible,
            verified earthquake safety and preparedness guidance in one place.
          </p>
        </section>

        <div className="grid gap-4 sm:grid-cols-2">
          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm space-y-2.5">
            <div className="flex items-center gap-2 text-[#2563EB]">
              <Globe2 className="h-5 w-5" />
              <h2 className="text-sm font-bold text-[#0F172A]">
                Main Capabilities
              </h2>
            </div>
            <ul className="space-y-1.5 text-xs leading-relaxed text-[#475569] list-disc list-inside">
              <li>Interactive world map with Light Canvas, OpenStreetMap, Dark Canvas, and Satellite layers.</li>
              <li>In-app search by location, region, or USGS event ID.</li>
              <li>Magnitude, historical time-window, and sorting filters.</li>
              <li>Full-dataset statistics and regional distribution breakdowns.</li>
              <li>Dedicated Event Reports and an interactive Safety &amp; Preparedness Center.</li>
            </ul>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm space-y-2.5">
            <div className="flex items-center gap-2 text-[#2563EB]">
              <Cpu className="h-5 w-5" />
              <h2 className="text-sm font-bold text-[#0F172A]">
                Technology Stack
              </h2>
            </div>
            <ul className="space-y-1.5 text-xs leading-relaxed text-[#475569] list-disc list-inside">
              <li>
                <strong>Frontend:</strong> React 18, TypeScript, Vite, Tailwind CSS, Leaflet &amp; React-Leaflet.
              </li>
              <li>
                <strong>Backend:</strong> Node.js, Express.js REST API.
              </li>
              <li>
                <strong>Database:</strong> Supabase PostgreSQL (<code className="font-mono">@supabase/supabase-js</code>).
              </li>
              <li>
                <strong>Dataset:</strong> 45 genuine historical 2024 USGS GeoJSON records.
              </li>
            </ul>
          </section>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm space-y-2">
            <div className="flex items-center gap-2 text-[#2563EB]">
              <Layers className="h-4 w-4" />
              <h2 className="text-sm font-bold text-[#0F172A]">
                Architecture Overview
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-[#475569]">
              The frontend communicates exclusively with the Express REST API, which validates query
              parameters, queries Supabase PostgreSQL securely using server-side credentials, and
              returns normalized JSON responses.
            </p>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm space-y-2">
            <div className="flex items-center gap-2 text-[#2563EB]">
              <Database className="h-4 w-4" />
              <h2 className="text-sm font-bold text-[#0F172A]">
                Data &amp; Safety Sources
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-[#475569]">
              Seismic records are sourced from the U.S. Geological Survey (USGS) 2024 GeoJSON
              archive. Preparedness guidance is adapted from USGS, Ready.gov, and NDMA India.
            </p>
          </section>
        </div>

        <section className="rounded-xl border border-amber-200 bg-amber-50 p-5 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-[#F59E0B] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-amber-900">
              Educational &amp; Demonstration Disclaimer
            </h2>
            <p className="text-xs leading-relaxed text-amber-800">
              EarthQuick uses static historical demonstration data from 2024 and does not provide
              real-time earthquake monitoring, early warning, or earthquake prediction.
            </p>
          </div>
        </section>

        <div>
          <button
            type="button"
            onClick={onBackToOverview}
            className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            Return to Overview Map
          </button>
        </div>
      </div>
    </main>
  );
}
