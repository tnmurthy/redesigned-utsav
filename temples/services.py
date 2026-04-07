import math
import requests
from typing import Optional
from decimal import Decimal


class TempleMapService:
    NOMINATIM_URL = "https://nominatim.openstreetmap.org"
    OVERPASS_URL = "https://overpass-api.de/api/interpreter"
    USER_AGENT = "UtsavTempleApp/1.0"

    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({"User-Agent": self.USER_AGENT})

    def geocode_address(self, city: str, state: str = "India") -> Optional[dict]:
        """Convert city/state to lat/lng using Nominatim"""
        query = f"{city}, {state}"
        params = {"q": query, "format": "json", "limit": 1}
        try:
            resp = self.session.get(
                f"{self.NOMINATIM_URL}/search",
                params=params,
                timeout=10
            )
            resp.raise_for_status()
            data = resp.json()
            if data:
                return {
                    "lat": float(data[0]["lat"]),
                    "lng": float(data[0]["lon"]),
                    "display_name": data[0].get("display_name", "")
                }
        except Exception:
            pass
        return None

    def reverse_geocode(self, lat: float, lng: float) -> Optional[dict]:
        """Get address from lat/lng"""
        params = {"lat": lat, "lon": lng, "format": "json"}
        try:
            resp = self.session.get(
                f"{self.NOMINATIM_URL}/reverse",
                params=params,
                timeout=10
            )
            resp.raise_for_status()
            data = resp.json()
            if data:
                return {
                    "display_name": data.get("display_name", ""),
                    "city": self._extract_city(data),
                    "state": self._extract_state(data),
                }
        except Exception:
            pass
        return None

    def search_osm_temples(
        self, lat: float, lng: float, radius_km: float = 2.0
    ) -> list[dict]:
        """Search for temples near coordinates using Overpass API"""
        radius_m = int(radius_km * 1000)
        query = f"""
        [out:json][timeout:25];
        (
          node["amenity"="place_of_worship"]["religion"="hindu"](around:{radius_m},{lat},{lng});
          way["amenity"="place_of_worship"]["religion"="hindu"](around:{radius_m},{lat},{lng});
        );
        out center;
        """
        try:
            resp = self.session.get(
                self.OVERPASS_URL,
                params={"data": query},
                timeout=30
            )
            resp.raise_for_status()
            data = resp.json()
            temples = []
            for element in data.get("elements", []):
                if element["type"] == "node":
                    t_lat = element["lat"]
                    t_lng = element["lon"]
                elif element["type"] == "way" and "center" in element:
                    t_lat = element["center"]["lat"]
                    t_lng = element["center"]["lon"]
                else:
                    continue

                temples.append({
                    "osm_id": element["id"],
                    "osm_type": element["type"],
                    "name": element.get("tags", {}).get("name", "Unknown Temple"),
                    "lat": t_lat,
                    "lng": t_lng,
                    " deity": element.get("tags", {}).get("deity", ""),
                    "addr_city": element.get("tags", {}).get("addr:city", ""),
                    "addr_state": element.get("tags", {}).get("addr:state", ""),
                })
            return temples
        except Exception:
            return []

    def find_nearby_temples(
        self, lat: float, lng: float, radius_km: float = 2.0
    ) -> list[dict]:
        """Find temples from OSM within radius, sorted by distance"""
        osm_temples = self.search_osm_temples(lat, lng, radius_km)
        for temple in osm_temples:
            temple["distance_km"] = self._haversine_distance(
                lat, lng, temple["lat"], temple["lng"]
            )
        osm_temples.sort(key=lambda x: x["distance_km"])
        return osm_temples

    def search_by_city(self, city: str, state: str = "India") -> list[dict]:
        """Search for temples in a city"""
        coords = self.geocode_address(city, state)
        if not coords:
            return []
        return self.find_nearby_temples(coords["lat"], coords["lng"], radius_km=5.0)

    @staticmethod
    def _haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """Calculate distance between two points in km"""
        R = 6371
        phi1, phi2 = math.radians(lat1), math.radians(lat2)
        dphi = math.radians(lat2 - lat1)
        dlambda = math.radians(lon2 - lon1)
        a = math.sin(dphi/2)**2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda/2)**2
        return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))

    @staticmethod
    def _extract_city(data: dict) -> str:
        addr = data.get("address", {})
        return addr.get("city") or addr.get("town") or addr.get("village") or ""

    @staticmethod
    def _extract_state(data: dict) -> str:
        addr = data.get("address", {})
        return addr.get("state", "")