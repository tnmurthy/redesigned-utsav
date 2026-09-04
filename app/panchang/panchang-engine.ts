// ─────────────────────────────────────────────────────────
// Panchang computation engine — pure local computation, no external source
// ─────────────────────────────────────────────────────────

export type PanchangPlace = {
  name: string;
  region: string;
  latitude: number;
  longitude: number;
  timezoneOffsetMinutes: number;
};

export type PanchangWindow = {
  label: string;
  value: string;
  tone: 'good' | 'caution' | 'neutral';
  emoji: string;
};

export type Panchang = {
  dateLabel: string;
  weekday: string;
  paksha: string;
  tithi: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  masa: string;
  sunrise: string;
  sunset: string;
  moonrise: string;
  moonset: string;
  moonPhase: string;
  lunarAgeDays: number;
  sunProgress: number;
  isDaytime: boolean;
  windows: PanchangWindow[];
};

// ─────────────────────────────────────────────────────────
// Data
// ─────────────────────────────────────────────────────────
export const PLACES: PanchangPlace[] = [
  { name: 'Delhi',     region: 'NCR',           latitude: 28.6139, longitude: 77.209,  timezoneOffsetMinutes: 330 },
  { name: 'Hyderabad', region: 'Telangana',     latitude: 17.385,  longitude: 78.4867, timezoneOffsetMinutes: 330 },
  { name: 'Bangalore', region: 'Karnataka',     latitude: 12.9716, longitude: 77.5946, timezoneOffsetMinutes: 330 },
  { name: 'Mumbai',    region: 'Maharashtra',   latitude: 19.076,  longitude: 72.8777, timezoneOffsetMinutes: 330 },
  { name: 'Chennai',   region: 'Tamil Nadu',    latitude: 13.0827, longitude: 80.2707, timezoneOffsetMinutes: 330 },
  { name: 'Kolkata',   region: 'West Bengal',   latitude: 22.5726, longitude: 88.3639, timezoneOffsetMinutes: 330 },
  { name: 'Pune',      region: 'Maharashtra',   latitude: 18.5204, longitude: 73.8567, timezoneOffsetMinutes: 330 },
  { name: 'Varanasi',  region: 'Uttar Pradesh', latitude: 25.3176, longitude: 82.9739, timezoneOffsetMinutes: 330 },
  { name: 'Ujjain',    region: 'Madhya Pradesh',latitude: 23.1765, longitude: 75.7885, timezoneOffsetMinutes: 330 },
  { name: 'Haridwar',  region: 'Uttarakhand',   latitude: 29.9457, longitude: 78.1642, timezoneOffsetMinutes: 330 },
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
export const toISODate = (date: Date) => {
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

export const nearestPlace = (lat: number, lon: number) =>
  PLACES.reduce((nearest, place) => {
    const nd = Math.hypot(nearest.latitude - lat, nearest.longitude - lon);
    const pd = Math.hypot(place.latitude - lat, place.longitude - lon);
    return pd < nd ? place : nearest;
  }, PLACES[0]);

// ─────────────────────────────────────────────────────────
// Engine
// ─────────────────────────────────────────────────────────
export const getPanchang = (dateValue: string, place: PanchangPlace): Panchang => {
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
    ],
  };
};
