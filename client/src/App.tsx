import { lazy, Suspense, useEffect, useState } from 'react';
import { Header, type ActivePage } from './components/Header/Header';
import { DashboardPage } from './pages/DashboardPage';
import { useEarthquakes } from './hooks/useEarthquakes';
import type { Earthquake } from './types/earthquake';

const VALID_PAGES = new Set<ActivePage>([
  'overview',
  'explorer',
  'safety',
  'sources',
  'about',
]);

function getPageFromHash(): ActivePage {
  const hash = window.location.hash.replace(/^#/, '') as ActivePage;
  return VALID_PAGES.has(hash) ? hash : 'overview';
}

const ExplorerPage = lazy(() =>
  import('./pages/ExplorerPage').then((m) => ({ default: m.ExplorerPage }))
);
const SafetyPage = lazy(() =>
  import('./pages/SafetyPage').then((m) => ({ default: m.SafetyPage }))
);
const DataSourcesPage = lazy(() =>
  import('./pages/DataSourcesPage').then((m) => ({
    default: m.DataSourcesPage,
  }))
);
const AboutSection = lazy(() =>
  import('./components/About/AboutSection').then((m) => ({
    default: m.AboutSection,
  }))
);
const EarthquakeDetailsView = lazy(() =>
  import('./components/EarthquakeDetails/EarthquakeDetailsView').then((m) => ({
    default: m.EarthquakeDetailsView,
  }))
);

function PageLoadingFallback() {
  return (
    <div className="flex flex-1 items-center justify-center bg-[#F8FAFC] p-8">
      <div className="flex items-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2.5 text-xs font-medium text-[#64748B] shadow-sm">
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#2563EB] border-t-transparent" />
        <span>Loading view...</span>
      </div>
    </div>
  );
}

export function App() {
  const [activePage, setActivePage] = useState<ActivePage>(() => getPageFromHash());
  const [detailEvent, setDetailEvent] = useState<Earthquake | null>(null);
  const eq = useEarthquakes();

  useEffect(() => {
    const onHashChange = () => {
      setDetailEvent(null);
      setActivePage(getPageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handlePageChange = (page: ActivePage) => {
    setDetailEvent(null);
    setActivePage(page);
    const nextHash = `#${page}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  };

  const handleOpenFullDetails = (earthquake: Earthquake) => {
    eq.selectEarthquake(earthquake);
    setDetailEvent(earthquake);
  };

  const activeDetailEarthquake =
    detailEvent && eq.selectedEarthquake?.eventId === detailEvent.eventId
      ? eq.selectedEarthquake
      : detailEvent;

  return (
    <div className="flex min-h-screen lg:h-screen flex-col bg-[#F8FAFC] text-[#0F172A] lg:overflow-hidden">
      <Header
        activePage={activePage}
        onPageChange={handlePageChange}
        health={eq.health}
        referenceTime={eq.referenceTime}
        onRefresh={eq.refreshAll}
      />

      {activeDetailEarthquake && (
        <Suspense fallback={<PageLoadingFallback />}>
          <EarthquakeDetailsView
            earthquake={activeDetailEarthquake}
            loadingDetail={eq.loadingDetail}
            onBack={() => setDetailEvent(null)}
          />
        </Suspense>
      )}

      <div
        className={
          !activeDetailEarthquake && activePage === 'overview'
            ? 'flex flex-1 flex-col min-h-0'
            : 'hidden'
        }
      >
        <DashboardPage
          search={eq.search}
          onSearchChange={eq.setSearch}
          minMag={eq.minMag}
          onMinMagChange={eq.setMinMag}
          timeRange={eq.timeRange}
          onTimeRangeChange={eq.setTimeRange}
          feedType={eq.feedType}
          onFeedTypeChange={eq.setFeedType}
          viewportBounds={eq.viewportBounds}
          onViewportBoundsChange={eq.setViewportBounds}
          sortBy={eq.sortBy}
          order={eq.order}
          onSortChange={eq.setSort}
          onResetFilters={eq.resetFilters}
          earthquakes={eq.earthquakes}
          total={eq.total}
          selectedEarthquake={eq.selectedEarthquake}
          onSelectEarthquake={eq.selectEarthquake}
          onClearSelection={eq.clearSelection}
          onOpenFullDetails={handleOpenFullDetails}
          loadingList={eq.loadingList}
          loadingStats={eq.loadingStats}
          loadingDetail={eq.loadingDetail}
          error={eq.error}
          onRetry={eq.refreshAll}
          page={eq.page}
          totalPages={eq.totalPages}
          onPageChange={eq.setPage}
          stats={eq.stats}
        />
      </div>

      {!activeDetailEarthquake && activePage === 'explorer' && (
        <Suspense fallback={<PageLoadingFallback />}>
          <ExplorerPage
            search={eq.search}
            onSearchChange={eq.setSearch}
            region={eq.region}
            onRegionChange={eq.setRegion}
            minMag={eq.minMag}
            onMinMagChange={eq.setMinMag}
            timeRange={eq.timeRange}
            onTimeRangeChange={eq.setTimeRange}
            feedType={eq.feedType}
            onFeedTypeChange={eq.setFeedType}
            startDate={eq.startDate}
            onStartDateChange={eq.setStartDate}
            endDate={eq.endDate}
            onEndDateChange={eq.setEndDate}
            viewportBounds={eq.viewportBounds}
            onViewportBoundsChange={eq.setViewportBounds}
            sortBy={eq.sortBy}
            order={eq.order}
            onSortChange={eq.setSort}
            onResetFilters={eq.resetFilters}
            earthquakes={eq.earthquakes}
            total={eq.total}
            selectedEarthquake={eq.selectedEarthquake}
            onSelectEarthquake={eq.selectEarthquake}
            onClearSelection={eq.clearSelection}
            onOpenFullDetails={handleOpenFullDetails}
            loadingList={eq.loadingList}
            loadingStats={eq.loadingStats}
            loadingDetail={eq.loadingDetail}
            error={eq.error}
            onRetry={eq.refreshAll}
            page={eq.page}
            totalPages={eq.totalPages}
            onPageChange={eq.setPage}
            stats={eq.stats}
          />
        </Suspense>
      )}

      {!activeDetailEarthquake && activePage === 'safety' && (
        <Suspense fallback={<PageLoadingFallback />}>
          <SafetyPage />
        </Suspense>
      )}

      {!activeDetailEarthquake && activePage === 'sources' && (
        <Suspense fallback={<PageLoadingFallback />}>
          <DataSourcesPage
            referenceTime={eq.referenceTime}
            totalRecords={eq.stats?.totalRecords ?? eq.total}
          />
        </Suspense>
      )}

      {!activeDetailEarthquake && activePage === 'about' && (
        <Suspense fallback={<PageLoadingFallback />}>
          <AboutSection onBackToOverview={() => handlePageChange('overview')} />
        </Suspense>
      )}
    </div>
  );
}

export default App;
