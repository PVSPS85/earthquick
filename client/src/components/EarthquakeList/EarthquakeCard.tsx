import { memo } from 'react';
import { Clock, Layers, MapPin } from 'lucide-react';
import type { Earthquake } from '../../types/earthquake';
import { formatTimestamp, getMagnitudeStyle } from '../../utils/formatters';

interface EarthquakeCardProps {
  earthquake: Earthquake;
  isSelected: boolean;
  onSelect: (earthquake: Earthquake) => void;
}

export const EarthquakeCard = memo(function EarthquakeCard({
  earthquake,
  isSelected,
  onSelect,
}: EarthquakeCardProps) {
  const style = getMagnitudeStyle(earthquake.magnitude);

  return (
    <button
      type="button"
      onClick={() => onSelect(earthquake)}
      className={`w-full text-left rounded-lg border p-3 transition-all ${
        isSelected
          ? 'border-[#2563EB] bg-[#EFF6FF] shadow-sm ring-1 ring-[#2563EB]/20'
          : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#BFDBFE] hover:bg-[#F8FAFC]'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-11 w-12 shrink-0 flex-col items-center justify-center rounded-lg border ${style.badgeBg} ${style.badgeBorder}`}
        >
          <span className={`text-sm font-bold leading-none ${style.badgeText}`}>
            {earthquake.magnitude.toFixed(1)}
          </span>
          <span className="mt-0.5 text-[9px] font-medium uppercase tracking-wider text-[#64748B]">
            Mag
          </span>
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <p className="truncate text-xs font-semibold text-[#0F172A]">
            {earthquake.location}
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#64748B]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-[#2563EB]" />
              <span className="truncate max-w-[130px]">{earthquake.region}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Layers className="h-3 w-3 text-[#F59E0B]" />
              <span>{earthquake.depth.toFixed(1)} km</span>
            </span>
          </div>

          <div className="flex items-center gap-1 text-[10px] text-[#64748B]">
            <Clock className="h-3 w-3" />
            <span>{formatTimestamp(earthquake.timestamp)}</span>
          </div>
        </div>
      </div>
    </button>
  );
});
