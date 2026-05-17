from django.db import models, transaction
from django.utils import timezone

from .models import SlotHold


def expire_slot_holds(now=None):
    now = now or timezone.now()
    expired_count = 0
    released_capacity = 0

    with transaction.atomic():
        expired_holds = (
            SlotHold.objects.select_for_update()
            .filter(status='ACTIVE', expires_at__lt=now)
            .select_related('event_slot')
        )

        for hold in expired_holds:
            hold.status = 'EXPIRED'
            hold.save(update_fields=['status'])

            held_quantity = hold.quantity
            hold.event_slot.capacity_held = max(
                0,
                hold.event_slot.capacity_held - held_quantity,
            )
            hold.event_slot.save(update_fields=['capacity_held', 'updated_at'])

            expired_count += 1
            released_capacity += held_quantity

    return {
        'expired_holds': expired_count,
        'released_capacity': released_capacity,
    }
