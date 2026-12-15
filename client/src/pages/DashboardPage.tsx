import { Activity, BarChart3, Flame, Globe2 } from 'lucide-react';
import type {
  Earthquake,
  EarthquakeStatsResponse,
  FeedTypeOption,
  SortByOption,
  SortOrderOption,
  TimeRangeOption,
  ViewportBounds,
} from '../types/earthquake';
import { Sidebar } from '../components/Sidebar/Sidebar';
import { EarthquakeMap } from '../components/Map/EarthquakeMap';
import { EarthquakeDetailsPanel } from '../components/EarthquakeDetails/EarthquakeDetailsPanel';

interface DashboardPageProps {
  search: string;
  onSearchChange: (val: string) => void;
  minMag: number | undefined;
  onMinMagChange: (val: number | undefined) => void;
  timeRange: TimeRangeOption;
  onTimeRangeChange: (val: TimeRangeOption) => void;
  feedType: FeedTypeOption;
  onFeedTypeChange: (val: FeedTypeOption) => void;
  viewportBounds: ViewportBounds | null;
  onViewportBoundsChange: (bounds: ViewportBounds | null) => void;
  sortBy: SortByOption;
  order: SortOrderOption;
  onSortChange: (sortBy: SortByOption, order: SortOrderOption) => void;
  onResetFilters: () => void;
  earthquakes: Earthquake[];
  total: number;
  selectedEarthquake: Earthquake | null;
  onSelectEarthquake: (eq: Earthquake) => void;
  onClearSelection: () => void;
  onOpenFullDetails: (eq: Earthquake) => void;
  loadingList: boolean;
  loadingStats: boolean;
  loadingDetail: boolean;
  error: string | null;
  onRetry: () => void;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  stats: EarthquakeStatsResponse | null;
}

export function DashboardPage({
  search,
  onSearchChange,
  minMag,
  onMinMagChange,
  timeRange,
  onTimeRangeChange,
  feedType,
  onFeedTypeChange,
  viewportBounds,
  onViewportBoundsChange,
  sortBy,
  order,
  onSortChange,
  onResetFilters,
  earthquakes,
  total,
  selectedEarthquake,
  onSelectEarthquake,
  onClearSelection,
  onOpenFullDetails,
  loadingList,
  loadingStats,
  loadingDetail,
  error,
  onRetry,
  page,
  totalPages,
  onPageChange,
  stats,
}: DashboardPageProps) {
  const topRegions = stats?.geographicDistribution.slice(0, 3) || [];

  return (
    <main className="flex flex-1 flex-col min-h-0 lg:overflow-hidden bg-[#F8FAFC]">
      {/* Statistics Summary Row */}
      <section
        aria-label="Earthquake statistics"
        className="shrink-0 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 border-b border-[#E2E8F0] bg-[#FFFFFF] px-4 lg:px-6 py-3"
      >
        <div className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
              Total Earthquakes
            </p>
            <p className="text-lg font-bold text-[#0F172A]">
              {loadingStats ? '—' : (stats?.totalRecords ?? 0).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
              Average Magnitude
            </p>
            <p className="text-lg font-bold text-[#0F172A]">
              {loadingStats
                ? '—'
                : stats
                  ? `M ${stats.averageMagnitude.toFixed(2)}`
                  : '—'}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={!stats?.strongestEarthquake}
          onClick={() => {
            if (stats?.strongestEarthquake) {
              onSelectEarthquake(stats.strongestEarthquake);
            }
          }}
          className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-left hover:border-[#BFDBFE] hover:bg-[#EFF6FF] transition-colors disabled:cursor-default"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-[#DC2626]">
            <Flame className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
              Strongest Event
            </p>
            {loadingStats ? (
              <p className="text-lg font-bold text-[#0F172A]">—</p>
            ) : stats?.strongestEarthquake ? (
              <div className="flex items-baseline gap-1.5 truncate">
                <span className="text-base font-bold text-[#DC2626]">
                  M {stats.strongestEarthquake.magnitude.toFixed(1)}
                </span>
                <span className="truncate text-xs font-medium text-[#0F172A]">
                  {stats.strongestEarthquake.region}
                </span>
              </div>
            ) : (
              <p className="text-sm text-[#64748B]">None</p>
            )}
          </div>
        </button>

        <div className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-green-50 text-[#16A34A]">
            <Globe2 className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
              Top Regions
            </p>
            {loadingStats ? (
              <p className="text-sm text-[#64748B]">Loading...</p>
            ) : topRegions.length > 0 ? (
              <div className="mt-0.5 flex flex-wrap gap-1">
                {topRegions.map((reg) => (
                  <span
                    key={reg.region}
                    className="inline-flex items-center rounded border border-[#E2E8F0] bg-[#FFFFFF] px-1.5 py-0.5 text-[10px] font-medium text-[#0F172A]"
                  >
                    {reg.region} ({reg.count})
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#64748B]">No data</p>
            )}
          </div>
        </div>
      </section>

      {/* Main Split Workspace: Sidebar + Map */}
      <div className="flex flex-1 flex-col lg:flex-row min-h-0 lg:overflow-hidden">
        <Sidebar
          search={search}
          onSearchChange={onSearchChange}
          minMag={minMag}
          onMinMagChange={onMinMagChange}
          timeRange={timeRange}
          onTimeRangeChange={onTimeRangeChange}
          feedType={feedType}
          onFeedTypeChange={onFeedTypeChange}
          sortBy={sortBy}
          order={order}
          onSortChange={onSortChange}
          onResetFilters={onResetFilters}
          earthquakes={earthquakes}
          total={total}
          selectedId={selectedEarthquake?.eventId ?? null}
          onSelect={onSelectEarthquake}
          loading={loadingList}
          error={error}
          onRetry={onRetry}
          page={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />

        <div className="relative flex-1 min-h-[420px] lg:min-h-0">
          <EarthquakeMap
            earthquakes={earthquakes}
            selectedEarthquake={selectedEarthquake}
            onSelect={onSelectEarthquake}
            feedType={feedType}
            viewportBounds={viewportBounds}
            onViewportBoundsChange={onViewportBoundsChange}
          />

          <EarthquakeDetailsPanel
            earthquake={selectedEarthquake}
            loadingDetail={loadingDetail}
            onClose={onClearSelection}
            onOpenFullDetails={onOpenFullDetails}
          />
        </div>
      </div>
    </main>
  );
}
