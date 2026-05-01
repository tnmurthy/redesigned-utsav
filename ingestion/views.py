from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from catalog.models import Event, Seva
from .models import IngestedAsset, IngestedEvent, IngestedSeva
from .serializers import IngestedAssetSerializer, IngestedEventSerializer


class IngestedAssetViewSet(viewsets.ModelViewSet):
    """Upload and manage ingested poster/board assets."""

    serializer_class = IngestedAssetSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = IngestedAsset.objects.prefetch_related('ingested_events', 'ingested_sevas')
        temple_id = self.kwargs.get('temple_pk')
        if temple_id:
            qs = qs.filter(temple_id=temple_id)
        return qs

    def perform_create(self, serializer):
        serializer.save(uploaded_by=self.request.user)

    @action(detail=True, methods=['post'])
    def apply(self, request, pk=None, **kwargs):
        """Convert reviewed suggestions into live catalog entries."""
        asset = self.get_object()
        if asset.status != 'REVIEW_PENDING':
            return Response(
                {'detail': 'Asset must be in REVIEW_PENDING status to apply.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        start_datetime = request.data.get('start_datetime')
        end_datetime = request.data.get('end_datetime')
        if not start_datetime or not end_datetime:
            return Response(
                {'detail': 'start_datetime and end_datetime are required to create events.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        from catalog.models import EventSeva
        
        created_events = []
        created_sevas = []

        # 1. Create Sevas
        for isv in asset.ingested_sevas.all():
            seva, _ = Seva.objects.get_or_create(
                temple=asset.temple,
                name=isv.suggested_name or 'Untitled Seva',
                defaults={
                    'default_price': isv.suggested_price or 0.00,
                    'description': isv.suggested_description or '',
                }
            )
            created_sevas.append(str(seva.id))

        # 2. Create Events and link them to all created Sevas (or specific ones if we had mapping)
        # For MVP, we link all ingested sevas to all ingested events from the same asset.
        for ie in asset.ingested_events.all():
            event = Event.objects.create(
                temple=asset.temple,
                title=ie.suggested_title or 'Untitled Event',
                event_type=ie.suggested_type or 'OTHER',
                start_datetime=start_datetime,
                end_datetime=end_datetime,
                status='DRAFT',
            )
            
            # Link sevas to this event
            for seva_id in created_sevas:
                EventSeva.objects.create(
                    event=event,
                    seva_id=seva_id,
                    price_override=ie.suggested_price # Use event price if suggested
                )
            
            created_events.append(str(event.id))

        asset.status = 'APPROVED'
        asset.save(update_fields=['status'])

        return Response({
            'created_events': created_events,
            'created_sevas': created_sevas,
            'status': 'APPROVED'
        })
