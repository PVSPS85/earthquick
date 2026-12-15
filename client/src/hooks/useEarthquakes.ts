import { useCallback, useEffect, useState } from 'react';
import {
  fetchEarthquakeById,
  fetchEarthquakes,
  fetchEarthquakeStats,
  fetchHealth,
} from '../services/api';
import type {
  Earthquake,
  EarthquakeQueryParams,
  EarthquakeStatsResponse,
  FeedTypeOption,
  HealthResponse,
  SortByOption,
  SortOrderOption,
  TimeRangeOption,
  ViewportBounds,
} from '../types/earthquake';

export function useEarthquakes() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [region, setRegion] = useState('');
  const [debouncedRegion, setDebouncedRegion] = useState('');
  const [minMag, setMinMag] = useState<number | undefined>(undefined);
  const [timeRange, setTimeRange] = useState<TimeRangeOption>('all');
  const [feedType, setFeedType] = useState<FeedTypeOption>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [viewportBounds, setViewportBounds] = useState<ViewportBounds | null>(
    null
  );
  const [sortBy, setSortBy] = useState<SortByOption>('time');
  const [order, setOrder] = useState<SortOrderOption>('desc');
  const [page, setPage] = useState(1);

  const [earthquakes, setEarthquakes] = useState<Earthquake[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [referenceTime, setReferenceTime] = useState<string | null>(null);

  const [stats, setStats] = useState<EarthquakeStatsResponse | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);

  const [selectedEarthquake, setSelectedEarthquake] =
    useState<Earthquake | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
      setDebouncedRegion(region);
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search, region]);

  const buildActiveFilterParams = useCallback((): EarthquakeQueryParams => {
    return {
      search: debouncedSearch,
      region: debouncedRegion,
      minMag,
      timeRange,
      feedType,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      ...(viewportBounds || {}),
    };
  }, [
    debouncedSearch,
    debouncedRegion,
    minMag,
    timeRange,
    feedType,
    startDate,
    endDate,
    viewportBounds,
  ]);

  const loadHealth = useCallback(async (signal?: AbortSignal) => {
    try {
      const healthRes = await fetchHealth(signal);
      setHealth(healthRes);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setHealth(null);
    }
  }, []);

  const loadStats = useCallback(
    async (signal?: AbortSignal) => {
      let aborted = false;
      setLoadingStats(true);
      try {
        const filterParams = buildActiveFilterParams();
        const statsRes = await fetchEarthquakeStats(filterParams, signal);
        setStats(statsRes);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          aborted = true;
          return;
        }
      } finally {
        if (!aborted) {
          setLoadingStats(false);
        }
      }
    },
    [buildActiveFilterParams]
  );

  const loadEarthquakes = useCallback(
    async (signal?: AbortSignal) => {
      let aborted = false;
      setLoadingList(true);
      setError(null);

      const params: EarthquakeQueryParams = {
        ...buildActiveFilterParams(),
        sortBy,
        order,
        page,
        limit: 100,
      };

      try {
        const data = await fetchEarthquakes(params, signal);
        setEarthquakes(data.earthquakes);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        setReferenceTime(data.referenceTime);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          aborted = true;
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to load earthquake records.'
        );
      } finally {
        if (!aborted) {
          setLoadingList(false);
        }
      }
    },
    [buildActiveFilterParams, sortBy, order, page]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadHealth(controller.signal);
    return () => controller.abort();
  }, [loadHealth]);

  useEffect(() => {
    const controller = new AbortController();
    loadStats(controller.signal);
    return () => controller.abort();
  }, [loadStats]);

  useEffect(() => {
    const controller = new AbortController();
    loadEarthquakes(controller.signal);
    return () => controller.abort();
  }, [loadEarthquakes]);

  const selectEarthquake = useCallback(async (eq: Earthquake) => {
    setSelectedEarthquake(eq);
    setLoadingDetail(true);
    try {
      const fresh = await fetchEarthquakeById(eq.eventId);
      setSelectedEarthquake(fresh);
    } catch {
      // Keep the already-loaded record if detail refresh fails
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedEarthquake(null);
  }, []);

  const handleMinMagChange = useCallback((value: number | undefined) => {
    setMinMag(value);
    setPage(1);
  }, []);

  const handleTimeRangeChange = useCallback((value: TimeRangeOption) => {
    setTimeRange(value);
    setPage(1);
  }, []);

  const handleFeedTypeChange = useCallback((value: FeedTypeOption) => {
    setFeedType(value);
    setPage(1);
  }, []);

  const handleStartDateChange = useCallback((value: string) => {
    setStartDate(value);
    setPage(1);
  }, []);

  const handleEndDateChange = useCallback((value: string) => {
    setEndDate(value);
    setPage(1);
  }, []);

  const handleViewportChange = useCallback((bounds: ViewportBounds | null) => {
    setViewportBounds(bounds);
    setPage(1);
  }, []);

  const handleSortChange = useCallback(
    (nextSortBy: SortByOption, nextOrder: SortOrderOption) => {
      setSortBy(nextSortBy);
      setOrder(nextOrder);
      setPage(1);
    },
    []
  );

  const resetFilters = useCallback(() => {
    setSearch('');
    setDebouncedSearch('');
    setRegion('');
    setDebouncedRegion('');
    setMinMag(undefined);
    setTimeRange('all');
    setFeedType('all');
    setStartDate('');
    setEndDate('');
    setViewportBounds(null);
    setSortBy('time');
    setOrder('desc');
    setPage(1);
  }, []);

  const refreshAll = useCallback(() => {
    loadHealth();
    loadStats();
    loadEarthquakes();
  }, [loadHealth, loadStats, loadEarthquakes]);

  return {
    search,
    setSearch,
    region,
    setRegion,
    minMag,
    setMinMag: handleMinMagChange,
    timeRange,
    setTimeRange: handleTimeRangeChange,
    feedType,
    setFeedType: handleFeedTypeChange,
    startDate,
    setStartDate: handleStartDateChange,
    endDate,
    setEndDate: handleEndDateChange,
    viewportBounds,
    setViewportBounds: handleViewportChange,
    sortBy,
    order,
    setSort: handleSortChange,
    page,
    setPage,
    earthquakes,
    total,
    totalPages,
    referenceTime,
    stats,
    health,
    selectedEarthquake,
    selectEarthquake,
    clearSelection,
    loadingList,
    loadingStats,
    loadingDetail,
    error,
    resetFilters,
    refreshAll,
  };
}
