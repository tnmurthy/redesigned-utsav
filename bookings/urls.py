from django.urls import path

from .views import (
    BookingCancelView,
    BookingClaimView,
    BookingConfirmView,
    BookingDetailView,
    BookingQRView,
    UserBookingsView,
)

urlpatterns = [
    path('', BookingConfirmView.as_view(), name='booking-confirm'),
    path('<uuid:pk>/', BookingDetailView.as_view(), name='booking-detail'),
    path('<uuid:pk>/qr/', BookingQRView.as_view(), name='booking-qr'),
    path('<uuid:pk>/cancel/', BookingCancelView.as_view(), name='booking-cancel'),
    path('<uuid:pk>/claim/', BookingClaimView.as_view(), name='booking-claim'),
    path('user/', UserBookingsView.as_view(), name='user-bookings'),
]
