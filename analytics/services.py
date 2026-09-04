from django.db import models
from django.db.models import Sum, Count, Q
from django.utils import timezone
from datetime import timedelta

class DashboardAnalyticsService:
    @staticmethod
    def get_temple_dashboard_metrics(temple_id):
        """
        Calculates core KPIs for the Temple Admin dashboard:
        - Total Bookings
        - GMV (Gross Merchandise Value)
        - Seva Fulfillment (Check-in rate)
        """
        from bookings.models import Booking
        
        now = timezone.now()
        thirty_days_ago = now - timedelta(days=30)
        
        # 1. Booking Performance (Last 30 Days)
        bookings = Booking.objects.filter(
            temple_id=temple_id,
            status='CONFIRMED',
            created_at__gte=thirty_days_ago
        )
        
        total_bookings = bookings.count()
        total_gmv = bookings.aggregate(total=Sum('total_amount'))['total'] or 0.00
        
        # 2. Top Sevas by Volume
        top_sevas = bookings.filter(seva__isnull=False).values(
            'seva__name'
        ).annotate(
            volume=Count('id'),
            revenue=Sum('total_amount')
        ).order_by('-volume')[:5]
        
        # 3. Fulfillment / Check-in Rate (Mocking Check-in model status for now)
        # Assuming we track attendance via Booking.status == 'COMPLETED' or a separate CheckIn model
        fulfilled_bookings = bookings.filter(status='COMPLETED').count()
        fulfillment_rate = (fulfilled_bookings / total_bookings * 100) if total_bookings > 0 else 0
        
        return {
            "period": "Last 30 Days",
            "kpis": {
                "total_bookings": total_bookings,
                "gmv": float(total_gmv),
                "fulfillment_rate_percent": round(fulfillment_rate, 2)
            },
            "top_sevas": list(top_sevas)
        }

    @staticmethod
    def get_platform_operator_metrics():
        """
        Calculates platform-wide metrics for the Trust/Operator dashboard.
        """
        from bookings.models import Booking
        from temples.models import Temple
        from identity.models import User
        
        total_temples = Temple.objects.count()
        total_devotees = User.objects.filter(is_staff=False).count()
        
        # Total GMV across all temples
        platform_gmv = Booking.objects.filter(
            status='CONFIRMED'
        ).aggregate(total=Sum('total_amount'))['total'] or 0.00
        
        return {
            "platform_health": {
                "active_temples": total_temples,
                "registered_devotees": total_devotees,
                "total_gmv": float(platform_gmv)
            }
        }
