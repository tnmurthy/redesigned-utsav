'use client';

import { ChevronLeft, ChevronRight, Compass, LocateFixed } from 'lucide-react';
import type { PanchangPlace } from '../panchang-engine';
import { PLACES } from '../panchang-engine';

interface LocationControlsProps {
  dateValue: string;
  onDateChange: (value: string) => void;
  onNavigate: (offset: number) => void;
  selectedPlace: PanchangPlace;
  onPlaceChange: (name: string) => void;
  customGeo: { latitude: string; longitude: string };
  onCustomGeoChange: (geo: { latitude: string; longitude: string }) => void;
  onApplyCustomGeo: () => void;
  onUseCurrentLocation: () => void;
  geoStatus: string;
}

export function LocationControls({
  dateValue,
  onDateChange,
  onNavigate,
  selectedPlace,
  onPlaceChange,
  customGeo,
  onCustomGeoChange,
  onApplyCustomGeo,
  onUseCurrentLocation,
  geoStatus,
}: LocationControlsProps) {
  return (
    <section className="space-y-4 rounded-[2rem] border border-outline/10 bg-surface-bright p-4 shadow-level-1">
      {/* Date navigation */}
      <div className="flex items-center gap-3">
        <button onClick={() => onNavigate(-1)} className="w-10 h-10 rounded-xl bg-surface-dim/50 flex items-center justify-center text-on-surface-variant active:scale-90 transition-transform">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <input
          type="date"
          value={dateValue}
          onChange={(e) => onDateChange(e.target.value)}
          className="flex-1 h-10 rounded-xl border border-outline/10 bg-surface px-3 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20 text-center"
        />
        <button onClick={() => onNavigate(1)} className="w-10 h-10 rounded-xl bg-surface-dim/50 flex items-center justify-center text-on-surface-variant active:scale-90 transition-transform">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Place selector */}
      <div className="flex gap-2">
        <select
          value={PLACES.some((p) => p.name === selectedPlace.name) ? selectedPlace.name : ''}
          onChange={(e) => onPlaceChange(e.target.value)}
          className="flex-1 h-11 rounded-xl border border-outline/10 bg-surface px-3 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
        >
          {!PLACES.some((p) => p.name === selectedPlace.name) && <option value="">Custom Location</option>}
          {PLACES.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
        </select>
        <button
          onClick={onUseCurrentLocation}
          className="w-11 h-11 rounded-xl bg-secondary text-on-secondary flex items-center justify-center shadow-level-1 active:scale-90 transition-transform"
          title="Use GPS"
        >
          <LocateFixed className="w-4 h-4" />
        </button>
      </div>

      {/* Custom coords */}
      <div className="grid grid-cols-3 gap-2">
        <input
          aria-label="Latitude"
          value={customGeo.latitude}
          onChange={(e) => onCustomGeoChange({ ...customGeo, latitude: e.target.value })}
          className="h-9 col-span-1 rounded-lg border border-outline/10 bg-surface px-2 text-xs font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
          placeholder="Lat"
        />
        <input
          aria-label="Longitude"
          value={customGeo.longitude}
          onChange={(e) => onCustomGeoChange({ ...customGeo, longitude: e.target.value })}
          className="h-9 col-span-1 rounded-lg border border-outline/10 bg-surface px-2 text-xs font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
          placeholder="Lon"
        />
        <button
          onClick={onApplyCustomGeo}
          className="h-9 col-span-1 rounded-lg border border-secondary/20 bg-secondary/5 text-[9px] font-black uppercase tracking-widest text-secondary flex items-center justify-center gap-1"
        >
          <Compass className="w-3 h-3" /> Apply
        </button>
      </div>

      {geoStatus && (
        <p className="text-[11px] font-semibold text-primary/80 bg-primary/5 px-3 py-2 rounded-xl">
          📍 {geoStatus}
        </p>
      )}
    </section>
  );
}
