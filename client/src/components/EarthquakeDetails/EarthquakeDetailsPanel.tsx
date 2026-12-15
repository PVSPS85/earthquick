import {
  ArrowUpRight,
  Clock,
  Compass,
  FileText,
  Hash,
  Layers,
  MapPin,
  X,
} from 'lucide-react';
import type { Earthquake } from '../../types/earthquake';
import {
  formatCoordinates,
  formatTimestamp,
  getMagnitudeStyle,
} from '../../utils/formatters';

interface EarthquakeDetailsPanelProps {
  earthquake: Earthquake | null;
  loadingDetail: boolean;
  onClose: () => void;
  onOpenFullDetails: (earthquake: Earthquake) => void;
}

export function EarthquakeDetailsPanel({
  earthquake,
  loadingDetail,
  onClose,
  onOpenFullDetails,
}: EarthquakeDetailsPanelProps) {
  if (!earthquake) return null;

  const style = getMagnitudeStyle(earthquake.magnitude);

  return (
    <section
      aria-label="Selected earthquake details"
      className="absolute bottom-4 right-4 z-20 w-[calc(100%-2rem)] max-w-sm max-h-[340px] sm:max-h-none overflow-y-auto rounded-xl border border-[#E2E8F0] bg-[#FFFFFF]/95 p-4 shadow-lg backdrop-blur-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-12 w-14 shrink-0 flex-col items-center justify-center rounded-lg border ${style.badgeBg} ${style.badgeBorder}`}
          >
            <span className={`text-lg font-bold leading-none ${style.badgeText}`}>
              {earthquake.magnitude.toFixed(1)}
            </span>
            <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#64748B]">
              {style.severity}
            </span>
          </div>

          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#2563EB]">
              Selected Event
            </p>
            <h3 className="text-sm font-semibold text-[#0F172A] leading-snug">
              {earthquake.location}
            </h3>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close earthquake details"
          className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 text-[#64748B] hover:border-[#2563EB] hover:text-[#0F172A] transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
          <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
            <MapPin className="h-3 w-3 text-[#2563EB]" />
            <span>Region</span>
          </div>
          <p className="mt-1 font-medium text-[#0F172A] truncate">
            {earthquake.region}
          </p>
        </div>

        <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
          <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
            <Layers className="h-3 w-3 text-[#F59E0B]" />
            <span>Depth</span>
          </div>
          <p className="mt-1 font-medium text-[#0F172A]">
            {earthquake.depth.toFixed(2)} km
          </p>
        </div>

        <div className="col-span-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
          <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
            <Compass className="h-3 w-3 text-[#2563EB]" />
            <span>Coordinates</span>
          </div>
          <p className="mt-1 font-mono text-[11px] text-[#0F172A]">
            {formatCoordinates(earthquake.latitude, earthquake.longitude)}
            <span className="ml-2 text-[#64748B]">
              ({earthquake.latitude.toFixed(4)}, {earthquake.longitude.toFixed(4)})
            </span>
          </p>
        </div>

        <div className="col-span-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
          <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
            <Clock className="h-3 w-3 text-[#2563EB]" />
            <span>Origin Time (UTC)</span>
          </div>
          <p className="mt-1 text-[11px] font-medium text-[#0F172A]">
            {formatTimestamp(earthquake.timestamp)}
          </p>
        </div>
      </div>

      {earthquake.description && (
        <div className="mt-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
          <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
            <FileText className="h-3 w-3 text-[#2563EB]" />
            <span>Event Metadata</span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-[#475569] line-clamp-2">
            {earthquake.description}
          </p>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-2 pt-1">
        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#64748B]">
          <Hash className="h-3 w-3" />
          {earthquake.eventId}
          {loadingDetail && (
            <span className="ml-1 text-[#2563EB]">· Syncing</span>
          )}
        </span>

        <button
          type="button"
          onClick={() => onOpenFullDetails(earthquake)}
          className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          <span>Full Event Report</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
}
