import {
  Activity,
  ArrowLeft,
  Clock,
  Compass,
  ExternalLink,
  FileText,
  Globe2,
  Hash,
  Layers,
  MapPin,
  Radio,
  ShieldAlert,
} from 'lucide-react';
import { CircleMarker, LayerGroup, MapContainer, TileLayer } from 'react-leaflet';
import type { Earthquake } from '../../types/earthquake';
import {
  formatCoordinates,
  formatLocalTimestamp,
  formatTimestamp,
  getMagnitudeStyle,
  parseEventMetadata,
} from '../../utils/formatters';

interface EarthquakeDetailsViewProps {
  earthquake: Earthquake;
  loadingDetail: boolean;
  onBack: () => void;
}

export function EarthquakeDetailsView({
  earthquake,
  loadingDetail,
  onBack,
}: EarthquakeDetailsViewProps) {
  const style = getMagnitudeStyle(earthquake.magnitude);
  const meta = parseEventMetadata(earthquake.description);
  const usgsUrl = `https://earthquake.usgs.gov/earthquakes/eventpage/${encodeURIComponent(
    earthquake.eventId
  )}`;

  return (
    <main className="flex-1 overflow-y-auto bg-[#F8FAFC] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Map</span>
          </button>

          {loadingDetail && (
            <span className="text-xs font-medium text-[#2563EB]">
              Refreshing event details...
            </span>
          )}
        </div>

        {/* Event Overview Card */}
        <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div
                className={`flex h-16 w-20 shrink-0 flex-col items-center justify-center rounded-xl border ${style.badgeBg} ${style.badgeBorder}`}
              >
                <span className={`text-2xl font-bold leading-none ${style.badgeText}`}>
                  {earthquake.magnitude.toFixed(1)}
                </span>
                <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                  {style.severity}
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                  Earthquake Event Report
                </p>
                <h1 className="mt-1 text-xl sm:text-2xl font-bold text-[#0F172A]">
                  {earthquake.location}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
                    <span>Region: {earthquake.region}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono">
                    <Hash className="h-3.5 w-3.5 text-[#64748B]" />
                    <span>{earthquake.eventId}</span>
                  </span>
                </div>
              </div>
            </div>

            <a
              href={usgsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-2 text-xs font-semibold text-[#2563EB] hover:bg-blue-100 transition-colors"
            >
              <span>View on USGS</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </section>

        {/* Map + Geographic & Time Grid */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Focused Epicenter Map */}
          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] overflow-hidden shadow-sm flex flex-col">
            <div className="border-b border-[#E2E8F0] px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-[#2563EB]" />
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  Epicenter Location
                </h2>
              </div>
              <span className="font-mono text-[11px] text-[#64748B]">
                {formatCoordinates(earthquake.latitude, earthquake.longitude)}
              </span>
            </div>
            <div className="h-64 sm:h-72 w-full">
              <MapContainer
                key={earthquake.eventId}
                center={[earthquake.latitude, earthquake.longitude]}
                zoom={5}
                minZoom={2}
                maxZoom={12}
                scrollWheelZoom={false}
                className="h-full w-full z-10"
              >
                <LayerGroup>
                  <TileLayer
                    attribution="Tiles &copy; Esri"
                    url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
                  />
                  <TileLayer
                    attribution="Labels &copy; Esri"
                    url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
                  />
                </LayerGroup>
                <CircleMarker
                  center={[earthquake.latitude, earthquake.longitude]}
                  radius={12}
                  pathOptions={{
                    color: '#2563EB',
                    fillColor: style.fillColor,
                    fillOpacity: 0.9,
                    weight: 3,
                  }}
                />
              </MapContainer>
            </div>
          </section>

          {/* Geographic & Time Info */}
          <div className="space-y-4">
            <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#2563EB]" />
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  Geographic Information
                </h2>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Latitude
                  </dt>
                  <dd className="mt-1 font-mono font-semibold text-[#0F172A]">
                    {earthquake.latitude.toFixed(4)}°
                  </dd>
                </div>
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Longitude
                  </dt>
                  <dd className="mt-1 font-mono font-semibold text-[#0F172A]">
                    {earthquake.longitude.toFixed(4)}°
                  </dd>
                </div>
                <div className="col-span-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 flex items-center justify-between">
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Focal Depth
                    </dt>
                    <dd className="mt-1 font-semibold text-[#0F172A]">
                      {earthquake.depth.toFixed(2)} km
                    </dd>
                  </div>
                  <Layers className="h-4 w-4 text-[#F59E0B]" />
                </div>
              </dl>
            </section>

            <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#2563EB]" />
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  Time Information
                </h2>
              </div>
              <dl className="space-y-2.5 text-xs">
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    UTC Origin Time
                  </dt>
                  <dd className="mt-1 font-medium text-[#0F172A]">
                    {formatTimestamp(earthquake.timestamp)}
                  </dd>
                </div>
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Your Local Time
                  </dt>
                  <dd className="mt-1 font-medium text-[#0F172A]">
                    {formatLocalTimestamp(earthquake.timestamp)}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        </div>

        {/* Seismic, Impact & Source Information */}
        <div className="grid gap-6 md:grid-cols-3">
          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#2563EB]" />
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Seismic Information
              </h2>
            </div>
            <dl className="space-y-2 text-xs">
              <div>
                <dt className="text-[#64748B]">Magnitude Type</dt>
                <dd className="font-semibold text-[#0F172A]">
                  {meta.magnitudeType || 'Not available'}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Review Status</dt>
                <dd className="font-semibold text-[#0F172A] capitalize">
                  {meta.status || 'Not available'}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Severity Classification</dt>
                <dd className="font-semibold text-[#0F172A]">
                  {style.severity} (M {earthquake.magnitude.toFixed(1)})
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-[#F59E0B]" />
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Impact Information
              </h2>
            </div>
            <dl className="space-y-2 text-xs">
              <div>
                <dt className="text-[#64748B]">Felt Reports</dt>
                <dd className="font-semibold text-[#0F172A]">
                  {meta.feltReports || 'Not available'}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Tsunami Alert</dt>
                <dd className="font-semibold text-[#0F172A]">
                  {meta.tsunamiAlert || 'Not available'}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">PAGER Alert Level</dt>
                <dd className="font-semibold text-[#0F172A] capitalize">
                  {meta.pagerAlert || 'Not available'}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <Radio className="h-4 w-4 text-[#16A34A]" />
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Source &amp; Attribution
              </h2>
            </div>
            <dl className="space-y-2 text-xs">
              <div>
                <dt className="text-[#64748B]">Source Event ID</dt>
                <dd className="font-mono font-semibold text-[#0F172A]">
                  {earthquake.eventId}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Data Attribution</dt>
                <dd className="font-medium text-[#0F172A]">
                  U.S. Geological Survey (USGS) 2024 Historical GeoJSON Archive
                </dd>
              </div>
              {earthquake.description && (
                <div>
                  <dt className="text-[#64748B] flex items-center gap-1">
                    <FileText className="h-3 w-3" />
                    <span>Raw Metadata</span>
                  </dt>
                  <dd className="mt-0.5 text-[11px] text-[#475569]">
                    {earthquake.description}
                  </dd>
                </div>
              )}
            </dl>
          </section>
        </div>
      </div>
    </main>
  );
}
