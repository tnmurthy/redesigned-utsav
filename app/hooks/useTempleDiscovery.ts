import { useState, useEffect, useCallback } from 'react';

export type GeolocationErrorCode = 
  | 'PERMISSION_DENIED'
  | 'POSITION_UNAVAILABLE'
  | 'TIMEOUT'
  | 'BROWSER_UNSUPPORTED';

export type APIErrorCode = 
  | 'GATEWAY_TIMEOUT'
  | 'NETWORK_ERROR'
  | 'NO_RESULTS'
  | 'SERVER_ERROR';

export interface Temple {
  id?: string;
  osm_id?: number;
  name: string;
  latitude: number;
  longitude: number;
  primary_deity?: string;
  deity?: string;
  city?: string;
  addr_city?: string;
  isExternal: boolean; // true = OSM Discovery, false = Registered in Platform
  images?: any[];
  is_featured?: boolean;
}

export type GeocodingState =
  | { status: 'idle' }
  | { status: 'requesting_geolocation' }
  | { status: 'fetching_nearby'; lat: number; lng: number }
  | { status: 'fetching_city'; city: string; state?: string }
  | { 
      status: 'success'; 
      temples: Temple[]; 
      lat: number; 
      lng: number; 
      source: 'osm' | 'database_fallback' | 'cache' 
    }
  | { 
      status: 'error'; 
      errorType: 'geolocation' | 'api';
      code: GeolocationErrorCode | APIErrorCode;
      message: string;
      fallbackTemples: Temple[]; // Local/Featured temples to show as fallback
    };

const API_TIMEOUT_MS = 5000;

export function useTempleDiscovery() {
  const [state, setState] = useState<GeocodingState>({ status: 'idle' });

  const fetchWithTimeout = useCallback(async (url: string, options: RequestInit = {}) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
    try {
      const response = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(id);
      return response;
    } catch (error) {
      clearTimeout(id);
      throw error;
    }
  }, []);

  const triggerDatabaseFallback = useCallback(async (lat: number, lng: number, code: APIErrorCode, message: string) => {
    try {
      const res = await fetch(`/api/temples/?featured=true`);
      if (!res.ok) throw new Error('Fallback API failed');
      const data = await res.json();
      const results = data.results || data;
      const dbTemples: Temple[] = results.map((t: any) => ({
        ...t,
        latitude: t.latitude || t.lat,
        longitude: t.longitude || t.lng,
        isExternal: false
      }));

      setState({
        status: 'error',
        errorType: 'api',
        code,
        message,
        fallbackTemples: dbTemples
      });
    } catch (fallbackErr) {
      setState({
        status: 'error',
        errorType: 'api',
        code: 'NETWORK_ERROR',
        message: 'Network is offline. No temples could be loaded.',
        fallbackTemples: []
      });
    }
  }, []);

  const getNearbyTemples = useCallback(async (lat: number, lng: number) => {
    setState({ status: 'fetching_nearby', lat, lng });
    try {
      const res = await fetchWithTimeout(
        `/api/temples/nearby/?lat=${lat}&lng=${lng}&radius=3`
      );
      
      if (!res.ok) throw new Error('API_FAILED');
      
      const data = await res.json();
      if (!data || data.length === 0) {
        throw new Error('NO_RESULTS');
      }

      const temples: Temple[] = data.map((t: any) => ({
        ...t,
        latitude: t.latitude || t.lat,
        longitude: t.longitude || t.lng,
        isExternal: true
      }));

      // Cache successful location
      localStorage.setItem('last_known_lat', String(lat));
      localStorage.setItem('last_known_lng', String(lng));

      setState({ status: 'success', temples, lat, lng, source: 'osm' });
    } catch (err: any) {
      console.warn('Live geocoding lookup failed. Falling back to DB featured list.', err);
      const isAbort = err.name === 'AbortError' || err.message === 'API_FAILED';
      const code = isAbort ? 'GATEWAY_TIMEOUT' : 'SERVER_ERROR';
      const msg = isAbort 
        ? 'Live discovery timed out. Displaying featured temples.' 
        : 'Live discovery failed. Displaying featured temples.';
      await triggerDatabaseFallback(lat, lng, code, msg);
    }
  }, [fetchWithTimeout, triggerDatabaseFallback]);

  const searchByCityName = useCallback(async (city: string, stateName: string = 'India') => {
    setState({ status: 'fetching_city', city, state: stateName });
    try {
      const res = await fetchWithTimeout(
        `/api/temples/search_city/?city=${encodeURIComponent(city)}&state=${encodeURIComponent(stateName)}`
      );
      
      if (!res.ok) throw new Error('API_FAILED');
      
      const data = await res.json();
      if (!data || data.length === 0) {
        throw new Error('NO_RESULTS');
      }

      const temples: Temple[] = data.map((t: any) => ({
        ...t,
        latitude: t.latitude || t.lat,
        longitude: t.longitude || t.lng,
        isExternal: true
      }));

      const lat = temples[0]?.latitude || 17.3850;
      const lng = temples[0]?.longitude || 78.4867;

      setState({ status: 'success', temples, lat, lng, source: 'osm' });
    } catch (err: any) {
      console.warn('City geocoding search failed. Falling back to DB featured list.', err);
      const isAbort = err.name === 'AbortError' || err.message === 'API_FAILED';
      const code = isAbort ? 'GATEWAY_TIMEOUT' : 'SERVER_ERROR';
      const msg = isAbort 
        ? `Search for ${city} timed out. Displaying featured temples.` 
        : `Search for ${city} failed. Displaying featured temples.`;
      await triggerDatabaseFallback(17.3850, 78.4867, code, msg);
    }
  }, [fetchWithTimeout, triggerDatabaseFallback]);

  const startDiscovery = useCallback(() => {
    if (typeof window === 'undefined') return;

    if (!navigator.geolocation) {
      setState({
        status: 'error',
        errorType: 'geolocation',
        code: 'BROWSER_UNSUPPORTED',
        message: 'Geolocation is not supported by your browser.',
        fallbackTemples: []
      });
      triggerDatabaseFallback(17.3850, 78.4867, 'SERVER_ERROR', 'Browser does not support geolocation. Displaying featured temples.');
      return;
    }

    setState({ status: 'requesting_geolocation' });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        getNearbyTemples(position.coords.latitude, position.coords.longitude);
      },
      (error) => {
        let code: GeolocationErrorCode = 'POSITION_UNAVAILABLE';
        if (error.code === error.PERMISSION_DENIED) code = 'PERMISSION_DENIED';
        if (error.code === error.TIMEOUT) code = 'TIMEOUT';

        // Check cache before failing
        const cachedLat = localStorage.getItem('last_known_lat');
        const cachedLng = localStorage.getItem('last_known_lng');
        if (cachedLat && cachedLng) {
          getNearbyTemples(parseFloat(cachedLat), parseFloat(cachedLng));
          return;
        }

        triggerDatabaseFallback(17.3850, 78.4867, 'NO_RESULTS', 'Location access denied or unavailable. Displaying featured temples.');
      },
      { timeout: 5000, enableHighAccuracy: false }
    );
  }, [getNearbyTemples, triggerDatabaseFallback]);

  return { state, startDiscovery, getNearbyTemples, searchByCityName };
}
