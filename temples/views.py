from rest_framework import generics, permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.filters import SearchFilter

from identity.permissions import IsSuperAdmin, IsTempleAdmin, IsTempleOwner
from .models import Temple, TempleAdmin, TempleSettings
from .serializers import (
    TempleAdminSerializer,
    TempleSerializer,
    TempleSettingsSerializer,
    NearbyTempleSerializer,
)
from .services import TempleMapService


class TempleViewSet(viewsets.ModelViewSet):
    """List, retrieve, create, and update temples."""

    serializer_class = TempleSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filter_backends = [SearchFilter]
    search_fields = ['name', 'city', 'primary_deity']

    def get_permissions(self):
        if self.action in ['update', 'partial_update', 'destroy']:
            return [IsTempleAdmin()]
        if self.action == 'create':
            return [permissions.IsAuthenticated()] # Allow authenticated users to create (application flow)
        return [permissions.AllowAny()]

    def get_queryset(self):
        qs = Temple.objects.prefetch_related('deities', 'images')
        city = self.request.query_params.get('city')
        deity = self.request.query_params.get('deity')
        featured = self.request.query_params.get('featured')
        
        if city:
            qs = qs.filter(city__icontains=city)
        if deity:
            qs = qs.filter(primary_deity__icontains=deity)
        if featured == 'true':
            qs = qs.filter(is_featured=True)
            
        # Prioritize featured and high-popularity temples
        return qs.order_by('-is_featured', '-popularity_score', 'name')

    @action(detail=False, methods=['get'])
    def nearby(self, request):
        """Search temples near user's location using OpenStreetMap.
        
        Query params:
            lat: float - Latitude
            lng: float - Longitude  
            radius: float - Radius in km (default 2.0, max 10.0)
        """
        try:
            lat = float(request.query_params.get('lat', 0))
            lng = float(request.query_params.get('lng', 0))
            radius = min(float(request.query_params.get('radius', 2.0)), 10.0)
        except (TypeError, ValueError):
            return Response(
                {'error': 'lat, lng, and radius must be valid numbers'},
                status=400
            )

        if not lat or not lng:
            return Response(
                {'error': 'lat and lng are required'},
                status=400
            )

        service = TempleMapService()
        temples = service.find_nearby_temples(lat, lng, radius)
        serializer = NearbyTempleSerializer(temples, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def search_city(self, request):
        """Search temples by city name.
        
        Query params:
            city: str - City name
            state: str - State (default 'India')
        """
        city = request.query_params.get('city', '')
        state = request.query_params.get('state', 'India')
        
        if not city:
            return Response({'error': 'city is required'}, status=400)

        service = TempleMapService()
        temples = service.search_by_city(city, state)
        serializer = NearbyTempleSerializer(temples, many=True)
        return Response(serializer.data)


class TempleSettingsView(generics.RetrieveUpdateAPIView):
    serializer_class = TempleSettingsSerializer
    permission_classes = [IsTempleAdmin]

    def get_object(self):
        temple_id = self.kwargs['temple_pk']
        settings, _ = TempleSettings.objects.get_or_create(temple_id=temple_id)
        return settings


class TempleAdminViewSet(viewsets.ModelViewSet):
    """Manage temple admin assignments."""

    serializer_class = TempleAdminSerializer
    permission_classes = [IsTempleOwner]

    def get_queryset(self):
        return TempleAdmin.objects.filter(temple_id=self.kwargs['temple_pk'])
