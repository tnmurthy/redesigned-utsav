from django.urls import path

from .views import (
    BookingCancelView,
    BookingConfirmView,
    BookingDetailView,
    BookingHoldView,
    BookingQRView,
    UserBookingsView,
)

urlpatterns = [
    path('hold/', BookingHoldView.as_view(), name='booking-hold'),
    path('', BookingConfirmView.as_view(), name='booking-confirm'),
    path('<uuid:pk>/', BookingDetailView.as_view(), name='booking-detail'),
    path('<uuid:pk>/qr/', BookingQRView.as_view(), name='booking-qr'),
    path('<uuid:pk>/cancel/', BookingCancelView.as_view(), name='booking-cancel'),
    path('user/', UserBookingsView.as_view(), name='user-bookings'),
]
