from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from identity.permissions import IsTempleAdmin
from catalog.models import Event, Seva
from .models import IngestedAsset, IngestedEvent, IngestedSeva
from .serializers import (
    IngestedAssetSerializer,
    IngestedEventSerializer,
    IngestedSevaSerializer
)


class IngestedAssetViewSet(viewsets.ModelViewSet):
    """Upload and manage ingested poster/board assets."""

    serializer_class = IngestedAssetSerializer
    permission_classes = [IsTempleAdmin]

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

        # Allow overriding dates via request, but can also use suggested ones if valid
        start_datetime = request.data.get('start_datetime')
        end_datetime = request.data.get('end_datetime')
        
        from catalog.models import EventSeva, EventAlias, SevaAlias
        
        created_events = []
        created_sevas = []

        # 1. Create Sevas
        for isv in asset.ingested_sevas.all():
            seva_name = isv.suggested_name or 'Untitled Seva'
            seva, _ = Seva.objects.get_or_create(
                temple=asset.temple,
                name=seva_name,
                defaults={
                    'default_price': isv.suggested_price or 0.00,
                    'description': isv.suggested_description or '',
                }
            )
            
            # Continuous Learning Feedback Loop
            raw_text = isv.raw_text.strip() if isv.raw_text else ""
            if raw_text and raw_text.lower() != seva.name.lower():
                # Store the messy text as an alias for future matching
                SevaAlias.objects.get_or_create(
                    seva=seva,
                    alias_text=raw_text
                )
                
            created_sevas.append(str(seva.id))

        # 2. Create Events
        for ie in asset.ingested_events.all():
            # Validation for dates
            ev_start = start_datetime or (ie.suggested_dates[0] if ie.suggested_dates else None)
            ev_end = end_datetime or (ie.suggested_dates[1] if len(ie.suggested_dates) > 1 else ev_start)
            
            if not ev_start:
                continue # Skip events without dates

            event_title = ie.suggested_title or 'Untitled Event'
            event = Event.objects.create(
                temple=asset.temple,
                title=event_title,
                event_type=ie.suggested_type or 'OTHER',
                start_datetime=ev_start,
                end_datetime=ev_end,
                status='DRAFT',
            )
            
            # Continuous Learning Feedback Loop
            raw_text = ie.raw_text.strip() if ie.raw_text else ""
            if raw_text and raw_text.lower() != event.title.lower():
                # Store the messy text as an alias for future matching
                EventAlias.objects.get_or_create(
                    event=event,
                    alias_text=raw_text
                )
            
            for seva_id in created_sevas:
                EventSeva.objects.create(
                    event=event,
                    seva_id=seva_id,
                    price_override=ie.suggested_price
                )
            
            created_events.append(str(event.id))

        asset.status = 'APPROVED'
        asset.save(update_fields=['status'])

        return Response({
            'created_events': created_events,
            'created_sevas': created_sevas,
            'status': 'APPROVED'
        })


class IngestedEventViewSet(viewsets.ModelViewSet):
    """CRUD for editing specific OCR event suggestions."""
    queryset = IngestedEvent.objects.all()
    serializer_class = IngestedEventSerializer
    permission_classes = [IsTempleAdmin]

    def get_queryset(self):
        # Only show events for the temple the user admins
        if self.request.user.is_superuser:
            return IngestedEvent.objects.all()
        return IngestedEvent.objects.filter(ingested_asset__temple__admins__user=self.request.user)


class IngestedSevaViewSet(viewsets.ModelViewSet):
    """CRUD for editing specific OCR seva suggestions."""
    queryset = IngestedSeva.objects.all()
    serializer_class = IngestedSevaSerializer
    permission_classes = [IsTempleAdmin]

    def get_queryset(self):
        if self.request.user.is_superuser:
            return IngestedSeva.objects.all()
        return IngestedSeva.objects.filter(ingested_asset__temple__admins__user=self.request.user)
