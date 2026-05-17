from django.http import JsonResponse


def health_check(request):
    return JsonResponse({'status': 'ok'})
from django.contrib.auth import get_user_model
from django.db import connection
from django.db.models import DecimalField, Sum, Value
from django.db.models.functions import Coalesce
from django.utils import timezone
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from bookings.models import Booking
from catalog.models import Event, Seva
from checkin.models import Checkin
from inventory.models import EventSlot, SlotHold
from payments.models import Donation, DonationCampaign, Payment
from temples.models import Temple


ZERO_DECIMAL = Value(0, output_field=DecimalField(max_digits=10, decimal_places=2))


class HealthView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        try:
            with connection.cursor() as cursor:
                cursor.execute('SELECT 1')
                cursor.fetchone()
        except Exception as exc:
            return Response(
                {
                    'status': 'unhealthy',
                    'database': 'unavailable',
                    'detail': str(exc),
                },
                status=503,
            )

        return Response({
            'status': 'ok',
            'database': 'ok',
            'service': 'redesigned-utsav-backend',
        })


class DiscoveryHomeView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        today = timezone.localdate()
        city = request.query_params.get('city')

        temples = Temple.objects.prefetch_related('deities')
        events = (
            Event.objects.select_related('temple', 'deity')
            .prefetch_related('slots')
            .filter(status='PUBLISHED')
        )
        campaigns = DonationCampaign.objects.select_related('temple')

        if city:
            temples = temples.filter(city__icontains=city)
            events = events.filter(temple__city__icontains=city)
            campaigns = campaigns.filter(temple__city__icontains=city)

        featured_temples = temples.order_by('-is_featured', '-popularity_score', 'name')[:6]
        today_events = events.filter(start_datetime__date=today).order_by('start_datetime')[:8]
        upcoming_events = (
            events.filter(start_datetime__date__gt=today)
            .order_by('start_datetime')[:10]
        )
        featured_campaigns = campaigns.order_by('-created_at')[:6]

        return Response({
            'scope': {
                'city': city,
                'date': today.isoformat(),
            },
            'featured_temples': [
                self._temple_summary(temple) for temple in featured_temples
            ],
            'today_events': [
                self._event_summary(event) for event in today_events
            ],
            'upcoming_events': [
                self._event_summary(event) for event in upcoming_events
            ],
            'donation_campaigns': [
                self._campaign_summary(campaign) for campaign in featured_campaigns
            ],
        })

    @staticmethod
    def _temple_summary(temple):
        return {
            'id': str(temple.id),
            'name': temple.name,
            'city': temple.city,
            'state': temple.state,
            'primary_deity': temple.primary_deity,
            'is_featured': temple.is_featured,
            'popularity_score': str(temple.popularity_score),
        }

    @staticmethod
    def _event_summary(event):
        slots = list(event.slots.all())
        available_capacity = sum(slot.available_capacity for slot in slots)
        return {
            'id': str(event.id),
            'temple_id': str(event.temple_id),
            'temple_name': event.temple.name,
            'title': event.title,
            'event_type': event.event_type,
            'deity': event.deity.name if event.deity else event.temple.primary_deity,
            'start_datetime': event.start_datetime,
            'end_datetime': event.end_datetime,
            'venue_area': event.venue_area,
            'benefit_tags': event.benefit_tags,
            'available_capacity': available_capacity,
        }

    @staticmethod
    def _campaign_summary(campaign):
        return {
            'id': str(campaign.id),
            'temple_id': str(campaign.temple_id),
            'temple_name': campaign.temple.name,
            'name': campaign.name,
            'category': campaign.category,
            'description': campaign.description,
            'min_amount': str(campaign.min_amount) if campaign.min_amount else None,
            'suggested_amounts': campaign.suggested_amounts,
        }


class AdminAnalyticsView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        temple_id = request.query_params.get('temple_id')

        temples = Temple.objects.all()
        events = Event.objects.all()
        sevas = Seva.objects.all()
        slots = EventSlot.objects.all()
        bookings = Booking.objects.all()
        donations = Donation.objects.all()
        payments = Payment.objects.all()
        checkins = Checkin.objects.all()

        if temple_id:
            temples = temples.filter(id=temple_id)
            events = events.filter(temple_id=temple_id)
            sevas = sevas.filter(temple_id=temple_id)
            slots = slots.filter(event__temple_id=temple_id)
            bookings = bookings.filter(temple_id=temple_id)
            donations = donations.filter(temple_id=temple_id)
            payments = payments.filter(temple_id=temple_id)
            checkins = checkins.filter(checkin_point__temple_id=temple_id)

        confirmed_bookings = bookings.filter(status='CONFIRMED')
        completed_donations = donations.filter(status='COMPLETED')
        successful_payments = payments.filter(status='SUCCESS')

        booking_revenue = confirmed_bookings.aggregate(
            total=Coalesce(Sum('total_amount'), ZERO_DECIMAL)
        )['total']
        donation_revenue = completed_donations.aggregate(
            total=Coalesce(Sum('amount'), ZERO_DECIMAL)
        )['total']
        payment_revenue = successful_payments.aggregate(
            total=Coalesce(Sum('amount'), ZERO_DECIMAL)
        )['total']

        return Response({
            'scope': {'temple_id': temple_id},
            'catalog': {
                'temples': temples.count(),
                'events': events.count(),
                'published_events': events.filter(status='PUBLISHED').count(),
                'sevas': sevas.count(),
                'slots': slots.count(),
                'open_slots': slots.filter(status='OPEN').count(),
            },
            'bookings': {
                'total': bookings.count(),
                'confirmed': confirmed_bookings.count(),
                'pending_payment': bookings.filter(status='PENDING_PAYMENT').count(),
                'cancelled': bookings.filter(status='CANCELLED').count(),
                'checked_in': checkins.count(),
                'gross_confirmed_amount': str(booking_revenue),
            },
            'donations': {
                'total': donations.count(),
                'completed': completed_donations.count(),
                'gross_completed_amount': str(donation_revenue),
            },
            'payments': {
                'total': payments.count(),
                'successful': successful_payments.count(),
                'pending': payments.filter(status='PENDING').count(),
                'failed': payments.filter(status='FAILED').count(),
                'gross_success_amount': str(payment_revenue),
            },
            'inventory': {
                'active_holds': SlotHold.objects.filter(
                    status='ACTIVE',
                    event_slot__in=slots,
                ).count(),
                'reserved_capacity': slots.aggregate(
                    total=Coalesce(Sum('capacity_reserved'), 0)
                )['total'],
                'held_capacity': slots.aggregate(
                    total=Coalesce(Sum('capacity_held'), 0)
                )['total'],
            },
            'users': {
                'total': get_user_model().objects.count() if not temple_id else None,
            },
        })
