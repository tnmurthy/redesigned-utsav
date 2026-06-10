'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Compass,
  LocateFixed,
  MapPin,
  Moon,
  RefreshCw,
  Sun,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

// ─────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────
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
  emoji: string;
};

type AstroMetric = {
  label: string;
  value: string;
  Icon: LucideIcon;
  isSun?: boolean;
};

type Festival = {
  name: string;
  date: string;
  icon: string;
  type: string;
  daysLeft: number;
};

// ─────────────────────────────────────────────────────────
// Data
// ─────────────────────────────────────────────────────────
const PLACES: PanchangPlace[] = [
  { name: 'Delhi', region: 'NCR', latitude: 28.6139, longitude: 77.209, timezoneOffsetMinutes: 330 },
  { name: 'Mumbai', region: 'Maharashtra', latitude: 19.076, longitude: 72.8777, timezoneOffsetMinutes: 330 },
  { name: 'Bangalore', region: 'Karnataka', latitude: 12.9716, longitude: 77.5946, timezoneOffsetMinutes: 330 },
  { name: 'Hyderabad', region: 'Telangana', latitude: 17.385, longitude: 78.4867, timezoneOffsetMinutes: 330 },
  { name: 'Chennai', region: 'Tamil Nadu', latitude: 13.0827, longitude: 80.2707, timezoneOffsetMinutes: 330 },
  { name: 'Kolkata', region: 'West Bengal', latitude: 22.5726, longitude: 88.3639, timezoneOffsetMinutes: 330 },
  { name: 'Pune', region: 'Maharashtra', latitude: 18.5204, longitude: 73.8567, timezoneOffsetMinutes: 330 },
  { name: 'Ahmedabad', region: 'Gujarat', latitude: 23.0225, longitude: 72.5714, timezoneOffsetMinutes: 330 },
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
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami',
  'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi',
  'Purnima', 'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi',
  'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi',
  'Chaturdashi', 'Amavasya',
];
const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu',
  'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra',
  'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha',
  'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
];
const YOGAS = [
  'Vishkumbha', 'Preeti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma',
  'Dhriti', 'Shoola', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra',
  'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha',
  'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
];
const KARANAS  = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti', 'Shakuni', 'Chatushpada', 'Naga', 'Kimstughna'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MASAS    = ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwin', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'];

const UPCOMING_FESTIVALS: Festival[] = [
  { name: 'Maha Shivaratri', date: 'March 8, 2026', icon: '🔱', type: 'Major', daysLeft: 12 },
  { name: 'Holi', date: 'March 25, 2026', icon: '🎨', type: 'Major', daysLeft: 29 },
  { name: 'Ugadi / Gudi Padwa', date: 'April 9, 2026', icon: '🥭', type: 'Regional', daysLeft: 44 },
  { name: 'Sri Rama Navami', date: 'April 17, 2026', icon: '🏹', type: 'Major', daysLeft: 52 },
  { name: 'Akshaya Tritiya', date: 'May 10, 2026', icon: '✨', type: 'Major', daysLeft: 75 },
];

// Moon phase emoji based on lunar age (0-29.5 days)
const moonPhaseEmoji = (lunarAge: number): string => {
  const t = lunarAge / 29.530588853;
  if (t < 0.033) return '🌑';
  if (t < 0.133) return '🌒';
  if (t < 0.233) return '🌓';
  if (t < 0.367) return '🌔';
  if (t < 0.467) return '🌕';
  if (t < 0.567) return '🌖';
  if (t < 0.700) return '🌗';
  if (t < 0.833) return '🌘';
  return '🌑';
};

// ─────────────────────────────────────────────────────────
// Utilities
// ─────────────────────────────────────────────────────────
const toISODate = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const clampIndex = (value: number, length: number) =>
  ((Math.floor(value) % length) + length) % length;

const formatMinutes = (minutes: number) => {
  const n = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(n / 60);
  const min = n % 60;
  const sfx = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 || 12;
  return `${h12}:${String(min).padStart(2, '0')} ${sfx}`;
};

const formatRange = (start: number, end: number) =>
  `${formatMinutes(start)} – ${formatMinutes(end)}`;

const dayOfYear = (date: Date) => {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  return Math.floor((date.getTime() - start) / 86400000);
};

const solarEventMinutes = (
  dateValue: string,
  place: PanchangPlace,
  event: 'sunrise' | 'sunset'
): number => {
  const date = new Date(`${dateValue}T12:00:00Z`);
  const n = dayOfYear(date);
  const lonH = place.longitude / 15;
  const approx = event === 'sunrise' ? n + (6 - lonH) / 24 : n + (18 - lonH) / 24;
  const anomaly = 0.9856 * approx - 3.289;
  const trueLon = (anomaly + 1.916 * Math.sin(anomaly * Math.PI / 180) + 0.02 * Math.sin(2 * anomaly * Math.PI / 180) + 282.634) % 360;
  const raRaw = Math.atan(0.91764 * Math.tan(trueLon * Math.PI / 180)) * (180 / Math.PI);
  const ra = (raRaw + Math.floor(trueLon / 90) * 90 - Math.floor(raRaw / 90) * 90) / 15;
  const sinDec = 0.39782 * Math.sin(trueLon * Math.PI / 180);
  const cosDec = Math.cos(Math.asin(sinDec));
  const cosH = (Math.cos(90.833 * Math.PI / 180) - sinDec * Math.sin(place.latitude * Math.PI / 180)) /
               (cosDec * Math.cos(place.latitude * Math.PI / 180));
  if (cosH > 1 || cosH < -1) return event === 'sunrise' ? 360 : 1080;
  const hourAngle = event === 'sunrise'
    ? (360 - Math.acos(cosH) * 180 / Math.PI) / 15
    : (Math.acos(cosH) * 180 / Math.PI) / 15;
  const lmt = hourAngle + ra - 0.06571 * approx - 6.622;
  return (lmt - lonH) * 60 + place.timezoneOffsetMinutes;
};

const nearestPlace = (lat: number, lon: number) =>
  PLACES.reduce((nearest, place) => {
    const nd = Math.hypot(nearest.latitude - lat, nearest.longitude - lon);
    const pd = Math.hypot(place.latitude - lat, place.longitude - lon);
    return pd < nd ? place : nearest;
  }, PLACES[0]);

// ─────────────────────────────────────────────────────────
// Engine — pure local computation, no external source
// ─────────────────────────────────────────────────────────
const getPanchang = (dateValue: string, place: PanchangPlace) => {
  const date = new Date(`${dateValue}T12:00:00Z`);
  const daysSince = (date.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000;
  const lunarAge = ((daysSince % 29.530588853) + 29.530588853) % 29.530588853;
  const tithiIndex = clampIndex((lunarAge / 29.530588853) * 30, TITHIS.length);
  const paksha = tithiIndex < 15 ? 'Shukla Paksha' : 'Krishna Paksha';

  const sunrise = solarEventMinutes(dateValue, place, 'sunrise');
  const sunset  = solarEventMinutes(dateValue, place, 'sunset');
  const dayLen  = sunset - sunrise;
  const seg     = dayLen / 8;
  const weekday = date.getUTCDay();

  const rahuOrder  = [7, 1, 6, 4, 5, 3, 2];
  const yamaOrder  = [4, 3, 2, 1, 7, 6, 5];
  const gulikaOrder= [6, 5, 4, 3, 2, 1, 7];
  const segRange = (order: number[]) => {
    const s = sunrise + (order[weekday] - 1) * seg;
    return formatRange(s, s + seg);
  };

  const moonrise = sunrise + (lunarAge / 29.530588853) * 1440;
  const moonset  = moonrise + 720;

  // Masa (lunar month) — approximate from day count
  const masaIndex = clampIndex(Math.floor(daysSince / 29.53), MASAS.length);

  // Current minute of day for sun progress
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const sunProgress = Math.min(100, Math.max(0, ((nowMin - sunrise) / (sunset - sunrise)) * 100));
  const isDaytime = nowMin >= sunrise && nowMin <= sunset;

  return {
    dateLabel: date.toLocaleDateString('en-IN', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
    }),
    weekday: WEEKDAYS[weekday],
    paksha,
    tithi: TITHIS[tithiIndex],
    nakshatra: NAKSHATRAS[clampIndex(daysSince * 0.9856, NAKSHATRAS.length)],
    yoga: YOGAS[clampIndex(daysSince * 0.914, YOGAS.length)],
    karana: KARANAS[clampIndex(tithiIndex * 2, KARANAS.length)],
    masa: MASAS[masaIndex],
    sunrise: formatMinutes(sunrise),
    sunset:  formatMinutes(sunset),
    moonrise: formatMinutes(moonrise),
    moonset:  formatMinutes(moonset),
    moonPhase: moonPhaseEmoji(lunarAge),
    lunarAgeDays: Math.round(lunarAge),
    sunProgress,
    isDaytime,
    windows: [
      { label: 'Brahma Muhurat',  value: formatRange(sunrise - 96, sunrise - 48), tone: 'good' as const,    emoji: '🌅' },
      { label: 'Abhijit Muhurat', value: formatRange((sunrise+sunset)/2-24, (sunrise+sunset)/2+24), tone: 'good' as const, emoji: '⭐' },
      { label: 'Rahu Kaal',       value: segRange(rahuOrder),   tone: 'caution' as const, emoji: '⚠️' },
      { label: 'Yamaganda',       value: segRange(yamaOrder),   tone: 'caution' as const, emoji: '⚠️' },
      { label: 'Gulika',          value: segRange(gulikaOrder), tone: 'caution' as const, emoji: '⚠️' },
    ] satisfies PanchangWindow[],
  };
};

// ─────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────
export default function PanchangPage() {
  const [selectedPlace, setSelectedPlace] = useState<PanchangPlace>(PLACES[1]); // default Hyderabad
  const [dateValue, setDateValue]   = useState(toISODate(new Date()));
  const [geoStatus, setGeoStatus]   = useState('');
  const [customGeo, setCustomGeo]   = useState({
    latitude:  String(PLACES[1].latitude),
    longitude: String(PLACES[1].longitude),
  });
  const [festivals, setFestivals] = useState<Festival[]>(UPCOMING_FESTIVALS);

  useEffect(() => {
    const fetchFestivals = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('festivals')
          .select('name,date,icon,type')
          .gte('date', new Date().toISOString().split('T')[0])
          .order('date', { ascending: true })
          .limit(10);

        if (!data?.length) return;

        const today = new Date();
        setFestivals(data.map((festival) => {
          const festivalDate = new Date(festival.date);
          const daysLeft = Math.ceil((festivalDate.getTime() - today.getTime()) / 86400000);

          return {
            name: festival.name,
            date: festivalDate.toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            }),
            icon: festival.icon || '✨',
            type: festival.type || 'Regional',
            daysLeft: Math.max(daysLeft, 0),
          };
        }));
      } catch (error) {
        console.error('Error fetching festivals:', error);
      }
    };

    fetchFestivals();
  }, []);

  const panchang = useMemo(() => getPanchang(dateValue, selectedPlace), [dateValue, selectedPlace]);

  const astroMetrics: AstroMetric[] = [
    { label: 'Sunrise',  value: panchang.sunrise,  Icon: Sun,  isSun: true  },
    { label: 'Sunset',   value: panchang.sunset,   Icon: Sun,  isSun: true  },
    { label: 'Moonrise', value: panchang.moonrise, Icon: Moon, isSun: false },
    { label: 'Moonset',  value: panchang.moonset,  Icon: Moon, isSun: false },
  ];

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
      latitude: lat, longitude: lon,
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
        setSelectedPlace({ ...place, latitude, longitude, region: `Near ${place.name}`,
          timezoneOffsetMinutes: -new Date(`${dateValue}T12:00:00`).getTimezoneOffset() });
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

      {/* ── Header ─────────────────────────────────────── */}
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

        {/* ── Date & Location Controls ─────────────────── */}
        <section className="space-y-4 rounded-[2rem] border border-outline/10 bg-surface-bright p-4 shadow-level-1">
          {/* Date navigation */}
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-xl bg-surface-dim/50 flex items-center justify-center text-on-surface-variant active:scale-90 transition-transform">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <input
              type="date"
              value={dateValue}
              onChange={(e) => setDateValue(e.target.value)}
              className="flex-1 h-10 rounded-xl border border-outline/10 bg-surface px-3 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20 text-center"
            />
            <button onClick={() => navigate(1)} className="w-10 h-10 rounded-xl bg-surface-dim/50 flex items-center justify-center text-on-surface-variant active:scale-90 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Place selector */}
          <div className="flex gap-2">
            <select
              value={PLACES.some((p) => p.name === selectedPlace.name) ? selectedPlace.name : ''}
              onChange={(e) => updatePlace(e.target.value)}
              className="flex-1 h-11 rounded-xl border border-outline/10 bg-surface px-3 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
            >
              {!PLACES.some((p) => p.name === selectedPlace.name) && <option value="">Custom Location</option>}
              {PLACES.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
            </select>
            <button
              onClick={useCurrentLocation}
              className="w-11 h-11 rounded-xl bg-secondary text-on-secondary flex items-center justify-center shadow-level-1 active:scale-90 transition-transform"
              title="Use GPS"
            >
              <LocateFixed className="w-4 h-4" />
            </button>
          </div>

          {/* Custom coords (collapsible feel — show only if not a known place) */}
          <div className="grid grid-cols-3 gap-2">
            <input
              aria-label="Latitude"
              value={customGeo.latitude}
              onChange={(e) => setCustomGeo((c) => ({ ...c, latitude: e.target.value }))}
              className="h-9 col-span-1 rounded-lg border border-outline/10 bg-surface px-2 text-xs font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Lat"
            />
            <input
              aria-label="Longitude"
              value={customGeo.longitude}
              onChange={(e) => setCustomGeo((c) => ({ ...c, longitude: e.target.value }))}
              className="h-9 col-span-1 rounded-lg border border-outline/10 bg-surface px-2 text-xs font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Lon"
            />
            <button
              onClick={applyCustomGeo}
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

        {/* ── Primary Panchang Card ─────────────────────── */}
        <section className="overflow-hidden rounded-[2rem] bg-secondary text-on-secondary shadow-level-2">
          <div className="p-6">
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-on-secondary/60">
              {panchang.dateLabel}
            </p>
            <div className="mt-2 flex items-start justify-between gap-3">
              <h2 className="text-2xl font-bold leading-tight flex-1">
                {panchang.paksha}<br />
                <span className="text-on-secondary/70 text-lg">{panchang.tithi}</span>
              </h2>
              {/* Moon phase visual */}
              <div className="flex flex-col items-center gap-1">
                <span className="text-4xl leading-none">{panchang.moonPhase}</span>
                <span className="text-[9px] font-black uppercase tracking-wider text-on-secondary/50">
                  Day {panchang.lunarAgeDays}
                </span>
              </div>
            </div>
            <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-on-secondary/75">
              <MapPin className="h-4 w-4 flex-shrink-0" />
              {selectedPlace.name}, {selectedPlace.region}
            </p>
            <p className="mt-1 text-[10px] font-bold text-on-secondary/50 uppercase tracking-widest">
              {panchang.masa} Masa
            </p>
          </div>

          {/* 2×2 Panchanga grid */}
          <div className="grid grid-cols-2 border-t border-white/10">
            {[
              ['Nakshatra', panchang.nakshatra, '🌟'],
              ['Yoga',      panchang.yoga,      '🔱'],
              ['Karana',    panchang.karana,    '📿'],
              ['Vaar',      panchang.weekday,   '📅'],
            ].map(([label, value, emoji]) => (
              <div key={label} className="border-r border-t border-white/10 p-4">
                <p className="text-[9px] font-black uppercase tracking-widest text-on-secondary/50">{emoji} {label}</p>
                <p className="mt-1 text-sm font-bold truncate">{value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Sun Arc Progress ──────────────────────────── */}
        <section className="rounded-[2rem] border border-outline/10 bg-surface-bright p-5 shadow-level-1 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-black text-on-surface">
              <Sun className="w-4 h-4 text-primary" />
              Sun Arc — {selectedPlace.name}
            </div>
            <span className="text-[10px] font-bold text-on-surface-variant/50 uppercase tracking-widest">
              {panchang.isDaytime ? '☀️ Daytime' : '🌙 Nighttime'}
            </span>
          </div>

          {/* Progress bar */}
          <div className="relative h-3 bg-surface-dim rounded-full overflow-hidden">
            <div
              className="absolute left-0 top-0 h-full rounded-full transition-all duration-1000"
              style={{
                width: `${panchang.sunProgress}%`,
                background: 'linear-gradient(90deg, #974400 0%, #ffb77d 100%)',
              }}
            />
            {/* Sun indicator */}
            <div
              className="absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-primary-fixed shadow-level-2 flex items-center justify-center text-[10px] transition-all duration-1000"
              style={{ left: `calc(${panchang.sunProgress}% - 10px)` }}
            >
              ☀️
            </div>
          </div>

          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-on-surface-variant/50">
            <span>🌅 {panchang.sunrise}</span>
            <span>🌇 {panchang.sunset}</span>
          </div>
        </section>

        {/* ── Astro Metrics Grid ────────────────────────── */}
        <section className="grid grid-cols-2 gap-3">
          {astroMetrics.map(({ label, value, Icon, isSun }) => (
            <div
              key={label}
              className="rounded-2xl border border-outline/10 bg-surface-bright p-4 shadow-level-1 flex items-center gap-3"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${isSun ? 'bg-primary/10' : 'bg-secondary/10'}`}>
                <Icon className={`h-4 w-4 ${isSun ? 'text-primary' : 'text-secondary'}`} />
              </div>
              <div>
                <p className="text-[9px] font-black uppercase tracking-widest text-on-surface-variant/50">{label}</p>
                <p className="text-sm font-black text-on-surface">{value}</p>
              </div>
            </div>
          ))}
        </section>

        {/* ── Muhurat Windows ───────────────────────────── */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-secondary px-1">Muhurat Windows</h2>
          {panchang.windows.map((w) => (
            <div
              key={w.label}
              className={`relative overflow-hidden flex items-center justify-between gap-4 rounded-2xl bg-surface-bright p-4 shadow-level-1 border ${
                w.tone === 'good' ? 'border-success/20' : w.tone === 'caution' ? 'border-secondary/20' : 'border-outline/10'
              }`}
            >
              {/* Left color stripe */}
              <div
                className={`absolute left-0 top-0 h-full w-1 rounded-l-2xl ${
                  w.tone === 'good' ? 'bg-success' : w.tone === 'caution' ? 'bg-secondary' : 'bg-outline/30'
                }`}
              />

              <div className="flex items-center gap-3 pl-3">
                <span className="text-xl">{w.emoji}</span>
                <div>
                  <p className="text-sm font-black text-on-surface">{w.label}</p>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-on-surface-variant/50">
                    {w.tone === 'good' ? 'Auspicious' : 'Avoid'}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs font-bold text-on-surface-variant leading-snug">
                  {w.value.split(' – ').map((t, i) => (
                    <span key={i} className="block">{i === 0 ? t : `→ ${t}`}</span>
                  ))}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* ── Extended Panchang — fully local ──────────── */}
        <section className="glow-card rounded-[2rem] p-5 space-y-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-[#ffb77d]/60">
              TempleUtsav Engine
            </p>
            <h2 className="text-lg font-bold text-[#ffb77d]">Extended Panchang</h2>
            <p className="text-[11px] text-white/40 font-medium mt-0.5">
              Computed locally · No external sources
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Masa',      value: panchang.masa,          emoji: '🌙' },
              { label: 'Paksha',    value: panchang.paksha.split(' ')[0], emoji: '🔆' },
              { label: 'Tithi',     value: panchang.tithi,         emoji: '📿' },
              { label: 'Nakshatra', value: panchang.nakshatra,     emoji: '🌟' },
              { label: 'Yoga',      value: panchang.yoga,          emoji: '🔱' },
              { label: 'Karana',    value: panchang.karana,        emoji: '⚡' },
            ].map(({ label, value, emoji }) => (
              <div
                key={label}
                className="rounded-xl p-3"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(151,68,0,0.2)' }}
              >
                <p className="text-[9px] font-black uppercase tracking-widest text-white/40">{emoji} {label}</p>
                <p className="text-sm font-bold text-white/80 mt-0.5 truncate">{value}</p>
              </div>
            ))}
          </div>

          <div
            className="rounded-xl p-3 text-center"
            style={{ background: 'rgba(151,68,0,0.12)', border: '1px solid rgba(151,68,0,0.25)' }}
          >
            <p className="text-[9px] font-black uppercase tracking-widest text-[#ffb77d]/60">Moon Age</p>
            <p className="text-2xl font-bold text-[#ffb77d] mt-1">
              {panchang.moonPhase} Day {panchang.lunarAgeDays} / 30
            </p>
            <div className="mt-2 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-[#ffb77d]/60"
                style={{ width: `${(panchang.lunarAgeDays / 30) * 100}%` }}
              />
            </div>
          </div>
        </section>

        {/* ── Tomorrow Preview button ───────────────────── */}
        <section className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-secondary">Upcoming Festivals</h2>
            <Link href="/discover" className="text-[10px] font-black uppercase tracking-widest text-primary">
              View All
            </Link>
          </div>
          <div className="-mx-5 flex gap-4 overflow-x-auto px-5 pb-4 hide-scrollbar">
            {festivals.map((festival) => (
              <div
                key={`${festival.name}-${festival.date}`}
                className="flex w-[240px] flex-shrink-0 flex-col justify-between rounded-[2rem] border border-outline/10 bg-surface-bright p-5 shadow-level-1"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-2xl">{festival.icon}</span>
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-[9px] font-black uppercase tracking-widest text-primary">
                      {festival.type}
                    </span>
                  </div>
                  <h3 className="mb-1 text-base font-bold text-on-surface">{festival.name}</h3>
                  <p className="text-xs font-semibold text-on-surface-variant/70">{festival.date}</p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-outline/5 pt-4">
                  <span className="text-[10px] font-black uppercase tracking-widest text-secondary">
                    {festival.daysLeft} days away
                  </span>
                  <Link href="/temples" className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary/10 text-secondary">
                    <CalendarDays className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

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
