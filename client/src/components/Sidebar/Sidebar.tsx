import type {
  Earthquake,
  FeedTypeOption,
  SortByOption,
  SortOrderOption,
  TimeRangeOption,
} from '../../types/earthquake';
import { SearchBar } from '../Search/SearchBar';
import { FilterControls } from '../Filters/FilterControls';
import { EarthquakeList } from '../EarthquakeList/EarthquakeList';

interface SidebarProps {
  search: string;
  onSearchChange: (val: string) => void;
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
  showExtendedFilters?: boolean;
  sortBy: SortByOption;
  order: SortOrderOption;
  onSortChange: (sortBy: SortByOption, order: SortOrderOption) => void;
  onResetFilters: () => void;
  earthquakes: Earthquake[];
  total: number;
  selectedId: string | null;
  onSelect: (earthquake: Earthquake) => void;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Sidebar({
  search,
  onSearchChange,
  minMag,
  onMinMagChange,
  timeRange,
  onTimeRangeChange,
  feedType,
  onFeedTypeChange,
  region,
  onRegionChange,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
  showExtendedFilters = false,
  sortBy,
  order,
  onSortChange,
  onResetFilters,
  earthquakes,
  total,
  selectedId,
  onSelect,
  loading,
  error,
  onRetry,
  page,
  totalPages,
  onPageChange,
}: SidebarProps) {
  return (
    <aside className="flex h-[460px] lg:h-full w-full lg:w-[370px] xl:w-[390px] shrink-0 flex-col border-b lg:border-b-0 lg:border-r border-[#E2E8F0] bg-[#FFFFFF]">
      <div className="shrink-0 space-y-3 border-b border-[#E2E8F0] p-3.5 bg-[#F8FAFC]/60">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
            Earthquake Feed
          </h2>
          <span className="rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
            {total.toLocaleString()} {total === 1 ? 'event' : 'events'}
          </span>
        </div>

        <SearchBar value={search} onChange={onSearchChange} />

        <FilterControls
          minMag={minMag}
          onMinMagChange={onMinMagChange}
          timeRange={timeRange}
          onTimeRangeChange={onTimeRangeChange}
          feedType={feedType}
          onFeedTypeChange={onFeedTypeChange}
          region={region}
          onRegionChange={onRegionChange}
          startDate={startDate}
          onStartDateChange={onStartDateChange}
          endDate={endDate}
          onEndDateChange={onEndDateChange}
          showExtended={showExtendedFilters}
          sortBy={sortBy}
          order={order}
          onSortChange={onSortChange}
          onReset={onResetFilters}
        />
      </div>

      <EarthquakeList
        earthquakes={earthquakes}
        selectedId={selectedId}
        onSelect={onSelect}
        loading={loading}
        error={error}
        onRetry={onRetry}
        onResetFilters={onResetFilters}
        page={page}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </aside>
  );
}
