import { ArrowUpDown, RotateCcw } from 'lucide-react';
import type {
  FeedTypeOption,
  SortByOption,
  SortOrderOption,
  TimeRangeOption,
} from '../../types/earthquake';

interface FilterControlsProps {
  minMag: number | undefined;
  onMinMagChange: (val: number | undefined) => void;
  timeRange: TimeRangeOption;
  onTimeRangeChange: (val: TimeRangeOption) => void;
  feedType: FeedTypeOption;
  onFeedTypeChange: (val: FeedTypeOption) => void;
  region?: string;
  onRegionChange?: (val: string) => void;
  startDate?: string;
  onStartDateChange?: (val: string) => void;
  endDate?: string;
  onEndDateChange?: (val: string) => void;
  showExtended?: boolean;
  sortBy: SortByOption;
  order: SortOrderOption;
  onSortChange: (sortBy: SortByOption, order: SortOrderOption) => void;
  onReset: () => void;
}

const MAG_OPTIONS: { label: string; value: number | undefined }[] = [
  { label: 'All', value: undefined },
  { label: '2.5+', value: 2.5 },
  { label: '4.0+', value: 4.0 },
  { label: '4.5+', value: 4.5 },
  { label: '5.0+', value: 5.0 },
  { label: '6.0+', value: 6.0 },
  { label: '7.0+', value: 7.0 },
];

const TIME_OPTIONS: { label: string; value: TimeRangeOption }[] = [
  { label: 'All', value: 'all' },
  { label: '24h', value: '24h' },
  { label: '7d', value: '7d' },
  { label: '30d', value: '30d' },
];

const FEED_OPTIONS: { label: string; value: FeedTypeOption }[] = [
  { label: 'All', value: 'all' },
  { label: 'Recent (30d)', value: 'recent' },
  { label: 'Historical', value: 'historical' },
];

export function FilterControls({
  minMag,
  onMinMagChange,
  timeRange,
  onTimeRangeChange,
  feedType,
  onFeedTypeChange,
  region = '',
  onRegionChange,
  startDate = '',
  onStartDateChange,
  endDate = '',
  onEndDateChange,
  showExtended = false,
  sortBy,
  order,
  onSortChange,
  onReset,
}: FilterControlsProps) {
  const sortValue = `${sortBy}-${order}`;

  const handleSortSelect = (value: string) => {
    const [nextSortBy, nextOrder] = value.split('-') as [
      SortByOption,
      SortOrderOption,
    ];
    onSortChange(nextSortBy, nextOrder);
  };

  return (
    <div className="space-y-2.5">
      <div className="space-y-1">
        <span className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
          Magnitude
        </span>
        <div className="flex flex-wrap items-center gap-1">
          {MAG_OPTIONS.map((opt) => {
            const active = minMag === opt.value;
            return (
              <button
                key={opt.label}
                type="button"
                aria-pressed={active}
                onClick={() => onMinMagChange(opt.value)}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  active
                    ? 'bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]'
                    : 'bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0] hover:text-[#0F172A]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
          Dataset
        </span>
        <div className="flex items-center gap-1">
          {FEED_OPTIONS.map((opt) => {
            const active = feedType === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => onFeedTypeChange(opt.value)}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  active
                    ? 'bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]'
                    : 'bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0] hover:text-[#0F172A]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
          Window
        </span>
        <div className="flex items-center gap-1">
          {TIME_OPTIONS.map((opt) => {
            const active = timeRange === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => onTimeRangeChange(opt.value)}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  active
                    ? 'bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]'
                    : 'bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0] hover:text-[#0F172A]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {showExtended && (
        <div className="space-y-2 pt-1 border-t border-[#E2E8F0]">
          {onRegionChange && (
            <input
              type="text"
              value={region}
              onChange={(e) => onRegionChange(e.target.value)}
              placeholder="Filter by country or region (e.g., Japan, Chile)..."
              aria-label="Filter by country or region"
              className="w-full rounded-md border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-[11px] text-[#0F172A] placeholder-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
            />
          )}
          {onStartDateChange && onEndDateChange && (
            <div className="grid grid-cols-2 gap-1.5">
              <input
                type="date"
                value={startDate}
                onChange={(e) => onStartDateChange(e.target.value)}
                aria-label="Start date"
                className="w-full rounded-md border border-[#E2E8F0] bg-[#FFFFFF] px-2 py-1 text-[11px] text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
              <input
                type="date"
                value={endDate}
                onChange={(e) => onEndDateChange(e.target.value)}
                aria-label="End date"
                className="w-full rounded-md border border-[#E2E8F0] bg-[#FFFFFF] px-2 py-1 text-[11px] text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <div className="flex items-center gap-1.5 flex-1">
          <ArrowUpDown className="h-3.5 w-3.5 text-[#64748B] shrink-0" />
          <select
            value={sortValue}
            onChange={(e) => handleSortSelect(e.target.value)}
            aria-label="Sort earthquakes"
            className="w-full rounded-md border border-[#E2E8F0] bg-[#FFFFFF] px-2 py-1.5 text-[11px] text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
          >
            <option value="time-desc">Newest First</option>
            <option value="time-asc">Oldest First</option>
            <option value="magnitude-desc">Highest Magnitude</option>
            <option value="magnitude-asc">Lowest Magnitude</option>
          </select>
        </div>

        <button
          type="button"
          onClick={onReset}
          title="Reset all filters"
          className="flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-[11px] font-medium text-[#64748B] hover:text-[#2563EB] hover:border-[#BFDBFE] hover:bg-[#EFF6FF] transition-colors"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}
