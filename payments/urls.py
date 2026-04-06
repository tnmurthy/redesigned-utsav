from rest_framework.routers import DefaultRouter

from .views import DonationCampaignViewSet, DonationViewSet, PaymentViewSet

router = DefaultRouter()
router.register('campaigns', DonationCampaignViewSet, basename='donation-campaign')
router.register('donations', DonationViewSet, basename='donation')
router.register('payments', PaymentViewSet, basename='payment')

urlpatterns = router.urls
