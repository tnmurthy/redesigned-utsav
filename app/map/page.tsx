'use client';

import React, { useEffect, useRef, useState } from 'react';
import { 
  ChevronLeft, 
  Search, 
  SlidersHorizontal,
  Navigation,
  Star,
  RefreshCw
} from 'lucide-react';
import Link from 'next/link';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function MapViewPage() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [selectedTemple, setSelectedTemple] = useState<any>(null);
  const [scanning, setScanning] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [lng] = useState(78.4867); // Hyderabad center
  const [lat] = useState(17.3850);
  const [zoom] = useState(11);

  const markersRef = useRef<maplibregl.Marker[]>([]);

  const addMarker = (temple: any, isExternal: boolean = false) => {
    if (map.current && temple.latitude !== undefined && temple.longitude !== undefined) {
      const el = document.createElement('div');
      el.className = 'custom-marker';
      const color = isExternal ? '#F59E0B' : '#800000'; // Saffron for OSM, Maroon for DB
      el.innerHTML = `
        <div class="p-2 rounded-full bg-[${color}] shadow-lg border-2 border-white cursor-pointer hover:scale-110 transition-transform">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
        </div>
      `;

      el.addEventListener('click', () => {
        setSelectedTemple({ ...temple, isExternal });
        map.current?.flyTo({
          center: [temple.longitude, temple.latitude],
          zoom: 15,
          essential: true
        });
      });

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([temple.longitude, temple.latitude])
        .addTo(map.current!);
      
      markersRef.current.push(marker);
    }
  };

  useEffect(() => {
    if (map.current) return;

    if (mapContainer.current) {
      map.current = new maplibregl.Map({
        container: mapContainer.current,
        style: 'https://tiles.openfreemap.org/styles/positron',
        center: [lng, lat],
        zoom: zoom
      });

      map.current.addControl(new maplibregl.NavigationControl(), 'bottom-right');
    }
  }, [lng, lat, zoom]);

  const fetchTemples = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/temples/`);
      if (response.ok) {
        const data = await response.json();
        const templeList = data.results || data;
        // Render DB markers
        templeList.forEach((t: any) => addMarker(t, false));
      }
    } catch (error) {
      console.error('Error fetching temples:', error);
    }
  };

  const handleScanArea = async () => {
    if (!map.current || scanning) return;
    setScanning(true);
    
    const center = map.current.getCenter();
    try {
      const response = await fetch(`${API_BASE}/api/temples/nearby/?lat=${center.lat}&lng=${center.lng}&radius=3`);
      if (response.ok) {
        const data = await response.json();
        // Rename keys to match our internal schema for rendering
        const externalTemples = data.map((t: any) => ({
          ...t,
          latitude: t.lat,
          longitude: t.lng,
          isExternal: true
        }));
        
        externalTemples.forEach((t: any) => addMarker(t, true));
      }
    } catch (error) {
      console.error('Error scanning area:', error);
    } finally {
      setScanning(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery || !map.current) return;
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
      if (response.ok) {
        const data = await response.json();
        if (data && data.length > 0) {
          const { lat, lon } = data[0];
          map.current.flyTo({ center: [parseFloat(lon), parseFloat(lat)], zoom: 14 });
        }
      }
    } catch (error) {
      console.error('Geocoding error:', error);
    }
  };

  useEffect(() => {
    if (map.current) {
       map.current.on('load', fetchTemples);
    }
  }, [map.current]);

  return (
    <div className="flex flex-col h-full bg-surface relative overflow-hidden font-sans">
      
      {/* Search Overlay */}
      <div className="absolute top-12 left-6 right-6 z-20 space-y-4">
        <div className="flex gap-3 items-center">
           <Link href="/" className="p-3.5 rounded-2xl bg-surface-bright shadow-level-2 text-on-surface-variant/40">
             <ChevronLeft className="w-5 h-5" />
           </Link>
           <h2 className="flex-1 text-center font-serif font-bold text-on-surface text-lg pr-10">Find Temples</h2>
        </div>
        
        <div className="flex gap-3">
           <form onSubmit={handleSearch} className="flex-1 bg-surface-bright shadow-level-2 rounded-2xl px-5 py-3.5 flex items-center gap-3">
              <Search className="w-5 h-5 text-on-surface-variant/40" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search location (e.g., Miyapur)" 
                className="flex-1 bg-transparent border-none outline-none text-sm font-semibold text-on-surface placeholder-on-surface-variant/20"
              />
              <button type="submit" className="hidden">Search</button>
              <SlidersHorizontal className="w-4 h-4 text-on-surface-variant/20" />
           </form>
           <button className="bg-secondary p-4 rounded-2xl shadow-level-2 text-on-secondary flex items-center justify-center active:scale-95 transition-all" onClick={handleScanArea}>
              <RefreshCw className={`w-5 h-5 ${scanning ? 'animate-spin' : ''}`} />
           </button>
        </div>
      </div>

      {/* Map Content */}
      <div className="flex-1 relative">
        <div ref={mapContainer} className="absolute inset-0" />
        
        {/* Floating Scan Button */}
        <button 
          onClick={handleScanArea}
          disabled={scanning}
          className="absolute top-44 left-1/2 -translate-x-1/2 px-6 py-3 bg-surface-bright shadow-level-2 rounded-full border border-primary/10 flex items-center gap-2 group active:scale-95 transition-all z-10"
        >
          <div className={`w-2 h-2 rounded-full ${scanning ? 'bg-primary animate-ping' : 'bg-primary'}`}></div>
          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest font-sans">
            {scanning ? 'Scanning Area...' : 'Scan This Area'}
          </span>
        </button>

        <button 
          onClick={() => {
            if (navigator.geolocation) {
              navigator.geolocation.getCurrentPosition((position) => {
                map.current?.flyTo({
                  center: [position.coords.longitude, position.coords.latitude],
                  zoom: 14
                });
              });
            }
          }}
          className="absolute bottom-80 right-6 p-4 rounded-2xl bg-surface-bright shadow-level-2 text-secondary border border-outline/5 active:scale-95 transition-all z-10"
        >
           <Navigation className="w-5 h-5" />
        </button>
      </div>

      {/* Temple Card Bottom Sheet Overlay */}
      <div className={`absolute bottom-0 w-full p-6 bg-surface-bright rounded-t-[2.5rem] shadow-level-2 z-30 pb-safe transition-transform duration-500 ${selectedTemple ? 'translate-y-0' : 'translate-y-full'}`}>
         <div className="w-12 h-1.5 bg-outline/10 rounded-full mx-auto mb-6 cursor-pointer" onClick={() => setSelectedTemple(null)}></div>
         
         {selectedTemple && (
           <>
            <div className="flex gap-4 mb-6">
                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-surface-dim flex-shrink-0 shadow-inner">
                  <img 
                    src={selectedTemple.images?.[0]?.image || "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&q=80&w=200"}
                    alt={selectedTemple.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 flex flex-col justify-center">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h4 className="font-serif font-bold text-on-surface text-lg leading-tight">{selectedTemple.name}</h4>
                    {selectedTemple.isExternal && (
                      <span className="px-2 py-0.5 bg-primary/10 text-primary text-[8px] font-bold uppercase rounded-md tracking-tighter">OSM Discovery</span>
                    )}
                  </div>
                  <p className="text-[11px] font-semibold text-on-surface-variant mb-2 uppercase tracking-tight">
                    {selectedTemple.primary_deity || selectedTemple.deity || 'Sacred Temple'} • {selectedTemple.city || selectedTemple.addr_city || 'India'}
                  </p>
                  <div className="flex gap-0.5">
                      {[1,2,3,4,5].map(i => <Star key={i} className="w-3.5 h-3.5 text-primary fill-primary" />)}
                  </div>
                </div>
            </div>

            <div className="flex gap-4">
                {selectedTemple.isExternal ? (
                  <button className="flex-1 py-4 rounded-full bg-primary text-on-primary font-bold text-xs uppercase tracking-widest shadow-level-1 active:scale-[0.98] transition-all">
                    Register Temple
                  </button>
                ) : (
                  <>
                    <Link href={`/temples/${selectedTemple.id}`} className="flex-1 py-4 rounded-full border-2 border-secondary text-secondary font-bold text-xs uppercase tracking-widest active:scale-[0.98] transition-all text-center">
                      View Details
                    </Link>
                    <Link href={`/bookings?temple=${selectedTemple.id}`} className="flex-1 py-4 rounded-full bg-secondary text-on-secondary font-bold text-xs uppercase tracking-widest shadow-level-1 active:scale-[0.98] transition-all text-center">
                      Book Seva
                    </Link>
                  </>
                )}
            </div>
           </>
         )}
      </div>

      <style jsx global>{`
        .maplibregl-ctrl-bottom-right {
          bottom: 200px !important;
          right: 20px !important;
        }
        .maplibregl-ctrl-group {
          border-radius: 16px !important;
          border: none !important;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1) !important;
        }
      `}</style>
    </div>
  );
}
