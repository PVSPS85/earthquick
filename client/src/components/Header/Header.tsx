import { useState } from 'react';
import {
  Activity,
  Compass,
  Database,
  Info,
  LayoutDashboard,
  Menu,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { HealthResponse } from '../../types/earthquake';
import { formatShortDate } from '../../utils/formatters';

export type ActivePage =
  | 'overview'
  | 'explorer'
  | 'safety'
  | 'sources'
  | 'about';

interface HeaderProps {
  activePage: ActivePage;
  onPageChange: (page: ActivePage) => void;
  health: HealthResponse | null;
  referenceTime: string | null;
  onRefresh: () => void;
}

const NAV_ITEMS: {
  id: ActivePage;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'explorer', label: 'Earthquake Explorer', icon: Compass },
  { id: 'safety', label: 'Safety & Preparedness', icon: ShieldCheck },
  { id: 'sources', label: 'Data & Sources', icon: Database },
  { id: 'about', label: 'About', icon: Info },
];

export function Header({
  activePage,
  onPageChange,
  health,
  referenceTime,
  onRefresh,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isConnected = health?.status === 'ok' && health.database.connected;
  const isDegraded = health?.status === 'degraded';

  const handleNavClick = (page: ActivePage) => {
    onPageChange(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="shrink-0 border-b border-[#E2E8F0] bg-[#FFFFFF] z-30">
      <div className="mx-auto flex items-center justify-between gap-3 px-4 lg:px-6 py-2.5">
        <button
          type="button"
          onClick={() => handleNavClick('overview')}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-md"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB]">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-bold tracking-tight text-[#0F172A]">
                EARTH<span className="text-[#2563EB]">QUICK</span>
              </span>
              <span className="hidden xl:inline-block rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
                2024 USGS Archive
              </span>
            </div>
            <p className="text-[11px] text-[#64748B] hidden sm:block">
              Earthquake Intelligence &amp; Preparedness
            </p>
          </div>
        </button>

        {/* Desktop & Tablet Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1 rounded-lg bg-[#F8FAFC] p-1 border border-[#E2E8F0]"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleNavClick(item.id)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  active
                    ? 'bg-[#FFFFFF] text-[#2563EB] border border-[#E2E8F0] shadow-sm'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-white/60'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {referenceTime && (
            <span className="hidden 2xl:inline-block text-[11px] text-[#64748B]">
              Dataset ref:{' '}
              <strong className="text-[#0F172A] font-medium">
                {formatShortDate(referenceTime)}
              </strong>
            </span>
          )}

          <div
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
              isConnected
                ? 'border-green-200 bg-green-50 text-[#16A34A]'
                : isDegraded
                  ? 'border-amber-200 bg-amber-50 text-[#B45309]'
                  : 'border-red-200 bg-red-50 text-[#DC2626]'
            }`}
            title={
              isConnected
                ? 'Express API and Supabase PostgreSQL connected'
                : health?.database.error || 'Backend API unreachable'
            }
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isConnected
                  ? 'bg-[#16A34A]'
                  : isDegraded
                    ? 'bg-[#F59E0B]'
                    : 'bg-[#DC2626]'
              }`}
            />
            <span className="hidden sm:inline">
              {isConnected
                ? 'API + DB Online'
                : isDegraded
                  ? 'DB Disconnected'
                  : 'API Offline'}
            </span>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            aria-label="Refresh earthquake data"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[#64748B] hover:border-[#2563EB] hover:text-[#2563EB] hover:bg-[#EFF6FF] transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="flex lg:hidden h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile & Compact Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 space-y-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleNavClick(item.id)}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  active
                    ? 'bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]'
                    : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
