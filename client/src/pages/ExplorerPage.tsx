import { useState } from 'react';
import {
  Activity,
  BarChart2,
  Calendar,
  Globe2,
  Layers,
  Maximize2,
  Minimize2,
  TrendingUp,
} from 'lucide-react';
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
import { formatShortDate, formatTimestamp } from '../utils/formatters';

interface ExplorerPageProps {
  search: string;
  onSearchChange: (val: string) => void;
  region: string;
  onRegionChange: (val: string) => void;
  minMag: number | undefined;
  onMinMagChange: (val: number | undefined) => void;
  timeRange: TimeRangeOption;
  onTimeRangeChange: (val: TimeRangeOption) => void;
  feedType: FeedTypeOption;
  onFeedTypeChange: (val: FeedTypeOption) => void;
  startDate: string;
  onStartDateChange: (val: string) => void;
  endDate: string;
  onEndDateChange: (val: string) => void;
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

export function ExplorerPage({
  search,
  onSearchChange,
  region,
  onRegionChange,
  minMag,
  onMinMagChange,
  timeRange,
  onTimeRangeChange,
  feedType,
  onFeedTypeChange,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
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
}: ExplorerPageProps) {
  const [fullWidthMap, setFullWidthMap] = useState(false);

  const magBuckets = stats?.magnitudeDistribution || [];
  const maxMagCount = Math.max(1, ...magBuckets.map((b) => b.count));

  const topCountries = (
    stats?.countryDistribution ||
    stats?.geographicDistribution ||
    []
  ).slice(0, 6);
  const maxRegionCount = Math.max(1, ...topCountries.map((r) => r.count));

  const depthBuckets = stats?.depthDistribution || [];
  const monthlyFrequency = stats?.monthlyFrequency || [];
  const yearlyFrequency = stats?.yearlyFrequency || [];

  const strongestTop = [...earthquakes]
    .sort((a, b) => b.magnitude - a.magnitude)
    .slice(0, 5);

  return (
    <main className="flex-1 overflow-y-auto bg-[#F8FAFC]">
      {/* Explorer Header Bar */}
      <div className="border-b border-[#E2E8F0] bg-[#FFFFFF] px-4 lg:px-6 py-4">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-[#0F172A]">
              Global Earthquake Explorer
            </h1>
            <p className="text-xs text-[#64748B]">
              Worldwide historical archive &amp; recent 30-day USGS activity with spatial clustering.
              {stats?.lastSyncAt && (
                <span className="ml-2 text-[#0F172A]">
                  Last sync: <strong>{formatTimestamp(stats.lastSyncAt)}</strong>
                </span>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setFullWidthMap((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB] hover:bg-[#EFF6FF] transition-colors"
          >
            {fullWidthMap ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Show Feed Sidebar</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Full-Width Map</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Interactive Map + Optional Sidebar */}
      <section className="mx-auto max-w-7xl px-4 lg:px-6 py-5 space-y-6">
        <div className="flex flex-col lg:flex-row rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-sm overflow-hidden min-h-[540px] lg:h-[580px]">
          {!fullWidthMap && (
            <Sidebar
              search={search}
              onSearchChange={onSearchChange}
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
              showExtendedFilters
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
          )}

          <div className="relative flex-1 min-h-[420px] lg:min-h-0">
            <EarthquakeMap
              earthquakes={earthquakes}
              selectedEarthquake={selectedEarthquake}
              onSelect={onSelectEarthquake}
              feedType={feedType}
              viewportBounds={viewportBounds}
              onViewportBoundsChange={onViewportBoundsChange}
              heightClassName="h-[420px] lg:h-full"
            />
            <EarthquakeDetailsPanel
              earthquake={selectedEarthquake}
              loadingDetail={loadingDetail}
              onClose={onClearSelection}
              onOpenFullDetails={onOpenFullDetails}
            />
          </div>
        </div>

        {/* Summary KPI Strip (Computed Across Complete Filtered Dataset) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-sm">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
              Matching Records
            </p>
            <p className="mt-1 text-xl font-bold text-[#0F172A]">
              {loadingStats ? '—' : (stats?.totalRecords ?? 0).toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-sm">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
              Filtered Average Mag
            </p>
            <p className="mt-1 text-xl font-bold text-[#0F172A]">
              {loadingStats
                ? '—'
                : stats
                  ? `M ${stats.averageMagnitude.toFixed(2)}`
                  : '—'}
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-sm">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
              Recent Activity (30d)
            </p>
            <p className="mt-1 text-xl font-bold text-[#2563EB]">
              {loadingStats
                ? '—'
                : (stats?.recentActivityCount ?? 0).toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-sm">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
              Strongest in Filter
            </p>
            <p className="mt-1 text-xl font-bold text-[#DC2626] truncate">
              {loadingStats
                ? '—'
                : stats?.strongestEarthquake
                  ? `M ${stats.strongestEarthquake.magnitude.toFixed(1)}`
                  : '—'}
            </p>
          </div>
        </div>

        {/* Dataset Analytics Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Magnitude Distribution */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BarChart2 className="h-4 w-4 text-[#2563EB]" />
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  Magnitude Distribution (Full Filtered Dataset)
                </h2>
              </div>
              <span className="text-[11px] text-[#64748B]">
                {(stats?.totalRecords ?? 0).toLocaleString()} events
              </span>
            </div>
            <div className="space-y-3">
              {magBuckets.map((bucket) => (
                <div key={bucket.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#0F172A]">
                      {bucket.label}
                    </span>
                    <span className="text-[#64748B]">
                      {bucket.count.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2563EB] transition-all"
                      style={{
                        width: `${Math.round((bucket.count / maxMagCount) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Country / Regional Distribution */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-[#16A34A]" />
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  Top Regions &amp; Countries (Full Filtered Dataset)
                </h2>
              </div>
            </div>
            {topCountries.length === 0 ? (
              <p className="text-xs text-[#64748B]">No region data available.</p>
            ) : (
              <div className="space-y-3">
                {topCountries.map((reg) => (
                  <div key={reg.region} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[#0F172A]">
                        {reg.region}
                      </span>
                      <span className="text-[#64748B]">
                        {reg.count.toLocaleString()} events (max M{' '}
                        {reg.maxMagnitude.toFixed(1)})
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#16A34A] transition-all"
                        style={{
                          width: `${Math.round((reg.count / maxRegionCount) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Depth, Monthly & Yearly Frequency */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#F59E0B]" />
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Focal Depth &amp; Temporal Frequency
              </h2>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {depthBuckets.map((d) => (
                <div
                  key={d.label}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-center"
                >
                  <p className="text-lg font-bold text-[#0F172A]">
                    {d.count.toLocaleString()}
                  </p>
                  <p className="mt-0.5 text-[10px] leading-tight text-[#64748B]">
                    {d.label}
                  </p>
                </div>
              ))}
            </div>

            {yearlyFrequency.length > 0 && (
              <div className="pt-2 border-t border-[#E2E8F0]">
                <p className="mb-2 text-xs font-semibold text-[#0F172A] flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span>Yearly Frequency</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {yearlyFrequency.map((y) => (
                    <span
                      key={y.year}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] text-[#0F172A]"
                    >
                      <span className="font-mono text-[#64748B]">{y.year}</span>
                      <strong className="text-[#2563EB]">
                        {y.count.toLocaleString()}
                      </strong>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {monthlyFrequency.length > 0 && (
              <div className="pt-2 border-t border-[#E2E8F0]">
                <p className="mb-2 text-xs font-semibold text-[#0F172A] flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span>Monthly Frequency (Recent 12 Months)</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {monthlyFrequency.slice(-12).map((m) => (
                    <span
                      key={m.month}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-[10px] text-[#0F172A]"
                    >
                      <span className="font-mono text-[#64748B]">{m.month}</span>
                      <strong className="text-[#2563EB]">
                        {m.count.toLocaleString()}
                      </strong>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Strongest Recorded Events */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="h-4 w-4 text-[#DC2626]" />
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Strongest Events (Current Page)
              </h2>
            </div>
            {strongestTop.length === 0 ? (
              <p className="text-xs text-[#64748B]">No events in current filter.</p>
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {strongestTop.map((eq) => (
                  <button
                    key={eq.eventId}
                    type="button"
                    onClick={() => onOpenFullDetails(eq)}
                    className="flex w-full items-center justify-between gap-3 py-2.5 text-left hover:bg-[#F8FAFC] px-2 rounded transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#0F172A]">
                        {eq.location}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {formatShortDate(eq.timestamp)} · {eq.depth.toFixed(1)} km depth
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-bold text-[#DC2626]">
                      M {eq.magnitude.toFixed(1)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
