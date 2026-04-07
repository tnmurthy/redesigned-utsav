import secrets
from datetime import timedelta

from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import EventSlot, SlotHold
from .serializers import EventSlotSerializer, SlotHoldSerializer


class EventSlotViewSet(viewsets.ModelViewSet):
    """Manage time slots for events."""

    serializer_class = EventSlotSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        qs = EventSlot.objects.select_related('event', 'seva')
        event_id = self.kwargs.get('event_pk')
        if event_id:
            qs = qs.filter(event_id=event_id)
        seva_id = self.request.query_params.get('seva_id')
        if seva_id:
            qs = qs.filter(seva_id=seva_id)
        date_from = self.request.query_params.get('from')
        date_to = self.request.query_params.get('to')
        if date_from:
            qs = qs.filter(date__gte=date_from)
        if date_to:
            qs = qs.filter(date__lte=date_to)
        return qs

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def holds(self, request, pk=None, **kwargs):
        """Create a hold on a slot for the current user."""
        slot = self.get_object()
        quantity = int(request.data.get('quantity', 1))

        if slot.available_capacity < quantity:
            return Response(
                {'detail': 'Not enough available capacity.'},
                status=status.HTTP_409_CONFLICT,
            )

        hold_token = secrets.token_urlsafe(32)
        expires_at = timezone.now() + timedelta(minutes=10)

        slot.capacity_held += quantity
        slot.save(update_fields=['capacity_held', 'updated_at'])

        hold = SlotHold.objects.create(
            event_slot=slot,
            user=request.user,
            quantity=quantity,
            hold_token=hold_token,
            expires_at=expires_at,
        )
        serializer = SlotHoldSerializer(hold)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
