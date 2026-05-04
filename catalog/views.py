from rest_framework import permissions, viewsets
from rest_framework.filters import SearchFilter

from .models import Event, EventSeva, Seva
from .serializers import EventSerializer, EventSevaSerializer, SevaSerializer


class EventViewSet(viewsets.ModelViewSet):
    """CRUD for temple events."""

    serializer_class = EventSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filter_backends = [SearchFilter]
    search_fields = ['title', 'description', 'event_type']

    def get_queryset(self):
        qs = Event.objects.select_related('temple', 'deity').prefetch_related('event_sevas')
        temple_id = self.kwargs.get('temple_pk')
        if temple_id:
            qs = qs.filter(temple_id=temple_id)
        date = self.request.query_params.get('date')
        if date:
            qs = qs.filter(start_datetime__date=date)
        status = self.request.query_params.get('status', 'PUBLISHED')
        qs = qs.filter(status=status)
        
        benefit = self.request.query_params.get('benefit')
        if benefit:
            qs = qs.filter(benefit_tags__contains=benefit)
            
        return qs


class SevaViewSet(viewsets.ModelViewSet):
    """CRUD for temple sevas."""

    serializer_class = SevaSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        qs = Seva.objects.select_related('temple')
        temple_id = self.kwargs.get('temple_pk')
        if temple_id:
            qs = qs.filter(temple_id=temple_id)
        return qs


class EventSevaViewSet(viewsets.ModelViewSet):
    """Link sevas to events with optional price/capacity overrides."""

    serializer_class = EventSevaSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return EventSeva.objects.filter(event_id=self.kwargs['event_pk'])
