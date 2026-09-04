from rest_framework import permissions, viewsets, status
from rest_framework.filters import SearchFilter
from rest_framework.response import Response

from identity.permissions import IsTempleAdmin
from .models import Event, EventSeva, Seva
from .serializers import EventSerializer, EventSevaSerializer, SevaSerializer


class EventViewSet(viewsets.ModelViewSet):
    """CRUD for temple events."""

    serializer_class = EventSerializer
    filter_backends = [SearchFilter]
    search_fields = ['title', 'description', 'event_type']

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsTempleAdmin()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        qs = Event.objects.select_related('temple', 'deity').prefetch_related('event_sevas')
        temple_id = self.kwargs.get('temple_pk') or self.request.query_params.get('temple')
        
        if temple_id:
            qs = qs.filter(temple_id=temple_id)
            
        date = self.request.query_params.get('date')
        if date:
            qs = qs.filter(start_datetime__date=date)
            
        status_param = self.request.query_params.get('status', 'PUBLISHED')
        # If user is not an admin of this temple, only show PUBLISHED
        # (Simplified check: if no temple_id, just show PUBLISHED)
        if not self.request.user.is_staff and status_param != 'PUBLISHED':
             qs = qs.filter(status='PUBLISHED')
        else:
             qs = qs.filter(status=status_param)
        
        benefit = self.request.query_params.get('benefit')
        if benefit:
            qs = qs.filter(benefit_tags__contains=benefit)
            
        return qs

    def perform_create(self, serializer):
        # Additional safety check for creation
        temple = serializer.validated_data.get('temple')
        if not self.request.user.is_superuser:
            from temples.models import TempleAdmin
            if not TempleAdmin.objects.filter(user=self.request.user, temple=temple).exists():
                from rest_framework.exceptions import PermissionDenied
                raise PermissionDenied("You do not have permission to create events for this temple.")
        serializer.save()


class SevaViewSet(viewsets.ModelViewSet):
    """CRUD for temple sevas."""

    serializer_class = SevaSerializer
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsTempleAdmin()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        qs = Seva.objects.select_related('temple')
        temple_id = self.kwargs.get('temple_pk') or self.request.query_params.get('temple')
        if temple_id:
            qs = qs.filter(temple_id=temple_id)
        return qs

    def perform_create(self, serializer):
        temple = serializer.validated_data.get('temple')
        if not self.request.user.is_superuser:
            from temples.models import TempleAdmin
            if not TempleAdmin.objects.filter(user=self.request.user, temple=temple).exists():
                from rest_framework.exceptions import PermissionDenied
                raise PermissionDenied("You do not have permission to create sevas for this temple.")
        serializer.save()


class EventSevaViewSet(viewsets.ModelViewSet):
    """Link sevas to events with optional price/capacity overrides."""

    serializer_class = EventSevaSerializer
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsTempleAdmin()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        return EventSeva.objects.filter(event_id=self.kwargs['event_pk'])
