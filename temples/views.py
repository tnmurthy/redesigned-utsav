from rest_framework import generics, permissions, viewsets
from rest_framework.filters import SearchFilter

from .models import Temple, TempleAdmin, TempleSettings
from .serializers import TempleAdminSerializer, TempleSerializer, TempleSettingsSerializer


class TempleViewSet(viewsets.ModelViewSet):
    """List, retrieve, create, and update temples."""

    serializer_class = TempleSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filter_backends = [SearchFilter]
    search_fields = ['name', 'city', 'primary_deity']

    def get_queryset(self):
        qs = Temple.objects.prefetch_related('deities', 'images')
        city = self.request.query_params.get('city')
        deity = self.request.query_params.get('deity')
        if city:
            qs = qs.filter(city__icontains=city)
        if deity:
            qs = qs.filter(primary_deity__icontains=deity)
        return qs


class TempleSettingsView(generics.RetrieveUpdateAPIView):
    serializer_class = TempleSettingsSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        temple_id = self.kwargs['temple_pk']
        settings, _ = TempleSettings.objects.get_or_create(temple_id=temple_id)
        return settings


class TempleAdminViewSet(viewsets.ModelViewSet):
    """Manage temple admin assignments."""

    serializer_class = TempleAdminSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return TempleAdmin.objects.filter(temple_id=self.kwargs['temple_pk'])
