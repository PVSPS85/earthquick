import { memo, useEffect, useMemo, useState } from 'react';
import {
  CircleMarker,
  LayerGroup,
  LayersControl,
  MapContainer,
  TileLayer,
  Tooltip,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import type {
  Earthquake,
  FeedTypeOption,
  ViewportBounds,
} from '../../types/earthquake';
import { clusterEarthquakes } from '../../utils/clustering';
import { getMagnitudeStyle, getMarkerRadius } from '../../utils/formatters';

interface EarthquakeMapProps {
  earthquakes: Earthquake[];
  selectedEarthquake: Earthquake | null;
  onSelect: (earthquake: Earthquake) => void;
  feedType?: FeedTypeOption;
  viewportBounds?: ViewportBounds | null;
  onViewportBoundsChange?: (bounds: ViewportBounds | null) => void;
  heightClassName?: string;
}

function MapController({
  selectedEarthquake,
  onZoomChange,
}: {
  selectedEarthquake: Earthquake | null;
  onZoomChange: (zoom: number) => void;
}) {
  const map = useMapEvents({
    zoomend: () => {
      onZoomChange(map.getZoom());
    },
  });

  useEffect(() => {
    if (!selectedEarthquake) return;
    const mapInternal = map as unknown as { _mapPane?: HTMLElement };
    if (!mapInternal._mapPane) return;
    const targetZoom = Math.max(map.getZoom(), 5);
    map.flyTo(
      [selectedEarthquake.latitude, selectedEarthquake.longitude],
      targetZoom,
      { duration: 0.85 }
    );
  }, [map, selectedEarthquake]);

  return null;
}

function ViewportFilterButton({
  viewportBounds,
  onViewportBoundsChange,
}: {
  viewportBounds?: ViewportBounds | null;
  onViewportBoundsChange?: (bounds: ViewportBounds | null) => void;
}) {
  const map = useMap();

  if (!onViewportBoundsChange) return null;

  const handleApplyBounds = () => {
    if (viewportBounds) {
      onViewportBoundsChange(null);
      return;
    }
    const b = map.getBounds();
    onViewportBoundsChange({
      minLat: Number(b.getSouth().toFixed(3)),
      maxLat: Number(b.getNorth().toFixed(3)),
      minLng: Number(b.getWest().toFixed(3)),
      maxLng: Number(b.getEast().toFixed(3)),
    });
  };

  return (
    <button
      type="button"
      onClick={handleApplyBounds}
      className={`absolute top-3 left-12 z-20 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold shadow-sm transition-colors ${
        viewportBounds
          ? 'border-[#2563EB] bg-[#2563EB] text-white'
          : 'border-[#E2E8F0] bg-[#FFFFFF]/95 text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB]'
      }`}
    >
      {viewportBounds ? 'Clear Map Area Filter' : 'Filter by Map Area'}
    </button>
  );
}

const ClusterMarkerItem = memo(function ClusterMarkerItem({
  cluster,
  selectedId,
  onSelect,
}: {
  cluster: ReturnType<typeof clusterEarthquakes>[number];
  selectedId: string | null;
  onSelect: (eq: Earthquake) => void;
}) {
  const map = useMap();

  if (cluster.count === 1) {
    const eq = cluster.earthquakes[0];
    const isSelected = selectedId === eq.eventId;
    const style = getMagnitudeStyle(eq.magnitude);
    const radius = getMarkerRadius(eq.magnitude) + (isSelected ? 4 : 0);

    return (
      <CircleMarker
        center={[eq.latitude, eq.longitude]}
        radius={radius}
        pathOptions={{
          color: isSelected ? '#2563EB' : style.color,
          fillColor: style.fillColor,
          fillOpacity: isSelected ? 0.95 : 0.78,
          weight: isSelected ? 3 : 1.5,
        }}
        eventHandlers={{
          click: () => onSelect(eq),
        }}
      >
        <Tooltip direction="top" offset={[0, -6]}>
          <div className="text-xs font-medium text-[#0F172A]">
            <span className="font-bold">M{eq.magnitude.toFixed(1)}</span> —{' '}
            {eq.location}
          </div>
        </Tooltip>
      </CircleMarker>
    );
  }

  const style = getMagnitudeStyle(cluster.maxMagnitude);
  const clusterRadius = Math.min(26, 11 + Math.log2(cluster.count) * 3.2);

  return (
    <CircleMarker
      center={[cluster.latitude, cluster.longitude]}
      radius={clusterRadius}
      pathOptions={{
        color: '#FFFFFF',
        fillColor: style.fillColor,
        fillOpacity: 0.86,
        weight: 2,
      }}
      eventHandlers={{
        click: () => {
          map.flyTo(
            [cluster.latitude, cluster.longitude],
            Math.min(map.getZoom() + 2, 10),
            { duration: 0.6 }
          );
        },
      }}
    >
      <Tooltip direction="top" offset={[0, -8]}>
        <div className="text-xs font-medium text-[#0F172A]">
          <strong>{cluster.count} earthquakes</strong> (max M
          {cluster.maxMagnitude.toFixed(1)}) — Click to zoom
        </div>
      </Tooltip>
    </CircleMarker>
  );
});

export function EarthquakeMap({
  earthquakes,
  selectedEarthquake,
  onSelect,
  feedType = 'all',
  viewportBounds,
  onViewportBoundsChange,
  heightClassName = 'h-[420px] lg:h-full',
}: EarthquakeMapProps) {
  const [zoom, setZoom] = useState(2);

  const clusters = useMemo(
    () => clusterEarthquakes(earthquakes, zoom),
    [earthquakes, zoom]
  );

  const feedLabel =
    feedType === 'recent'
      ? 'Recent Activity (30 Days)'
      : feedType === 'historical'
        ? 'Historical Archive'
        : 'Combined Archive + Recent';

  return (
    <div className={`relative ${heightClassName} w-full flex-1 overflow-hidden`}>
      <MapContainer
        center={[18, 12]}
        zoom={2}
        minZoom={2}
        maxZoom={14}
        worldCopyJump
        className="h-full w-full z-10"
      >
        <MapController
          selectedEarthquake={selectedEarthquake}
          onZoomChange={setZoom}
        />

        <ViewportFilterButton
          viewportBounds={viewportBounds}
          onViewportBoundsChange={onViewportBoundsChange}
        />

        <LayersControl position="topright">
          <LayersControl.BaseLayer checked name="Light Canvas (Esri)">
            <LayerGroup>
              <TileLayer
                attribution="Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ"
                url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
              />
              <TileLayer
                attribution="Labels &copy; Esri"
                url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
              />
            </LayerGroup>
          </LayersControl.BaseLayer>

          <LayersControl.BaseLayer name="Street Map (OpenStreetMap)">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          </LayersControl.BaseLayer>

          <LayersControl.BaseLayer name="Dark Canvas (Esri)">
            <LayerGroup>
              <TileLayer
                attribution="Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ"
                url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
              />
              <TileLayer
                attribution="Labels &copy; Esri"
                url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
              />
            </LayerGroup>
          </LayersControl.BaseLayer>

          <LayersControl.BaseLayer name="Satellite (Esri Imagery)">
            <LayerGroup>
              <TileLayer
                attribution="Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics"
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              />
              <TileLayer
                attribution="Labels &copy; Esri"
                url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
              />
            </LayerGroup>
          </LayersControl.BaseLayer>
        </LayersControl>

        {clusters.map((cluster) => (
          <ClusterMarkerItem
            key={cluster.id}
            cluster={cluster}
            selectedId={selectedEarthquake?.eventId ?? null}
            onSelect={onSelect}
          />
        ))}
      </MapContainer>

      {/* Dataset Mode Indicator */}
      <div className="pointer-events-none absolute top-3 right-14 z-20 hidden sm:block rounded-lg border border-[#E2E8F0] bg-[#FFFFFF]/95 px-2.5 py-1 text-[11px] font-medium text-[#0F172A] shadow-sm backdrop-blur-sm">
        {feedLabel} · {earthquakes.length} plotted
      </div>

      {/* Magnitude Legend */}
      <div className="pointer-events-none absolute bottom-4 left-4 z-20 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF]/95 px-3 py-2 shadow-sm backdrop-blur-sm">
        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
          Magnitude Scale
        </p>
        <div className="flex items-center gap-3 text-[11px] text-[#0F172A]">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB] border border-blue-900/30" />
            <span>&lt; 6.0</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#F59E0B] border border-amber-900/30" />
            <span>6.0–6.9</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded-full bg-[#DC2626] border border-red-900/30" />
            <span>7.0+</span>
          </span>
        </div>
      </div>
    </div>
  );
}
