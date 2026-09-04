'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, RefreshCw } from 'lucide-react';

import { AstroMetrics } from './components/AstroMetrics';
import { ExtendedPanchang } from './components/ExtendedPanchang';
import { LocationControls } from './components/LocationControls';
import { MuhuratWindows } from './components/MuhuratWindows';
import { PanchangCard } from './components/PanchangCard';
import { SunArc } from './components/SunArc';
import {
  PLACES,
  getPanchang,
  nearestPlace,
  toISODate,
  type PanchangPlace,
} from './panchang-engine';

export default function PanchangPage() {
  const [selectedPlace, setSelectedPlace] = useState<PanchangPlace>(PLACES[1]); // default Hyderabad
  const [dateValue, setDateValue] = useState(toISODate(new Date()));
  const [geoStatus, setGeoStatus] = useState('');
  const [customGeo, setCustomGeo] = useState({
    latitude: String(PLACES[1].latitude),
    longitude: String(PLACES[1].longitude),
  });

  const panchang = useMemo(() => getPanchang(dateValue, selectedPlace), [dateValue, selectedPlace]);

  const updatePlace = (name: string) => {
    const place = PLACES.find((p) => p.name === name);
    if (!place) return;
    setSelectedPlace(place);
    setCustomGeo({ latitude: String(place.latitude), longitude: String(place.longitude) });
  };

  const applyCustomGeo = () => {
    const lat = Number(customGeo.latitude);
    const lon = Number(customGeo.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      setGeoStatus('Enter valid latitude and longitude.');
      return;
    }
    setSelectedPlace({
      name: 'Custom Location',
      region: `${lat.toFixed(3)}°, ${lon.toFixed(3)}°`,
      latitude: lat,
      longitude: lon,
      timezoneOffsetMinutes: -new Date(`${dateValue}T12:00:00`).getTimezoneOffset(),
    });
    setGeoStatus('Using custom coordinates.');
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) { setGeoStatus('Geolocation not supported.'); return; }
    setGeoStatus('Detecting location…');
    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude, longitude } }) => {
        const place = nearestPlace(latitude, longitude);
        setSelectedPlace({
          ...place, latitude, longitude, region: `Near ${place.name}`,
          timezoneOffsetMinutes: -new Date(`${dateValue}T12:00:00`).getTimezoneOffset(),
        });
        setCustomGeo({ latitude: latitude.toFixed(5), longitude: longitude.toFixed(5) });
        setGeoStatus(`Matched to ${place.name}.`);
      },
      () => setGeoStatus('Location permission denied.'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const navigate = (offset: number) => {
    const d = new Date(`${dateValue}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + offset);
    setDateValue(toISODate(d));
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-surface font-sans pb-24">
      <header className="sticky top-0 z-40 border-b border-outline/5 bg-surface/95 px-5 pb-4 pt-12 backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="rounded-2xl bg-surface-dim/40 p-3 text-on-surface-variant">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div className="min-w-0 flex-1 text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-primary/70">Daily Panchang</p>
            <h1 className="text-2xl font-bold text-secondary">
              {panchang.moonPhase} Panchang
            </h1>
          </div>
          <button
            onClick={() => setDateValue(toISODate(new Date()))}
            className="rounded-2xl bg-primary px-4 py-3 text-[10px] font-black uppercase tracking-widest text-on-primary shadow-level-1"
          >
            Today
          </button>
        </div>
      </header>

      <main className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
        <LocationControls
          dateValue={dateValue}
          onDateChange={setDateValue}
          onNavigate={navigate}
          selectedPlace={selectedPlace}
          onPlaceChange={updatePlace}
          customGeo={customGeo}
          onCustomGeoChange={setCustomGeo}
          onApplyCustomGeo={applyCustomGeo}
          onUseCurrentLocation={useCurrentLocation}
          geoStatus={geoStatus}
        />

        <PanchangCard panchang={panchang} place={selectedPlace} />

        <SunArc panchang={panchang} placeName={selectedPlace.name} />

        <AstroMetrics panchang={panchang} />

        <MuhuratWindows windows={panchang.windows} />

        <ExtendedPanchang panchang={panchang} />

        <button
          onClick={() => navigate(1)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-[11px] font-black uppercase tracking-widest text-on-primary shadow-level-1 active:scale-[0.98] transition-transform"
        >
          <RefreshCw className="h-4 w-4" />
          Preview Tomorrow&apos;s Panchang
        </button>
      </main>
    </div>
  );
}
