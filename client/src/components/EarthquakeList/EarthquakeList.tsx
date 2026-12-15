import { AlertTriangle, ChevronLeft, ChevronRight, SearchX } from 'lucide-react';
import type { Earthquake } from '../../types/earthquake';
import { EarthquakeCard } from './EarthquakeCard';

interface EarthquakeListProps {
  earthquakes: Earthquake[];
  selectedId: string | null;
  onSelect: (earthquake: Earthquake) => void;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onResetFilters: () => void;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function EarthquakeList({
  earthquakes,
  selectedId,
  onSelect,
  loading,
  error,
  onRetry,
  onResetFilters,
  page,
  totalPages,
  onPageChange,
}: EarthquakeListProps) {
  if (loading) {
    return (
      <div className="space-y-2.5 p-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-20 animate-pulse rounded-lg border border-[#E2E8F0] bg-[#F1F5F9]"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-3 rounded-lg border border-red-200 bg-red-50 p-4 text-center space-y-2.5">
        <AlertTriangle className="mx-auto h-6 w-6 text-[#DC2626]" />
        <p className="text-xs text-[#991B1B]">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg border border-red-300 bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#DC2626] hover:bg-red-100 transition-colors"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  if (earthquakes.length === 0) {
    return (
      <div className="m-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-6 text-center space-y-2.5">
        <SearchX className="mx-auto h-6 w-6 text-[#64748B]" />
        <p className="text-xs font-medium text-[#0F172A]">
          No matching earthquake records found.
        </p>
        <p className="text-[11px] text-[#64748B]">
          Try clearing your search query or lowering the magnitude threshold.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1.5 text-xs font-medium text-[#2563EB] hover:bg-blue-100 transition-colors"
        >
          Reset Filters
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto space-y-2 p-3">
        {earthquakes.map((eq) => (
          <EarthquakeCard
            key={eq.eventId}
            earthquake={eq}
            isSelected={selectedId === eq.eventId}
            onSelect={onSelect}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="shrink-0 flex items-center justify-between border-t border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[11px] text-[#64748B]">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              aria-label="Previous page"
              className="rounded border border-[#E2E8F0] bg-[#FFFFFF] p-1 text-[#0F172A] disabled:opacity-40 hover:border-[#2563EB]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              aria-label="Next page"
              className="rounded border border-[#E2E8F0] bg-[#FFFFFF] p-1 text-[#0F172A] disabled:opacity-40 hover:border-[#2563EB]"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
