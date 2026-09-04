from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    DonationCampaignViewSet,
    DonationCreateView,
    DonationDetailView,
    DonationViewSet,
    PaymentInitiateView,
    PaymentViewSet,
    PaymentWebhookView,
)

router = DefaultRouter()
router.register('campaigns', DonationCampaignViewSet, basename='donation-campaign')
router.register('donations', DonationViewSet, basename='donation')
router.register('payments', PaymentViewSet, basename='payment')

urlpatterns = [
    path('payments/initiate/', PaymentInitiateView.as_view(), name='payment-initiate'),
    path('payments/webhook/', PaymentWebhookView.as_view(), name='payment-webhook'),
    path('donations/', DonationCreateView.as_view(), name='donation-create'),
    path('donations/<uuid:pk>/', DonationDetailView.as_view(), name='donation-detail'),
] + router.urls
