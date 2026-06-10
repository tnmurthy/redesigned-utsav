'use client';

import React, { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';
import {
  CalendarDays,
  ChevronLeft,
  Clock,
  Compass,
  ExternalLink,
  LocateFixed,
  MapPin,
  Moon,
  RefreshCw,
  Sun,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type PanchangPlace = {
  name: string;
  region: string;
  latitude: number;
  longitude: number;
  timezoneOffsetMinutes: number;
};

type PanchangWindow = {
  label: string;
  value: string;
  tone: 'good' | 'caution' | 'neutral';
};

type AstroMetric = {
  label: string;
  value: string;
  Icon: LucideIcon;
};

const PLACES: PanchangPlace[] = [
  // Tier 1
  { name: 'Delhi', region: 'NCR', latitude: 28.6139, longitude: 77.209, timezoneOffsetMinutes: 330 },
  { name: 'Mumbai', region: 'Maharashtra', latitude: 19.076, longitude: 72.8777, timezoneOffsetMinutes: 330 },
  { name: 'Bangalore', region: 'Karnataka', latitude: 12.9716, longitude: 77.5946, timezoneOffsetMinutes: 330 },
  { name: 'Hyderabad', region: 'Telangana', latitude: 17.385, longitude: 78.4867, timezoneOffsetMinutes: 330 },
  { name: 'Chennai', region: 'Tamil Nadu', latitude: 13.0827, longitude: 80.2707, timezoneOffsetMinutes: 330 },
  { name: 'Kolkata', region: 'West Bengal', latitude: 22.5726, longitude: 88.3639, timezoneOffsetMinutes: 330 },
  { name: 'Pune', region: 'Maharashtra', latitude: 18.5204, longitude: 73.8567, timezoneOffsetMinutes: 330 },
  { name: 'Ahmedabad', region: 'Gujarat', latitude: 23.0225, longitude: 72.5714, timezoneOffsetMinutes: 330 },
  // State Capitals & Tier 2
  { name: 'Jaipur', region: 'Rajasthan', latitude: 26.9124, longitude: 75.7873, timezoneOffsetMinutes: 330 },
  { name: 'Lucknow', region: 'Uttar Pradesh', latitude: 26.8467, longitude: 80.9462, timezoneOffsetMinutes: 330 },
  { name: 'Bhopal', region: 'Madhya Pradesh', latitude: 23.2599, longitude: 77.4126, timezoneOffsetMinutes: 330 },
  { name: 'Patna', region: 'Bihar', latitude: 25.5941, longitude: 85.1376, timezoneOffsetMinutes: 330 },
  { name: 'Thiruvananthapuram', region: 'Kerala', latitude: 8.5241, longitude: 76.9366, timezoneOffsetMinutes: 330 },
  { name: 'Bhubaneswar', region: 'Odisha', latitude: 20.2961, longitude: 85.8245, timezoneOffsetMinutes: 330 },
  { name: 'Chandigarh', region: 'Punjab/Haryana', latitude: 30.7333, longitude: 76.7794, timezoneOffsetMinutes: 330 },
  { name: 'Dehradun', region: 'Uttarakhand', latitude: 30.3165, longitude: 78.0322, timezoneOffsetMinutes: 330 },
  { name: 'Ranchi', region: 'Jharkhand', latitude: 23.3441, longitude: 85.3096, timezoneOffsetMinutes: 330 },
  { name: 'Raipur', region: 'Chhattisgarh', latitude: 21.2514, longitude: 81.6296, timezoneOffsetMinutes: 330 },
  { name: 'Surat', region: 'Gujarat', latitude: 21.1702, longitude: 72.8311, timezoneOffsetMinutes: 330 },
  { name: 'Nagpur', region: 'Maharashtra', latitude: 21.1458, longitude: 79.0882, timezoneOffsetMinutes: 330 },
  { name: 'Indore', region: 'Madhya Pradesh', latitude: 22.7196, longitude: 75.8577, timezoneOffsetMinutes: 330 },
  { name: 'Visakhapatnam', region: 'Andhra Pradesh', latitude: 17.6868, longitude: 83.2185, timezoneOffsetMinutes: 330 },
  { name: 'Kanpur', region: 'Uttar Pradesh', latitude: 26.4499, longitude: 80.3319, timezoneOffsetMinutes: 330 },
  { name: 'Varanasi', region: 'Uttar Pradesh', latitude: 25.3176, longitude: 82.9739, timezoneOffsetMinutes: 330 },
  { name: 'Madurai', region: 'Tamil Nadu', latitude: 9.9252, longitude: 78.1198, timezoneOffsetMinutes: 330 },
  { name: 'Ujjain', region: 'Madhya Pradesh', latitude: 23.1765, longitude: 75.7885, timezoneOffsetMinutes: 330 },
  { name: 'Haridwar', region: 'Uttarakhand', latitude: 29.9457, longitude: 78.1642, timezoneOffsetMinutes: 330 },
];

const TITHIS = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima', 'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi',
  'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi',
  'Chaturdashi', 'Amavasya',
];

const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha',
  'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula',
  'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada',
  'Uttara Bhadrapada', 'Revati',
];

const YOGAS = [
  'Vishkumbha', 'Preeti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shoola',
  'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana',
  'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
];

const KARANAS = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti', 'Shakuni', 'Chatushpada', 'Naga', 'Kimstughna'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const UPCOMING_FESTIVALS = [
  { name: 'Maha Shivaratri', date: 'March 8, 2026', icon: '🔱', type: 'Major', daysLeft: 12 },
  { name: 'Holi', date: 'March 25, 2026', icon: '🎨', type: 'Major', daysLeft: 29 },
  { name: 'Ugadi / Gudi Padwa', date: 'April 9, 2026', icon: '🥭', type: 'Regional', daysLeft: 44 },
  { name: 'Sri Rama Navami', date: 'April 17, 2026', icon: '🏹', type: 'Major', daysLeft: 52 },
  { name: 'Akshaya Tritiya', date: 'May 10, 2026', icon: '✨', type: 'Major', daysLeft: 75 },
];

const toISODate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const clampIndex = (value: number, length: number) => ((Math.floor(value) % length) + length) % length;

const formatMinutes = (minutes: number) => {
  const normalized = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const hours24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const suffix = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${String(mins).padStart(2, '0')} ${suffix}`;
};

const formatRange = (start: number, end: number) => `${formatMinutes(start)} to ${formatMinutes(end)}`;

const dayOfYear = (date: Date) => {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const diff = date.getTime() - start;
  return Math.floor(diff / 86400000);
};

const solarEventMinutes = (dateValue: string, place: PanchangPlace, event: 'sunrise' | 'sunset') => {
  const date = new Date(`${dateValue}T12:00:00Z`);
  const n = dayOfYear(date);
  const longitudeHour = place.longitude / 15;
  const approximateTime = event === 'sunrise' ? n + ((6 - longitudeHour) / 24) : n + ((18 - longitudeHour) / 24);
  const meanAnomaly = (0.9856 * approximateTime) - 3.289;
  const trueLongitude = (
    meanAnomaly +
    (1.916 * Math.sin(meanAnomaly * Math.PI / 180)) +
    (0.02 * Math.sin(2 * meanAnomaly * Math.PI / 180)) +
    282.634
  ) % 360;
  const rightAscensionRaw = Math.atan(0.91764 * Math.tan(trueLongitude * Math.PI / 180)) * 180 / Math.PI;
  const rightAscension = ((rightAscensionRaw + (Math.floor(trueLongitude / 90) * 90 - Math.floor(rightAscensionRaw / 90) * 90)) / 15);
  const sinDeclination = 0.39782 * Math.sin(trueLongitude * Math.PI / 180);
  const cosDeclination = Math.cos(Math.asin(sinDeclination));
  const zenith = 90.833;
  const cosHour = (
    Math.cos(zenith * Math.PI / 180) -
    (sinDeclination * Math.sin(place.latitude * Math.PI / 180))
  ) / (cosDeclination * Math.cos(place.latitude * Math.PI / 180));

  if (cosHour > 1 || cosHour < -1) return event === 'sunrise' ? 360 : 1080;

  const hourAngle = event === 'sunrise'
    ? (360 - Math.acos(cosHour) * 180 / Math.PI) / 15
    : (Math.acos(cosHour) * 180 / Math.PI) / 15;
  const localMeanTime = hourAngle + rightAscension - (0.06571 * approximateTime) - 6.622;
  const utcMinutes = (localMeanTime - longitudeHour) * 60;
  return utcMinutes + place.timezoneOffsetMinutes;
};

const nearestPlace = (latitude: number, longitude: number) => PLACES.reduce((nearest, place) => {
  const nearestDistance = Math.hypot(nearest.latitude - latitude, nearest.longitude - longitude);
  const placeDistance = Math.hypot(place.latitude - latitude, place.longitude - longitude);
  return placeDistance < nearestDistance ? place : nearest;
}, PLACES[0]);

const getPanchang = (dateValue: string, place: PanchangPlace) => {
  const date = new Date(`${dateValue}T12:00:00Z`);
  const daysSinceKnownNewMoon = (date.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000;
  const lunarAge = ((daysSinceKnownNewMoon % 29.530588853) + 29.530588853) % 29.530588853;
  const tithiIndex = clampIndex((lunarAge / 29.530588853) * 30, TITHIS.length);
  const paksha = tithiIndex < 15 ? 'Shukla Paksha' : 'Krishna Paksha';
  const sunrise = solarEventMinutes(dateValue, place, 'sunrise');
  const sunset = solarEventMinutes(dateValue, place, 'sunset');
  const dayLength = sunset - sunrise;
  const segment = dayLength / 8;
  const weekday = date.getUTCDay();
  const rahuOrder = [7, 1, 6, 4, 5, 3, 2];
  const yamaOrder = [4, 3, 2, 1, 7, 6, 5];
  const gulikaOrder = [6, 5, 4, 3, 2, 1, 7];
  const segmentRange = (order: number[]) => {
    const start = sunrise + ((order[weekday] - 1) * segment);
    return formatRange(start, start + segment);
  };
  const moonOffset = (lunarAge / 29.530588853) * 1440;
  const moonrise = sunrise + moonOffset;
  const moonset = moonrise + 720;

  return {
    dateLabel: date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
    weekday: WEEKDAYS[weekday],
    paksha,
    tithi: TITHIS[tithiIndex],
    nakshatra: NAKSHATRAS[clampIndex(daysSinceKnownNewMoon * 0.9856, NAKSHATRAS.length)],
    yoga: YOGAS[clampIndex(daysSinceKnownNewMoon * 0.914, YOGAS.length)],
    karana: KARANAS[clampIndex(tithiIndex * 2, KARANAS.length)],
    sunrise: formatMinutes(sunrise),
    sunset: formatMinutes(sunset),
    moonrise: formatMinutes(moonrise),
    moonset: formatMinutes(moonset),
    windows: [
      { label: 'Abhijit Muhurat', value: formatRange((sunrise + sunset) / 2 - 24, (sunrise + sunset) / 2 + 24), tone: 'good' },
      { label: 'Brahma Muhurat', value: formatRange(sunrise - 96, sunrise - 48), tone: 'good' },
      { label: 'Rahu Kaal', value: segmentRange(rahuOrder), tone: 'caution' },
      { label: 'Yamaganda', value: segmentRange(yamaOrder), tone: 'caution' },
      { label: 'Gulika', value: segmentRange(gulikaOrder), tone: 'caution' },
    ] satisfies PanchangWindow[],
  };
};

export default function PanchangPage() {
  const [selectedPlace, setSelectedPlace] = useState<PanchangPlace>(PLACES[0]);
  const [dateValue, setDateValue] = useState(toISODate(new Date()));
  const [geoStatus, setGeoStatus] = useState('');
  const [customGeo, setCustomGeo] = useState({
    latitude: String(PLACES[0].latitude),
    longitude: String(PLACES[0].longitude),
  });
  const [festivals, setFestivals] = useState(UPCOMING_FESTIVALS);

  useEffect(() => {
    const fetchFestivals = async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('festivals')
          .select('*')
          .gte('date', new Date().toISOString().split('T')[0])
          .order('date', { ascending: true })
          .limit(10);
          
        if (data && data.length > 0) {
          const today = new Date();
          const mappedFestivals = data.map(f => {
            const festDate = new Date(f.date);
            const diffTime = festDate.getTime() - today.getTime();
            const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return {
              name: f.name,
              date: festDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
              icon: f.icon || '✨',
              type: f.type || 'Regional',
              daysLeft: daysLeft > 0 ? daysLeft : 0,
            };
          });
          setFestivals(mappedFestivals);
        }
      } catch (err) {
        console.error("Error fetching festivals:", err);
      }
    };
    
    fetchFestivals();
  }, []);

  const panchang = useMemo(() => getPanchang(dateValue, selectedPlace), [dateValue, selectedPlace]);
  const astroMetrics: AstroMetric[] = [
    { label: 'Sunrise', value: panchang.sunrise, Icon: Sun },
    { label: 'Sunset', value: panchang.sunset, Icon: Sun },
    { label: 'Moonrise', value: panchang.moonrise, Icon: Moon },
    { label: 'Moonset', value: panchang.moonset, Icon: Moon },
  ];

  const updatePlace = (placeName: string) => {
    const place = PLACES.find((item) => item.name === placeName);
    if (!place) return;
    setSelectedPlace(place);
    setCustomGeo({ latitude: String(place.latitude), longitude: String(place.longitude) });
  };

  const applyCustomGeo = () => {
    const latitude = Number(customGeo.latitude);
    const longitude = Number(customGeo.longitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      setGeoStatus('Enter valid latitude and longitude.');
      return;
    }

    setSelectedPlace({
      name: 'Custom Geo',
      region: `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`,
      latitude,
      longitude,
      timezoneOffsetMinutes: -new Date(`${dateValue}T12:00:00`).getTimezoneOffset(),
    });
    setGeoStatus('Using custom coordinates for this Panchang.');
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Location access is not available in this browser.');
      return;
    }

    setGeoStatus('Detecting location...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const place = nearestPlace(latitude, longitude);
        setSelectedPlace({
          ...place,
          latitude,
          longitude,
          region: `Near ${place.name}`,
          timezoneOffsetMinutes: -new Date(`${dateValue}T12:00:00`).getTimezoneOffset(),
        });
        setCustomGeo({ latitude: latitude.toFixed(5), longitude: longitude.toFixed(5) });
        setGeoStatus(`Using current location, matched to ${place.name}.`);
      },
      () => setGeoStatus('Location permission was denied or unavailable.'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-surface font-sans pb-24">
      <header className="sticky top-0 z-40 border-b border-outline/5 bg-surface/95 px-5 pb-4 pt-12 backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="rounded-2xl bg-surface-dim/40 p-3 text-on-surface-variant">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-primary/70">Daily Panchang</p>
            <h1 className="truncate text-2xl font-bold text-secondary">Panchang</h1>
          </div>
          <button
            onClick={() => setDateValue(toISODate(new Date()))}
            className="rounded-2xl bg-primary px-4 py-3 text-[10px] font-black uppercase tracking-widest text-on-primary shadow-level-1"
          >
            Today
          </button>
        </div>
      </header>

      <main className="flex-1 space-y-6 overflow-y-auto px-5 py-6">
        <section className="space-y-4 rounded-[2rem] border border-outline/10 bg-surface-bright p-4 shadow-level-1">
          <div className="grid grid-cols-1 gap-3">
            <label className="space-y-2">
              <span className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-on-surface-variant/60">
                <CalendarDays className="h-4 w-4 text-primary" />
                Date
              </span>
              <input
                type="date"
                value={dateValue}
                onChange={(event) => setDateValue(event.target.value)}
                className="h-12 w-full rounded-xl border border-outline/10 bg-surface px-4 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <label className="space-y-2">
              <span className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-on-surface-variant/60">
                <MapPin className="h-4 w-4 text-secondary" />
                Place
              </span>
              <select
                value={PLACES.some((place) => place.name === selectedPlace.name) ? selectedPlace.name : ''}
                onChange={(event) => updatePlace(event.target.value)}
                className="h-12 w-full rounded-xl border border-outline/10 bg-surface px-4 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
              >
                {!PLACES.some((place) => place.name === selectedPlace.name) && <option value="">Custom Geo</option>}
                {PLACES.map((place) => (
                  <option key={place.name} value={place.name}>{place.name}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-col sm:grid sm:grid-cols-2 gap-3">
            <input
              aria-label="Latitude"
              value={customGeo.latitude}
              onChange={(event) => setCustomGeo((current) => ({ ...current, latitude: event.target.value }))}
              className="h-11 rounded-xl border border-outline/10 bg-surface px-3 text-xs font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Latitude"
            />
            <input
              aria-label="Longitude"
              value={customGeo.longitude}
              onChange={(event) => setCustomGeo((current) => ({ ...current, longitude: event.target.value }))}
              className="h-11 rounded-xl border border-outline/10 bg-surface px-3 text-xs font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Longitude"
            />
          </div>

          <div className="flex flex-col sm:grid sm:grid-cols-2 gap-3">
            <button
              onClick={applyCustomGeo}
              className="flex h-12 items-center justify-center gap-2 rounded-xl border border-secondary/20 bg-secondary/5 text-[10px] font-black uppercase tracking-widest text-secondary"
            >
              <Compass className="h-4 w-4" />
              Apply Geo
            </button>
            <button
              onClick={useCurrentLocation}
              className="flex h-12 items-center justify-center gap-2 rounded-xl bg-secondary text-[10px] font-black uppercase tracking-widest text-on-secondary shadow-level-1"
            >
              <LocateFixed className="h-4 w-4" />
              Use GPS
            </button>
          </div>

          {geoStatus && <p className="text-xs font-semibold text-on-surface-variant/70">{geoStatus}</p>}
        </section>

        <section className="overflow-hidden rounded-[2rem] bg-secondary text-on-secondary shadow-level-2">
          <div className="p-6">
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-on-secondary/60">{panchang.dateLabel}</p>
            <h2 className="mt-2 text-3xl font-bold leading-tight">{panchang.paksha} - {panchang.tithi}</h2>
            <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-on-secondary/75">
              <MapPin className="h-4 w-4" />
              {selectedPlace.name}, {selectedPlace.region}
            </p>
          </div>
          <div className="grid grid-cols-2 border-t border-white/10">
            {[
              ['Nakshatra', panchang.nakshatra],
              ['Yoga', panchang.yoga],
              ['Karana', panchang.karana],
              ['Vaar', panchang.weekday],
            ].map(([label, value]) => (
              <div key={label} className="border-r border-t border-white/10 p-3 sm:p-4">
                <p className="text-[9px] font-black uppercase tracking-widest text-on-secondary/50">{label}</p>
                <p className="mt-1 text-xs sm:text-sm font-bold break-words whitespace-normal">{value}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3">
          {astroMetrics.map(({ label, value, Icon }) => (
            <div key={label} className="rounded-2xl border border-outline/10 bg-surface-bright p-4 shadow-level-1">
              <Icon className="mb-3 h-5 w-5 text-primary" />
              <p className="text-[9px] font-black uppercase tracking-widest text-on-surface-variant/50">{label}</p>
              <p className="mt-1 text-lg font-black text-on-surface">{value}</p>
            </div>
          ))}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-secondary">Muhurat Windows</h2>
          {panchang.windows.map((window) => (
            <div key={window.label} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 rounded-2xl border border-outline/10 bg-surface-bright p-4 shadow-level-1">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className={`rounded-xl p-2 shrink-0 ${window.tone === 'good' ? 'bg-primary/10 text-primary' : window.tone === 'caution' ? 'bg-secondary/10 text-secondary' : 'bg-surface-dim text-on-surface-variant'}`}>
                  <Clock className="h-4 w-4" />
                </div>
                <p className="text-sm font-black text-on-surface truncate">{window.label}</p>
              </div>
              <p className="text-left sm:text-right text-xs font-bold text-on-surface-variant ml-11 sm:ml-0">{window.value}</p>
            </div>
          ))}
        </section>

        <section className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-secondary">Upcoming Festivals</h2>
            <Link href="/discover" className="text-[10px] font-black uppercase tracking-widest text-primary">View All</Link>
          </div>
          <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-4 -mx-5 px-5">
            {festivals.map((festival) => (
              <div key={festival.name} className="flex-shrink-0 w-[240px] rounded-[2rem] border border-outline/10 bg-surface-bright p-5 shadow-level-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-2xl">{festival.icon}</span>
                    <span className="px-3 py-1 rounded-full bg-primary/10 text-[9px] font-black uppercase tracking-widest text-primary">{festival.type}</span>
                  </div>
                  <h3 className="text-base font-bold text-on-surface mb-1">{festival.name}</h3>
                  <p className="text-xs font-semibold text-on-surface-variant/70">{festival.date}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-outline/5 flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest text-secondary">{festival.daysLeft} days away</span>
                  <Link href="/temples" className="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                    <CalendarDays className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>


        <button
          onClick={() => setDateValue(toISODate(new Date(Date.now() + 86400000)))}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-[11px] font-black uppercase tracking-widest text-on-primary shadow-level-1"
        >
          <RefreshCw className="h-4 w-4" />
          Preview Tomorrow
        </button>
      </main>
    </div>
  );
}
